import type { IWidget, LGraphNode } from "@comfyorg/litegraph";
import { findServerNodes, restoreModelSelections, updateServerConnection } from "./models.js";
import { profileId, profiles } from "./profiles";
import type { ComfyExtension } from "./types.js";
import { getApp, updateProto } from "./util.js";

export const dtModelNodeTypes = [
    "DrawThingsSampler",
    "DrawThingsControlNet",
    "DrawThingsLoRA",
    "DrawThingsUpscaler",
    "DrawThingsRefiner",
    "DrawThingsPrompt",
];
export const dtServerNodeTypes = ["DrawThingsSampler"];

const extension: ComfyExtension = {
    name: "modelNodes",

    beforeRegisterNodeDef: (nodeType, _nodeData, _app) => {
        if (dtModelNodeTypes.includes((nodeType as any).comfyClass)) {
            updateProto(nodeType, dtModelNodeProto);
            if (dtServerNodeTypes.includes((nodeType as any).comfyClass)) {
                updateProto(nodeType, dtServerNodeProto);
            }
        }
    },

    settings: [
        {
            id: "drawthings.bridge_mode.enabled",
            type: "boolean",
            name: "Enable bridge mode",
            defaultValue: true,
            category: ["Draw Things", "Bridge mode", "Bridge mode"],
            sortOrder: 2,
            tooltip:
                "With bridge mode enabled, your local models will be hidden and the official models available to DT+ will be listed. Be sure to enable Bridge Mode in your Draw Things API settings (DT+ only)",
        },
        {
            id: "drawthings.bridge_mode.community",
            type: "boolean",
            name: "Show community models",
            defaultValue: true,
            category: ["Draw Things", "Bridge mode", "Community"],
            sortOrder: 1,
            tooltip: "When bridge mode is enabled, also list community models",
        },
        {
            id: "drawthings.bridge_mode.uncurated",
            type: "boolean",
            name: "Show uncurated models",
            defaultValue: false,
            category: ["Draw Things", "Bridge mode", "Uncurated"],
            sortOrder: 0,
            tooltip: "When bridge mode is enabled, also list uncurated models",
        },
    ],
};

export default extension;

interface DTModelNode extends LGraphNode {
    _lastSelectedModel?: Record<string, any>;
    getModelWidgets: () => IWidget[];
    saveSelectedModels: () => void;
    findServerNodes: () => LGraphNode[];
    isDtServerNode: boolean;
    comfyClass: string;
}

const dtModelNodeProto: any = {
    saveSelectedModels(this: DTModelNode) {
        const modelWidgets = this.widgets?.filter((w) => (w.options as any)?.modelType) || [];
        const selections = modelWidgets.reduce((acc: Record<string, any>, w) => {
            if (typeof w.value === "object" || w.value === "(None selected)") acc[w.name] = w.value;
            else acc[w.name] = this._lastSelectedModel?.[w.name];
            return acc;
        }, {});

        this._lastSelectedModel = selections;
    },
    lastSelectedModel: {
        get(this: DTModelNode) {
            return this._lastSelectedModel;
        },
        enumerable: true,
    },
    isDtServerNode: {
        get(this: DTModelNode) {
            return dtServerNodeTypes.includes(this?.comfyClass);
        },
        enumerable: true,
    },
    onSerialize(this: DTModelNode, serialised: any) {
        serialised._lastSelectedModel = JSON.parse(JSON.stringify(this._lastSelectedModel ?? {}));
    },
    onConfigure(this: DTModelNode, serialised: any) {
        this._lastSelectedModel = serialised._lastSelectedModel || {};
        restoreModelSelections(this);
    },
    getModelWidgets(this: DTModelNode) {
        return this.widgets?.filter((w) => (w.options as any)?.modelType) || [];
    },
    findServerNodes(this: DTModelNode) {
        return findServerNodes(this);
    },
};

interface DTServerNode extends DTModelNode {
    getProfileId: () => string;
    getModelVersion: () => string | undefined;
    saveSelectedModels: () => void;
}

const configured = new WeakSet<DTServerNode>();
const subscriptions = new WeakMap<DTServerNode, () => void>();
const scheduled = new WeakSet<DTServerNode>();
let importing = false;
export function loadingGraph(value: boolean) {
    importing = value;
}

function check(node: DTServerNode) {
    if (scheduled.has(node)) return;
    scheduled.add(node);
    queueMicrotask(async () => {
        if (profiles.state === "loading") await profiles.ready();
        scheduled.delete(node);
        if (node.graph) void updateServerConnection(node).catch(() => {});
    });
}

const dtServerNodeProto: any = {
    onAdded(this: DTServerNode) {
        const restored = importing || getApp().configuringGraph;
        subscriptions.get(this)?.();
        subscriptions.set(
            this,
            profiles.subscribe((changed) => {
                if (changed.has(this.getProfileId())) check(this);
                this.setDirtyCanvas?.(true, true);
            }),
        );
        // LiteGraph adds nodes before configuring them. API imports can skip configure entirely.
        queueMicrotask(async () => {
            await profiles.ready();
            if (!this.graph) return;
            if (
                !restored &&
                !configured.has(this) &&
                !this.getProfileId() &&
                profiles.defaultId &&
                profiles.get(profiles.defaultId)
            ) {
                const widget = this.widgets?.find((w) => w.name === "profile_id");
                if (widget) widget.value = profiles.defaultId;
            }
            configured.add(this);
            check(this);
        });
    },
    onRemoved(this: DTServerNode) {
        subscriptions.get(this)?.();
        subscriptions.delete(this);
    },
    onConfigure(this: DTServerNode) {
        configured.add(this);
        if (this.graph) check(this);
    },
    onWidgetChanged(this: DTServerNode, name: string) {
        if (name === "profile_id") {
            configured.add(this);
            check(this);
        }
    },
    getProfileId(this: DTServerNode) {
        return profileId(this.widgets?.find((w) => w.name === "profile_id")?.value);
    },

    getModelVersion(this: DTServerNode) {
        const widget = this.widgets?.find((w) => (w.options as any)?.modelType === "models");
        const selection = widget?.value === "Not connected" ? this._lastSelectedModel?.[widget.name] : widget?.value;
        return (selection as any)?.value?.version;
    },
};
