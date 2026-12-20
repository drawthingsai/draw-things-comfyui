import assert from "node:assert/strict";
import { test } from "node:test";
import { copyConfig, exportConfig } from "../../web/src/configExport";
import { importConfig } from "../../web/src/configImport";
import { findPropertyPython } from "../../web/src/configProperties";
import { modelService } from "../../web/src/models";

function node(type: string, values: Record<string, unknown>) {
    return {
        type,
        widgets: Object.entries(values).map(([name, value]) => ({
            name,
            value,
            options: { values: ["Prompt", "Control", "Depth", "Base", "Refiner", "All"] },
            setValue(next: unknown) {
                this.value = next;
            },
        })),
    };
}

function sampler(values: Record<string, unknown>, inputs = {}) {
    return {
        ...node("DrawThingsSampler", values),
        getConfigInputNodes: () => ({
            DrawThingsLoRA: [],
            DrawThingsControlNet: [],
            DrawThingsUpscaler: [],
            DrawThingsRefiner: [],
            ...inputs,
        }),
        coerceWidgetValues() {},
    } as any;
}

const selected = (file: string, version = "v1") => ({ value: { file, version } });

test("seed import, widget coercion and export preserve -1 and the full uint32 range", async () => {
    const prop = findPropertyPython("seed")!;
    const node = sampler({ seed: 42 });
    const widget = node.widgets[0];
    for (const [value, expected] of [
        [-1, -1],
        [0, 0],
        [4294967295, 4294967295],
        [4294967296, 4294967295],
        [-2, -1],
        [1.75, 2],
    ]) {
        widget.value = 42;
        await prop.import("seed", value, widget, node, { seed: value });
        assert.equal(prop.coerce(widget.value, "flux1"), expected);
        widget.value = value;
        assert.equal((await exportConfig(node)).seed, expected);
    }
});

test("seedMode uses integer enum indices", async () => {
    for (const [index, mode] of ["Legacy", "TorchCpuCompatible", "ScaleAlike", "NvidiaGpuCompatible"].entries()) {
        assert.equal((await exportConfig(sampler({ seed_mode: mode }))).seedMode, index);
    }
});

test("causal inference and padding round trip independently, including disabled inference", async () => {
    for (const [ci, pad, frames, padding] of [
        [2, 1, 5, 4],
        [0, 1, 0, 4],
        [1, 0, 1, 0],
        [5, 2, 17, 8],
        [33, 32, 129, 128],
    ]) {
        const config = { causalInference: ci, causalInferencePad: pad };
        const target = sampler({ causal_inference: 9, causal_inference_pad: 12 });
        for (const widget of target.widgets) {
            const prop = findPropertyPython(widget.name)!;
            const key = prop.json! as keyof typeof config;
            await prop.import(key, config[key], widget, target, config);
        }
        assert.deepEqual(
            target.widgets.map((w: any) => w.value),
            [frames, padding],
        );
        assert.deepEqual(await exportConfig(target), { ...config, controls: [], loras: [] });
    }
});

test("incomplete groups of four match generation", async () => {
    const config = await exportConfig(sampler({ causal_inference: 4, causal_inference_pad: 5 }));
    assert.equal(config.causalInference, 1);
    assert.equal(config.causalInferencePad, 1);
});

function lora(file: string) {
    const values: Record<string, unknown> = { buttons: null };
    for (let i = 1; i <= 8; i++) {
        const suffix = i === 1 ? "" : `_${i}`;
        values[`lora${suffix}`] = i === 1 ? selected(file) : "(None selected)";
        values[`weight${suffix}`] = -0.5;
        values[`mode${suffix}`] = "Refiner";
    }
    return { ...node("DrawThingsLoRA", values), loraCount: 2 };
}

function control(file: string, version: string) {
    return node("DrawThingsControlNet", {
        control_name: selected(file, version),
        control_input_type: "Depth",
        control_mode: "Prompt",
        control_weight: 2,
        control_start: 0,
        control_end: 0.75,
        global_average_pooling: false,
        down_sampling_rate: 0.5,
        target_blocks: "Style and Layout",
    });
}

