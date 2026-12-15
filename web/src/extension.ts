// @ts-expect-error
import { app } from "../../scripts/app.js";
import dtCore, { nodePackVersion } from "./ComfyUI-DrawThings-gRPC.js";
import controlNetNode from "./controlnet.js";
import dtModelNodes, { loadingGraph } from "./dtModelNodes.js";
import dtPrompt from "./dtPromptNode.js";
import loraNode from "./lora.js";
import type { DTModelNode } from "./models";
import { manageServers } from "./profileDialog";
import { profiles } from "./profiles";
import { manageSamplerServers } from "./profileWidget";
import type { ComfyExtension } from "./types.js";
import { getApp } from "./util";
import dtWidgets from "./widgets.js";

const modules: ComfyExtension[] = [
    dtCore,
    dtPrompt,
    dtModelNodes,
    /* dtDynamicInputs, */ dtWidgets,
    loraNode,
    controlNetNode,
];

const manageServersId = "DrawThings.ManageServers";

function selectedSampler() {
    // The toolbox calls the hook once per item, and commands receive no selection argument.
    const items = getApp().canvas?.selectedItems;
    if (items?.size !== 1) return;
    const node = items.values().next().value as unknown as DTModelNode;
    return node.isDtServerNode ? node : undefined;
}

// different features of the nodepack extension are implemented in different modules
// here we combine them and register a single extension
app.registerExtension({
    name: "Draw Things for ComfyUI",

    commands: [
        {
            id: manageServersId,
            label: "Manage servers",
            icon: "dt-grpc-logo",
            function: () => {
                const sampler = selectedSampler();
                if (sampler) manageSamplerServers(sampler);
                else manageServers();
            },
        },
    ],
    getSelectionToolboxCommands() {
        return selectedSampler() ? [manageServersId] : [];
    },
    beforeLoadGraph() {
        loadingGraph(true);
    },
    afterLoadGraph() {
        loadingGraph(false);
    },
    onGraphLoadError() {
        loadingGraph(false);
    },
    getCustomWidgets(...args: any[]) {
        return dtCore.getCustomWidgets ? dtCore.getCustomWidgets.apply(dtCore, args as any) : {};
    },

    beforeConfigureGraph(...args: any[]) {
        for (const module of modules) {
            try {
                module.beforeConfigureGraph?.apply(module, args as any);
            } catch (e) {
                console.error(`Error in ${module.name} beforeConfigureGraph:`, e);
            }
        }
    },

    beforeRegisterNodeDef(...args: any[]) {
        for (const module of modules) {
            try {
                module.beforeRegisterNodeDef?.apply(module, args as any);
            } catch (e) {
                console.error(`Error in ${module.name} beforeConfigureGraph:`, e);
            }
        }
    },

    afterConfigureGraph(...args: any[]) {
        for (const module of modules) {
            try {
                module.afterConfigureGraph?.apply(module, args as any);
            } catch (e) {
                console.error(`Error in ${module.name} afterConfigureGraph:`, e);
            }
        }
    },

    setup(...args: any[]) {
        for (const module of modules) {
            try {
                module.setup?.apply(module, args as any);
            } catch (e) {
                console.error(`Error in ${module.name} beforeConfigureGraph:`, e);
            }
        }

        injectStyle();
        void profiles.refresh();
        window.addEventListener("focus", () => void profiles.refresh());
    },

    settings: modules.flatMap((m) => m.settings ?? []),

    aboutPageBadges: [
        {
            label: `Draw Things for ComfyUI v${nodePackVersion}`,
            url: "https://github.com/drawthingsai/draw-things-comfyui",
            icon: "dt-grpc-logo dt-grpc-about-badge-logo",
        },
    ],
});

const ruleId = "dt-grpc-css-injected";

export function injectStyle() {
    if (document.getElementById(ruleId)) return;
    const style = document.createElement("style");
    style.id = ruleId;
    style.textContent = `.dt-grpc-logo {
        display: inline-block;
        width: 1rem;
        height: 1rem;
        background-color: currentColor;
        -webkit-mask: url(/dt_grpc/logo.svg) center / contain no-repeat;
        mask: url(/dt_grpc/logo.svg) center / contain no-repeat;
    }
    .dt-grpc-about-badge-logo { width: 20px; height: 20px; }`;
    const css = document.createElement("link");
    css.rel = "stylesheet";
    css.href = new URL("./drawThings.css", import.meta.url).href;
    document.head.append(style, css);
}
