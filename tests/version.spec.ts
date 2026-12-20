import "dotenv/config";
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { expect } from "@playwright/test";
import { test } from "./fixtures";

export const workflowFolder = "./tests/workflows";

test("load workflow from previous version", async ({ comfy }) => {
    // load workflow
    await comfy.goto();
    await comfy.openWorkflow(join(workflowFolder, "old_version.json"));

    // Correct positional migration should not require a corrective toast.
    const sampler = await comfy.getNodeRef("DrawThingsSampler");
    expect(await sampler?.getAllWidgetValues()).toMatchObject({
        width: 512,
        height: 512,
        seed: 1,
        sampler_name: "Euler A",
    });

    // check properties
    const node = (await comfy.getNodeRef("DrawThingsSampler"))!;
    await node.centerNode();
    await node.selectWidgetOption("sampler_name", "TCD");
    await expect(await node.isWidgetVisible("stochastic_sampling_gamma")).toBeTruthy();

    // assert workflow json file used the old prompt nodes
    const workflowJson = await readFile(join(workflowFolder, "old_version.json"), "utf-8");
    expect(workflowJson).toContain("DrawThingsPositive");
    expect(workflowJson).toContain("DrawThingsNegative");
    expect(workflowJson).not.toContain("DrawThingsPrompt");

    // assert the old nodes were replaced when loaded
    const negativeNode = await comfy.getNodeRef("DrawThingsNegative", {
        doNotThrow: true,
    });
    expect(negativeNode).toBeUndefined();

    const positiveNode = await comfy.getNodeRef("DrawThingsPositive", {
        doNotThrow: true,
    });
    expect(positiveNode).toBeUndefined();

    const promptNode = await comfy.getNodeRef("DrawThingsPrompt");
    expect(promptNode).not.toBeUndefined();
});

test("sampler widgets serialization", async ({ comfy }) => {
    // start with empty workflow
    await comfy.createNewWorkflow();

    // add sampler node
    const node = await comfy.addNode(["DrawThings", "Draw Things Sampler"], 0, 0);
    await node.centerNode();

    // change various widget values
    await node.selectWidgetOption("sampler_name", "TCD");
    await node.setWidgetValue("stochastic_sampling_gamma", 0.5);
    await node.setWidgetValue("width", 1024);
    await node.setWidgetValue("height", 768);

    const workflow = await comfy.exportWorkflow();
    const saved = workflow.nodes.find((n) => n.type === "DrawThingsSampler");
    expect(saved.widget_values_keyed).toMatchObject({
        sampler_name: "TCD",
        stochastic_sampling_gamma: 0.5,
        width: 1024,
        height: 768,
    });
    expect(saved.widgets_values[1]).toBe(saved.widget_values_keyed.profile_id);
    saved.widgets_values = [];
    await comfy.page.evaluate(async (data) => await window.app.loadGraphData(data), workflow);
    expect(await (await comfy.getNodeRef("DrawThingsSampler"))?.getAllWidgetValues()).toMatchObject({
        sampler_name: "TCD",
        stochastic_sampling_gamma: 0.5,
        width: 1024,
        height: 768,
        profile_id: saved.widget_values_keyed.profile_id,
    });
});

test("updates notes", async ({ comfy, page }) => {
    // Keep announcement state local to this test while other workers load samplers.
    let userData: unknown;
    const isAnnouncementData = (url: URL) =>
        decodeURIComponent(url.pathname).endsWith("/userdata/./draw-things-comfyui/data.json");
    await page.route(isAnnouncementData, async (route) => {
        const request = route.request();
        if (request.method() === "GET") {
            await route.fulfill(userData === undefined ? { status: 404 } : { json: userData });
        } else if (request.method() === "POST") {
            userData = request.postDataJSON();
            await route.fulfill({ json: "draw-things-comfyui/data.json" });
        } else {
            await route.fallback();
        }
    });

    const toastLoc = comfy.getToast("Draw Things for ComfyUI");

    // load workflow that doesn't use DT
    await comfy.createNewWorkflow();
    await page.waitForTimeout(5000);
    await expect(toastLoc).not.toBeVisible({ timeout: 5000 });

    // load workflow with DT sampler
    await comfy.openWorkflow(join(workflowFolder, "node.json"));

    // assert update notes appears
    await expect(toastLoc).toBeVisible();

    // Wait for the sampler to read the saved data again after reload.
    expect(userData).toMatchObject({ announced: expect.any(Array) });
    const readAfterReload = page.waitForResponse(
        (response) => isAnnouncementData(new URL(response.url())) && response.request().method() === "GET",
    );
    await page.reload();
    expect((await readAfterReload).status()).toBe(200);
    await page.waitForTimeout(5000);

    // assert notes does not appear
    await expect(toastLoc).not.toBeVisible({ timeout: 5000 });
});
