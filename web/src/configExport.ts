import type { IWidget, LGraphNode } from "@comfyorg/litegraph";
import { clipboardUnavailableMessage } from "./configImport.js";
import { findPropertiesByNode, modelFile } from "./configProperties.js";
import type { DTSampler } from "./types.js";

async function exportWidgets(node: LGraphNode, config: Record<string, unknown>) {
    for (const prop of findPropertiesByNode(node.type)) {
        const widget = node.widgets?.find((w) => w.name === prop.python);
        if (widget) await prop.export(widget as IWidget, node, config);
    }
}

function exportLoras(node: LGraphNode & { loraCount?: number }) {
    const widgets = new Map(node.widgets?.map((w) => [w.name, w.value]));
    const loras = [];
    for (let i = 1; i <= (node.loraCount ?? 8); i++) {
        const suffix = i === 1 ? "" : `_${i}`;
        const file = modelFile(widgets.get(`lora${suffix}`));
        if (!file) continue;
        const weight = widgets.get(`weight${suffix}`);
        const mode = String(widgets.get(`mode${suffix}`) ?? "All").toLowerCase();
        loras.push({ file, weight, mode });
    }
    return loras;
}

// Match CNetType.get_target_blocks in src/config.py.
function targetBlocks(version: string | undefined, selection: unknown) {
    const layout = selection === "Style and Layout";
    if (!layout && selection !== "Style") return [];
    if (version === "v1") return layout ? ["down_blocks.2", "mid_block", "up_blocks.1"] : ["up_blocks.1"];
    if (version?.startsWith("sdxl"))
        return layout ? ["down_blocks.2.attentions.1", "up_blocks.0.attentions.1"] : ["up_blocks.0.attentions.1"];
    return [];
}

function exportControls(node: LGraphNode) {
    const values = Object.fromEntries((node.widgets ?? []).map((w) => [w.name, w.value]));
    const file = modelFile(values.control_name);
    if (!file) return [];
    const model = values.control_name as { value: { version?: string } };
    const input = String(values.control_input_type ?? "Unspecified");
    return [
        {
            file,
            weight: values.control_weight,
            guidanceStart: values.control_start,
            guidanceEnd: values.control_end,
            globalAveragePooling: values.global_average_pooling,
            downSamplingRate: values.down_sampling_rate,
            inputOverride: input === "Unspecified" ? "" : input.toLowerCase(),
            controlImportance: String(values.control_mode ?? "Balanced").toLowerCase(),
            targetBlocks: targetBlocks(model.value.version, values.target_blocks),
        },
    ];
}

type ConfigSampler = LGraphNode & Pick<DTSampler, "getConfigInputNodes">;

export async function exportConfig(sampler: ConfigSampler) {
    const config: Record<string, unknown> = {};
    await exportWidgets(sampler, config);
    const nodes = sampler.getConfigInputNodes();
    for (const node of [...nodes.DrawThingsRefiner, ...nodes.DrawThingsUpscaler]) {
        const selected = node.widgets?.find((w) => w.name === "refiner_model" || w.name === "upscaler_model");
        if (modelFile(selected?.value)) await exportWidgets(node, config);
    }
    config.loras = nodes.DrawThingsLoRA.flatMap(exportLoras);
    config.controls = nodes.DrawThingsControlNet.flatMap(exportControls);
    return config;
}

export async function copyConfig(sampler: ConfigSampler) {
    const text = JSON.stringify(await exportConfig(sampler));
    if (navigator.clipboard) {
        try {
            await navigator.clipboard.writeText(text);
            return;
        } catch {}
    }
    window.prompt(`${clipboardUnavailableMessage}\n\nOr just copy out of this box:`, text);
}