test("copy awaits exporters and paste restores connected settings in sampler traversal order", async (t) => {
    const inputs = {
        DrawThingsLoRA: [lora("a"), lora("b")],
        DrawThingsControlNet: [control("c", "v1"), control("d", "sdxl_base_v0.9")],
        DrawThingsRefiner: [node("DrawThingsRefiner", { refiner_model: selected("r"), refiner_start: 0.35 })],
        DrawThingsUpscaler: [node("DrawThingsUpscaler", { upscaler_model: selected("u"), upscaler_scale_factor: 2 })],
    };
    const source = sampler(
        { seed_mode: "ScaleAlike", causal_inference: 9, causal_inference_pad: 8, steps: 12 },
        inputs,
    );
    let text = "";
    const original = Object.getOwnPropertyDescriptor(navigator, "clipboard");
    Object.defineProperty(navigator, "clipboard", {
        configurable: true,
        value: {
            writeText: async (value: string) => {
                text = value;
            },
            readText: async () => text,
        },
    });
    t.after(() => {
        if (original) Object.defineProperty(navigator, "clipboard", original);
        else Reflect.deleteProperty(navigator, "clipboard");
    });
    t.mock.method(findPropertyPython("steps")!, "export", async (widget, _node, config) => {
        await new Promise((resolve) => setImmediate(resolve));
        config.steps = widget.value;
    });
    await copyConfig(source);
    const config = JSON.parse(text);
    assert.equal(config.steps, 12);
    assert.equal(config.refinerModel, "r");
    assert.equal(config.refinerStart, 0.35);
    assert.equal(config.upscaler, "u");
    assert.equal(config.upscalerScaleFactor, 2);
    assert.deepEqual(
        config.loras,
        ["a", "b"].map((file) => ({ file, weight: -0.5, mode: "refiner" })),
    );
    assert.deepEqual(config.controls[0], {
        file: "c",
        weight: 2,
        guidanceStart: 0,
        guidanceEnd: 0.75,
        globalAveragePooling: false,
        downSamplingRate: 0.5,
        inputOverride: "depth",
        controlImportance: "prompt",
        targetBlocks: ["down_blocks.2", "mid_block", "up_blocks.1"],
    });
    assert.deepEqual(config.controls[1].targetBlocks, ["down_blocks.2.attentions.1", "up_blocks.0.attentions.1"]);
    assert.ok(!("control" in config));

    const target = sampler(
        { seed_mode: "", causal_inference: 0, causal_inference_pad: 0, steps: 0 },
        {
            ...inputs,
            DrawThingsLoRA: [lora("old")],
        },
    );
    for (const nodes of Object.values(target.getConfigInputNodes()) as any[][])
        for (const n of nodes) for (const widget of n.widgets) widget.value = undefined;
    t.mock.method(modelService, "selectByFile", async (_node, widget, file) => {
        widget.value = selected(file, file === "d" ? "sdxl_base_v0.9" : "v1");
    });
    const previous = globalThis.window;
    globalThis.window = { comfyAPI: { app: { app: { canvas: {} } } } } as any;
    t.after(() => {
        globalThis.window = previous;
    });
    await importConfig(target);
    assert.deepEqual(
        target.widgets.map((w: any) => w.value),
        ["ScaleAlike", 9, 8, 12],
    );
    assert.deepEqual(await exportConfig(target), config);
});

test("disconnected samplers export their saved model without restoring a cleared selection", async () => {
    const source = sampler({ model: "Not connected" });
    source._lastSelectedModel = { model: selected("saved.ckpt") };
    assert.equal((await exportConfig(source)).model, "saved.ckpt");
    assert.equal(source.widgets[0].value, "Not connected");
    source.widgets[0].value = "(None selected)";
    assert.equal((await exportConfig(source)).model, undefined);
});

test("paste replaces explicit stacks and preserves omitted stacks", async (t) => {
    const loras = [lora("first"), lora("second")];
    const controls = [control("a", "v1"), control("b", "v1")];
    const target = sampler({}, { DrawThingsLoRA: loras, DrawThingsControlNet: controls });
    const original = Object.getOwnPropertyDescriptor(navigator, "clipboard");
    const previous = globalThis.window;
    let config = {};
    Object.defineProperty(navigator, "clipboard", {
        configurable: true,
        value: { readText: async () => JSON.stringify(config) },
    });
    globalThis.window = { comfyAPI: { app: { app: { canvas: {} } } } } as any;
    t.after(() => {
        globalThis.window = previous;
        if (original) Object.defineProperty(navigator, "clipboard", original);
        else Reflect.deleteProperty(navigator, "clipboard");
    });
    t.mock.method(modelService, "selectByFile", async (_node, widget, file) => {
        widget.value = selected(file as string);
    });

    const before = await exportConfig(target);
    config = { controls: [{ file: "replacement" }] };
    await importConfig(target);
    const after = await exportConfig(target);
    assert.deepEqual(after.loras, before.loras);
    assert.deepEqual(
        after.controls.map((c) => c.file),
        ["replacement"],
    );

    config = { loras: [], controls: [] };
    await importConfig(target);
    assert.deepEqual(await exportConfig(target), config);
    for (const n of loras) {
        assert.equal(n.loraCount, 1);
        for (const w of n.widgets.filter((w) => w.name.startsWith("lora"))) assert.equal(w.value, "(None selected)");
    }
});
