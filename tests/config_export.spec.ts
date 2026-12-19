import { expect } from "@playwright/test";
import configs from "./data/configs";
import copiedFlux from "./data/copiedFlux.json" with { type: "json" };
import { type ComfyPage, test } from "./fixtures";
import type { NodeRef } from "./nodeRef";
import { onlineId } from "./profileFixtures";

test.beforeEach(async ({ comfy }) => {
    await comfy.goto();
    await comfy.updateSetting("drawthings.bridge_mode.enabled", false);
    await comfy.setClipboard("");
});

async function copy(comfy: ComfyPage, sampler: NodeRef) {
    const { page } = comfy;
    await page.evaluate(() => navigator.clipboard.writeText(""));
    await sampler.selectContextMenuOption("Copy Draw Things config");
    const read = () => page.evaluate(() => navigator.clipboard.readText());
    await expect.poll(read).not.toBe("");
    return JSON.parse(await read());
}

async function fluxSampler(comfy: ComfyPage) {
    await comfy.openWorkflow("node");
    const sampler = (await comfy.getNodeRef("DrawThingsSampler"))!;
    await comfy.setClipboard(configs.samplerFlux);
    await sampler.selectContextMenuOption("Paste Draw Things config");
    await expect
        .poll(() => sampler.getAllWidgetValues())
        .toMatchObject({
            profile_id: onlineId,
            model: { value: { file: "flux_1_dev_q5p.ckpt" } },
            sampler_name: "Euler A Trailing",
            seed_mode: "ScaleAlike",
            tea_cache_end: -3,
        });

    return sampler;
}

test("Copy Draw Things config exports sampler settings without server details", async ({ comfy }) => {
    const sampler = await fluxSampler(comfy);
    const copied = await copy(comfy, sampler);
    for (const key of ["server", "address", "port", "use_tls", "profile_id"]) {
        expect(copied).not.toHaveProperty(key);
    }
    expect(copied).toEqual(copiedFlux);
});

test("copy retains the saved model while disconnected", async ({ comfy }) => {
    const sampler = await fluxSampler(comfy);
    await sampler.selectWidgetOption("profile_id", "Offline server");
    await expect.poll(() => sampler.getWidgetValue("model")).toBe("Not connected");
    expect((await copy(comfy, sampler)).model).toBe(copiedFlux.model);
    expect(await sampler.getWidgetValue("model")).toBe("Not connected");
});

test("copy respects an explicitly cleared model", async ({ comfy }) => {
    const sampler = await fluxSampler(comfy);
    await sampler.selectWidgetOption("model", "(None selected)");
    expect(await copy(comfy, sampler)).not.toHaveProperty("model");
});

test("copy and paste round trip between differently configured samplers", async ({ comfy, page }) => {
    const source = await fluxSampler(comfy);
    const copied = await copy(comfy, source);
    const id = await page.evaluate(() => {
        const target = LiteGraph.createNode("DrawThingsSampler");
        target.pos = [2500, 540];
        app.graph.add(target);
        return Number(target.id);
    });
    const target = (await comfy.getNodeRef(id))!;
    await target.centerNode();
    expect(await target.getWidgetValue("seed")).not.toBe(copied.seed);
    await target.selectContextMenuOption("Paste Draw Things config");
    await expect.poll(() => target.getWidgetValue("model")).toMatchObject({ value: { file: copied.model } });
    // Resolution-dependent shift is recomputed at widget precision for 768 x 1152.
    expect(await copy(comfy, target)).toEqual({ ...copied, shift: 2.83 });
});

async function populatedStacks(comfy: ComfyPage) {
    await comfy.openWorkflow("all_nodes");
    const sampler = (await comfy.getNodeRef("DrawThingsSampler"))!;
    const [loraId, controlId] = await comfy.page.evaluate(() =>
        ["DrawThingsLoRA", "DrawThingsControlNet"].map((type, i) => {
            const downstream = app.graph.nodes.find((n) => n.type === type);
            const upstream = LiteGraph.createNode(type);
            upstream.pos = [-1200, i * 600];
            app.graph.add(upstream);
            upstream.connect(0, downstream, downstream.findInputSlot(i ? "control_net" : "lora_stack"));
            return Number(upstream.id);
        }),
    );
    const lora = (await comfy.getNodeRef(loraId))!;
    const control = (await comfy.getNodeRef(controlId))!;
    const lastLora = (await comfy.getNodeRef(3))!;
    const lastControl = (await comfy.getNodeRef(2))!;
    await comfy.setClipboard({ ...configs.lora12, ...configs.cnet2, ...configs.upscaler, ...configs.refiner });
    await sampler.selectContextMenuOption("Paste Draw Things config");
    await expect.poll(() => lastLora.getWidgetValue("weight_4")).toBe(1.2);
    expect(await lora.getWidgetValue("weight")).toBe(0.1);
    expect(await control.getWidgetValue("control_weight")).toBe(0.75);
    expect(await lastControl.getWidgetValue("control_weight")).toBe(0.85);
    return { sampler, lora, control, lastLora, lastControl };
}

test("copy includes refiner, upscaler and both stacks in execution order", async ({ comfy }) => {
    const { sampler } = await populatedStacks(comfy);
    const config = await copy(comfy, sampler);
    expect(config).toMatchObject({ ...configs.upscaler, ...configs.refiner });
    expect(config.loras).toEqual(configs.lora12.loras);
    expect(config.controls).toEqual(configs.cnet2.controls.map(({ noPrompt, ...control }) => control));
});

test("empty arrays clear populated LoRA and ControlNet stacks", async ({ comfy }) => {
    const { sampler, lora, control, lastLora, lastControl } = await populatedStacks(comfy);
    await comfy.setClipboard({ loras: [], controls: [] });
    await sampler.selectContextMenuOption("Paste Draw Things config");
    for (const node of [lora, lastLora]) expect(await node.getWidgetValue("lora")).toBe("(None selected)");
    for (const node of [control, lastControl])
        expect(await node.getWidgetValue("control_name")).toBe("(None selected)");
    expect(await copy(comfy, sampler)).toMatchObject({ loras: [], controls: [] });
});

test("shorter stacks clear surplus slots and downstream nodes", async ({ comfy }) => {
    const { sampler, lora, lastLora, lastControl } = await populatedStacks(comfy);
    await comfy.setClipboard({ ...configs.lora2, ...configs.cnet });
    await sampler.selectContextMenuOption("Paste Draw Things config");
    await expect.poll(() => lastLora.getWidgetValue("lora")).toBe("(None selected)");
    expect(await lora.getWidgetValue("lora_3")).toBe("(None selected)");
    expect(await lastControl.getWidgetValue("control_name")).toBe("(None selected)");
    const copied = await copy(comfy, sampler);
    expect(copied.loras).toEqual(configs.lora2.loras);
    expect(copied.controls).toHaveLength(1);
    expect(copied.controls[0].file).toBe(configs.cnet.controls[0].file);
});

test("partial configs preserve omitted stacks", async ({ comfy }) => {
    const { sampler } = await populatedStacks(comfy);
    const before = await copy(comfy, sampler);
    await comfy.setClipboard({ steps: 37 });
    await sampler.selectContextMenuOption("Paste Draw Things config");
    expect(await copy(comfy, sampler)).toMatchObject({ steps: 37, loras: before.loras, controls: before.controls });
});
