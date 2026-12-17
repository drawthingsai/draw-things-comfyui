import type { IWidget, LGraphNode } from "@comfyorg/litegraph";
import { clipboardUnavailableMessage, importConfig } from "./configImport.js";
import { findPropertyPython } from "./configProperties.js";
import { DtButtonsTypeHandler } from "./lora.js";
import { DtModelTypeHandler } from "./models.js";
import { prepareSampler, removeServerLinks, scrubSampler } from "./profileMigration";
import { profileWidget, serverSettingsControl } from "./profileWidget";
import type { ComfyExtension, DTSampler } from "./types.js";
import { checkVersion } from "./upgrade.js";
import { getApi, getApp, plainWidgetValues, setCallback, updateProto } from "./util.js";

export const nodePackVersion = "1.15.3";

const extension: ComfyExtension = {
    name: "core",

    getCustomWidgets() {
        return {
            DT_PROFILE: profileWidget,
            DT_MODEL: DtModelTypeHandler,
            DT_BUTTONS: DtButtonsTypeHandler,
        };
    },

    beforeConfigureGraph(graph) {
        removeServerLinks(graph);
        for (const node of graph.nodes) {
            if (node.type === "DrawThingsPositive" || node.type === "DrawThingsNegative") {
                node.type = "DrawThingsPrompt";
                node.properties["Node name for S&R"] = "DrawThingsPrompt";
                delete node.properties.ver;
                node.widgets_values.unshift("...");
            }
        }
    },

    async beforeRegisterNodeDef(nodeType, _nodeData, _app) {
        if ("comfyClass" in nodeType && nodeType.comfyClass === "DrawThingsSampler") {
            const input = (_nodeData as any).input?.required?.profile_id;
            if (input) Object.assign(input[1], { widgetType: "DT_PROFILE", display_name: "server" });
            const proto = nodeType.prototype;
            const configure = proto.configure;
            proto.configure = function (data: any) {
                prepareSampler(this as unknown as LGraphNode, data);
                return configure.call(this, data);
            };
            updateProto(nodeType, samplerProto);
        }
    },

    async setup(app) {
        await syncSettings();

        // if the prompt is cancelled, send a signal to the server to cancel the grpc request
        setCallback(app.api, "interrupt", async (_e) => {
            if (app.rootGraph?.nodes.some((n) => n.type === "DrawThingsSampler")) {
                await app.api.fetchApi(`/dt_grpc/interrupt`, {
                    method: "POST",
                });
            }
        });
    },

    settings: [
        {
            id: "drawthings.servers.manage",
            name: "Server profiles",
            category: ["Draw Things", "Servers", "Manage"],
            sortOrder: 3,
            defaultValue: null,
            type: serverSettingsControl,
        },
        {
            id: "drawthings.node.show_preview",
            type: "boolean",
            name: "Show preview image while generating",
            defaultValue: true,
            category: ["Draw Things", "Nodes", "Preview"],
            onChange: async (value) => {
                await syncSettings({ show_preview: value as boolean });
            },
        },
        {
            id: "drawthings.node.blank_on_error",
            type: "boolean",
            name: "Return a blank image if the request fails",
            defaultValue: false,
            category: ["Draw Things", "Nodes", "Z Error handling"],
            tooltip:
                "This is a workaround to allow batch execution to continue even if a request fails." +
                "\nNot recommended for most uses cases, since errors will be silently ignored an caching will be disabled.",
            onChange: async (value) => {
                await syncSettings({ blank_on_error: value as boolean });
            },
        },
    ],
};

export default extension;

export const samplerProto: Partial<DTSampler> = {
    async onNodeCreated(this: DTSampler & LGraphNode) {
        const app = getApp();
        const inputPos = this.inputs?.find((inputPos) => inputPos.name === "positive");
        const inputNeg = this.inputs?.find((inputNeg) => inputNeg.name === "negative");
        if (!app.canvas || !inputPos || !inputNeg) return;

        inputPos.color_on =
            inputPos.color_off =
            inputNeg.color_on =
            inputNeg.color_off =
                app.canvas.default_connection_color_byType.CONDITIONING;
        app.canvas.default_connection_color_byType.DT_LORA = app.canvas.default_connection_color_byType.MODEL;
        app.canvas.default_connection_color_byType.DT_CNET = app.canvas.default_connection_color_byType.CONTROL_NET;

        setTimeout(() => checkVersion(), 2000);
    },

    onSerialize(serialised: unknown) {
        const ser = serialised as Record<string, unknown>;
        ser.nodePackVersion = nodePackVersion;
        ser.widget_values_keyed = plainWidgetValues(this);
        scrubSampler(ser);
    },

    onConfigure(this: DTSampler & LGraphNode, serialised) {
        // at this point, the node should already be loaded with values from the values array
        // if there is keyed data, apply that
        if (
            "widget_values_keyed" in serialised &&
            serialised.widget_values_keyed &&
            typeof serialised.widget_values_keyed === "object"
        ) {
            for (const [name, value] of Object.entries(serialised.widget_values_keyed)) {
                const widget = this.widgets?.find((w) => w.name === name);
                if (widget) widget.value = value as string | number | boolean | object | undefined;
            }

            const allWidgets = new Set(this.widgets?.map((w) => w.name));
            const serialisedWidgets = new Set(Object.keys(serialised.widget_values_keyed));
            const difference = new Set([...allWidgets].filter((item) => !serialisedWidgets.has(item)));

            const version = this.getModelVersion?.();
            for (const prop of difference) {
                const propDef = findPropertyPython(prop);
                if (!propDef) continue;
                const widget = this.widgets?.find((w) => w.name === prop);
                if (!widget) continue;
                widget.value = propDef.getDefault(version);
            }
        }

        this.coerceWidgetValues();
        if ("widget_values_keyed" in this) delete this.widget_values_keyed;
        this.updateDynamicWidgets?.();
    },

    coerceWidgetValues() {
        const version = this.getModelVersion?.();
        const corrections = [] as {
            name: string;
            value: unknown;
            coerced: unknown;
        }[];
        for (const w of this.widgets ?? []) {
            const prop = findPropertyPython(w.name);
            if (!prop) {
                continue;
            }
            const coerced = prop.coerce(w.value, version);
            if (coerced !== w.value) {
                corrections.push({ name: w.name, value: w.value, coerced });
                w.value = coerced;
            }
        }

        if (corrections.length) {
            const message = "The Draw Things Sampler node contained invalid values - they have been corrected:";
            const list = corrections.map((c) => `${c.name}: ${c.value} -> ${c.coerced}`);
            const detail = `${message}\n\n${list.join("\n")}`;

            getApp().extensionManager.toast.add({
                severity: "info",
                summary: "Draw Things gRPC",
                detail,
                life: 8000,
            });
        }
    },

    getConfigInputNodes(this: LGraphNode) {
        const inputs: Record<string, LGraphNode[]> = {
            DrawThingsLoRA: [],
            DrawThingsControlNet: [],
            DrawThingsUpscaler: [],
            DrawThingsRefiner: [],
        };

        const upscaler = this.getInputNode(this.findInputSlot("upscaler"));
        if (upscaler) inputs.DrawThingsUpscaler.push(upscaler);

        const refiner = this.getInputNode(this.findInputSlot("refiner"));
        if (refiner) inputs.DrawThingsRefiner.push(refiner);

        let cnet = this.getInputNode(this.findInputSlot("control_net"));
        while (cnet) {
            inputs.DrawThingsControlNet.push(cnet);
            cnet = cnet.getInputNode(cnet.findInputSlot("control_net"));
        }

        let lora = this.getInputNode(this.findInputSlot("lora"));
        while (lora) {
            inputs.DrawThingsLoRA.push(lora);
            lora = lora.getInputNode(lora.findInputSlot("lora_stack"));
        }

        return inputs;
    },

    getExtraMenuOptions(this: LGraphNode, _canvas, options) {
        const app = getApp();
        const showPreview = app.extensionManager.setting.get("drawthings.node.show_preview");
        const keepNodeShrunk = app.extensionManager.setting.get("drawthings.node.keep_shrunk");
        const bridgeMode = app.extensionManager.setting.get("drawthings.bridge_mode.enabled");
        const bridgeCommunity = app.extensionManager.setting.get("drawthings.bridge_mode.community");
        const bridgeUncurated = app.extensionManager.setting.get("drawthings.bridge_mode.uncurated");

        options.push(null);
        options.push({
            content: "Paste Draw Things config",
            callback: () => {
                void importConfig(this as unknown as DTSampler);
            },
        });
        options.push({
            content: "Copy Draw Things config",
            callback: () => {
                const config: Record<string, unknown> = {};
                for (const w of this.widgets ?? []) {
                    const prop = findPropertyPython(w.name);
                    if (!prop) continue;
                    prop.export(w as IWidget, this, config);
                }
                config.loras = [];
                config.control = [];
                const text = JSON.stringify(config);
                const clipboard = navigator.clipboard;
                if (clipboard) {
                    clipboard.writeText(text).catch(() => {
                        window.prompt(`${clipboardUnavailableMessage}\n\nOr just copy out of this box:`, text);
                    });
                } else {
                    window.prompt(`${clipboardUnavailableMessage}\n\nOr just copy out of this box:`, text);
                }
            },
        });
        options.push(null);
        options.push({
            content: `${showPreview ? "✓ " : ""}Show preview while generating`,
            callback: () => {
                app.extensionManager.setting.set("drawthings.node.show_preview", !showPreview);
            },
        });
        options.push({
            content: `${keepNodeShrunk ? "✓ " : ""}Keep node shrunk when widgets change`,
            callback: () => {
                app.extensionManager.setting.set("drawthings.node.keep_shrunk", !keepNodeShrunk);
            },
        });
        options.push(null);
        options.push({
            content: `${bridgeMode ? "✓ " : ""}Use bridge mode`,
            callback: () => {
                app.extensionManager.setting.set("drawthings.bridge_mode.enabled", !bridgeMode);
            },
        });
        if (bridgeMode) {
            options.push({
                content: `${bridgeCommunity ? "✓ " : ""}Show community models`,
                callback: () => {
                    app.extensionManager.setting.set("drawthings.bridge_mode.community", !bridgeCommunity);
                },
            });
            options.push({
                content: `${bridgeUncurated ? "✓ " : ""}Show uncurated models`,
                callback: () => {
                    app.extensionManager.setting.set("drawthings.bridge_mode.uncurated", !bridgeUncurated);
                },
            });
        }
        options.push(null);

        return options;
    },
};

async function syncSettings(patch?: { show_preview?: boolean; blank_on_error?: boolean }) {
    const api = getApi();
    const app = getApp();

    const showPreview = patch?.show_preview ?? app.extensionManager.setting.get("drawthings.node.show_preview");
    const blankOnError = patch?.blank_on_error ?? app.extensionManager.setting.get("drawthings.node.blank_on_error");

    const body = new FormData();
    body.append("show_preview", String(showPreview));
    body.append("blank_on_error", String(blankOnError));

    await api.fetchApi(`/dt_grpc/sync_settings`, {
        method: "POST",
        body,
    });
}
