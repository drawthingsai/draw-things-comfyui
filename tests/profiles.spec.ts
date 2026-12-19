import { readFile } from "node:fs/promises";
import { expect, type Page } from "@playwright/test";
import { test } from "./fixtures";
import { localCatalog, offlineId, online, onlineId } from "./profileFixtures";

const name = "Joanne's Private DT Server";
const server = "private-dt-sentinel.example";
const authMessage = "This server requires a shared secret. Shared secret authentication is not currently supported.";
const port = 63123;
const createdId = "c9306e7b-862d-41b3-834a-b74555d0b064";
const privateServer = { ...online, name, server, port };
const shared = { ...privateServer, id: offlineId, owned: false, global: true };

async function setup(page: Page, initial = [privateServer, shared]) {
    let entries = initial;
    let preferred: string | null = initial.length ? onlineId : null;
    const discoveries: string[] = [];
    const writes: any[] = [];
    const tests: any[] = [];
    await page.route("**/dt_grpc/**", async (route) => {
        const request = route.request();
        const path = request.url().split("/dt_grpc/")[1];
        const method = request.method();
        const body = request.headers()["content-type"]?.includes("application/json") ? request.postDataJSON() : {};
        if (path === "profiles" && method === "GET")
            return route.fulfill({ json: { profiles: entries, default_profile: preferred } });
        if (path === "files_info") {
            expect(Object.keys(body)).toEqual(["profile_id"]);
            discoveries.push(body.profile_id);
            return route.fulfill({ json: localCatalog });
        }
        if (path === "test_connection") {
            tests.push(body);
            return route.fulfill({ json: { ok: true } });
        }
        if (path === "default_profile") {
            preferred = body.profile_id;
            return route.fulfill({ json: { default_profile: preferred } });
        }
        if (path.startsWith("profiles")) {
            const id = path.split("/")[1] ?? createdId;
            entries = entries.filter((p) => p.id !== id);
            if (method === "DELETE") return route.fulfill({ json: { ok: true } });
            writes.push(body);
            const saved = { ...online, ...body, id, revision: String(writes.length) };
            entries.push(saved);
            return route.fulfill({ json: saved });
        }
        return route.fallback();
    });
    return {
        discoveries,
        writes,
        tests,
        preferred: () => preferred,
        revoke: () => {
            entries = entries.filter((p) => p.owned);
        },
    };
}

const getProfile = (page: Page) =>
    page.evaluate(() => {
        const n = window.app.graph.nodes.find((n) => n.type === "DrawThingsSampler");
        const w = n.widgets.find((w) => w.name === "profile_id");
        return [w.value, w._displayValue];
    });
async function openManager(page: Page) {
    await page.evaluate(() => app.extensionManager.command.execute("DrawThings.ManageServers"));
    await expect(page.locator("dialog.dt-servers")).toBeVisible();
}

async function openSettings(page: Page) {
    await page.evaluate(() => app.extensionManager.command.execute("Comfy.ShowSettingsDialog"));
    const settings = page.getByTestId("settings-dialog");
    await settings.getByText("Draw Things", { exact: true }).click();
    await expect(settings.getByText("Servers", { exact: true })).toBeVisible();
    await expect(settings.getByText("Server profiles", { exact: true })).toBeVisible();
    return settings.getByRole("button", { name: "Manage servers", exact: true });
}

const toolbarButton = (page: Page) =>
    page.getByTestId("selection-toolbox").getByRole("button", { name: "Manage servers", exact: true });

test("no main menu, and only one selected sampler offers the command", async ({ page, comfy }) => {
    await setup(page, []);
    await comfy.createNewWorkflow();
    const menu = await page.evaluate(
        () => app.extensions.find((ext) => ext.name === "Draw Things for ComfyUI").menuCommands,
    );
    expect(menu).toBeUndefined();
    const id = await createNode(page);
    await (await comfy.getNodeRef(id))!.centerNode();
    const toolbox = page.getByTestId("selection-toolbox");
    const logo = toolbox.locator(".dt-grpc-logo");
    await expect(logo).toBeVisible();
    await expect(logo).toHaveCSS("mask-image", /dt_grpc\/logo\.svg/);
    await page.evaluate(async () => {
        const url = performance
            .getEntriesByType("resource")
            .find((entry) => entry.name.includes("/extension.esm.js"))!.name;
        const { injectStyle } = await import(url);
        injectStyle();
        injectStyle();
    });
    await expect(page.locator("style#dt-grpc-css-injected")).toHaveCount(1);
    await expect(page.locator('link[href$="/drawThings.css"]')).toHaveCount(1);
    await page.evaluate(() => {
        const sampler = LiteGraph.createNode("DrawThingsSampler");
        const other = LiteGraph.createNode("KSampler");
        const group = new LiteGraph.LGraphGroup();
        for (const item of [sampler, other, group]) {
            item.pos = [400, 200];
            app.graph.add(item);
        }
    });
    const first = 0,
        second = 1,
        other = 2,
        group = 3;
    for (const indices of [[first, second], [first, other], [first, group], [group], [other], []]) {
        const count = await page.evaluate((indices) => {
            const items = [...app.graph.nodes, ...app.graph.groups];
            app.canvas.selectItems(indices.map((i) => items[i]));
            return app.canvas.selectedItems.size;
        }, indices);
        expect(count).toBe(indices.length);
        if (indices.length) await expect(toolbox).toBeVisible();
        await expect(logo).toHaveCount(0);
    }
});

test("Settings ignores a selected legacy sampler and keeps focus through a nested modal", async ({ page, comfy }) => {
    const api = await setup(page);
    await comfy.openWorkflow("old_version", false);
    await (await comfy.getNodeRef("DrawThingsSampler"))!.centerNode();
    await expect(toolbarButton(page)).toBeVisible();
    const writes: string[] = [];
    page.on("request", (request) => {
        if (request.method() === "POST" && request.url().includes("/settings"))
            writes.push(request.url(), request.postData() ?? "");
    });
    const button = await openSettings(page);
    await expect(button).toHaveText("Manage servers");
    await button.click();
    const dialog = page.locator("dialog.dt-servers");
    await expect(dialog).toContainText("No server selected");
    await dialog.getByRole("button", { name: "+ Add server" }).click();
    await expect(dialog.getByLabel("Name")).toBeFocused();
    await page.keyboard.press("Tab");
    await expect(dialog.getByLabel("Address")).toBeFocused();
    await page.keyboard.press("Escape");
    await expect(dialog).toHaveCount(0);
    await expect(button).toBeFocused();
    await button.press("Enter");
    await dialog.getByRole("button", { name: "Close" }).click();
    await expect(button).toBeFocused();
    await page.keyboard.press("Escape");
    await expect(page.getByTestId("settings-dialog")).toBeHidden();
    expect(writes.join(" ")).not.toContain("drawthings.servers.manage");
    expect(api.discoveries).toEqual([]);
    expect(api.tests).toEqual([]);
    expect(api.writes).toEqual([]);
});

test("outside clicks dismiss only the server manager and respect unsaved changes", async ({ page, comfy }) => {
    const api = await setup(page, []);
    await comfy.createNewWorkflow();
    const button = await openSettings(page);
    await button.click();
    const dialog = page.locator("dialog.dt-servers");
    const input = dialog.getByLabel("Name");
    await expect(input).toBeFocused();
    await dialog.getByRole("heading", { name: "Manage servers" }).hover();
    await page.mouse.down();
    await page.mouse.move(5, 5);
    await page.mouse.up();
    await expect(dialog).toBeVisible();
    await page.mouse.click(5, 5);
    await expect(dialog).toHaveCount(0);
    await expect(button).toBeFocused();

    await button.click();
    await input.fill("Unsaved profile");
    page.once("dialog", (prompt) => prompt.dismiss());
    await page.mouse.click(5, 5);
    await expect(input).toHaveValue("Unsaved profile");
    page.once("dialog", (prompt) => prompt.accept());
    await page.mouse.click(5, 5);
    await expect(dialog).toHaveCount(0);
    await expect(button).toBeFocused();
    expect(api.writes).toEqual([]);
    expect(api.tests).toEqual([]);
});

test("Settings and the standalone command initialize a new server without profiles", async ({ page, comfy }) => {
    await setup(page, []);
    await comfy.createNewWorkflow();
    const button = await openSettings(page);
    await button.click();
    const dialog = page.locator("dialog.dt-servers");
    await expect(dialog.getByLabel("Name")).toBeFocused();
    await dialog.getByText("Cancel").click();
    await expect(button).toBeFocused();
    await page.keyboard.press("Escape");
    await expect(page.getByTestId("settings-dialog")).toBeHidden();
    await openManager(page);
    await expect(dialog.getByLabel("Name")).toBeFocused();
    await page.mouse.click(5, 5);
    await expect(dialog).toHaveCount(0);
});

test("toolbar logo and tooltip work before About and use the current sampler", async ({ page, comfy }) => {
    const api = await setup(page, []);
    await comfy.openWorkflow("old_version", false);
    const legacy = (await comfy.getNodeRef("DrawThingsSampler"))!;
    // Leave room above tall samplers so the Run button cannot cover the toolbar.
    const selectSampler = (id: number | string) =>
        page.evaluate((id) => {
            const node = app.graph.getNodeById(id);
            app.canvas.ds.scale = Math.min(1, (window.innerHeight - 300) / node.size[1]);
            app.canvas.centerOnNode(node);
            app.canvas.selectItems([node]);
        }, id);
    await selectSampler(legacy.id);
    const button = toolbarButton(page);
    await expect(button.locator(".dt-grpc-logo")).toBeVisible();
    const before = await page.evaluate(() => app.graph.serialize());
    await button.hover();
    await expect(page.getByTestId("tooltip-text")).toHaveText("Manage servers");
    await button.click();
    const dialog = page.locator("dialog.dt-servers");
    await expect(dialog).toContainText("Review this address");
    await expect(dialog.getByLabel("Address")).toHaveValue("localhost");
    await dialog.getByText("Cancel").click();
    expect(api.discoveries).toEqual([]);
    expect(api.tests).toEqual([]);
    expect(await page.evaluate(() => app.graph.serialize())).toEqual(before);
    const sampler = (await comfy.getNodeRef(await createNode(page)))!;
    await selectSampler(sampler.id);
    await button.click();
    await expect(dialog.getByLabel("Name")).toBeFocused();
    await expect(dialog).not.toContainText("Review this address");
    await dialog.getByLabel("Name").fill(name);
    await dialog.getByText("Save", { exact: true }).click();
    await expect(dialog).toBeHidden();
    await expect.poll(() => sampler.getWidgetValue("profile_id")).toBe(createdId);
    expect(await legacy.getWidgetValue("profile_id")).toBe("");
    await button.click();
    await expect(dialog).toContainText("No server selected");
    await page.keyboard.press("Escape");
    await expect(dialog).toHaveCount(0);
    expect(await sampler.getWidgetValue("profile_id")).toBe(createdId);
    await openSettings(page);
    await page.getByTestId("settings-dialog").getByText("About", { exact: true }).click();
    const logo = page.locator(".dt-grpc-logo.dt-grpc-about-badge-logo");
    await expect(logo).toBeVisible();
    await expect(logo).toHaveCSS("mask-image", /dt_grpc\/logo\.svg/);
    await expect(logo).toHaveCSS("width", "20px");
    await expect(logo).toHaveCSS("height", "20px");
});

async function createNode(page: Page) {
    return page.evaluate(() => {
        const n = window.LiteGraph.createNode("DrawThingsSampler");
        window.app.graph.add(n);
        return Number(n.id);
    });
}

test("legacy migration is explicit and exports only the ID, including clones and API prompts", async ({
    page,
    comfy,
}) => {
    const api = await setup(page);
    await comfy.openWorkflow("old_version", false);
    const sampler = (await comfy.getNodeRef("DrawThingsSampler"))!;
    expect(await getProfile(page)).toEqual(["", "None"]);
    expect(api.discoveries).toEqual([]);
    expect(api.tests).toEqual([]);
    expect(JSON.stringify(await page.evaluate(() => app.graph.serialize()))).not.toContain("localhost");
    await sampler.selectWidgetOption("profile_id", "Manage servers");
    const dialog = page.locator("dialog.dt-servers");
    await expect(dialog.getByLabel("Address")).toHaveValue("localhost");
    await expect(dialog.getByLabel("Port")).toHaveValue("7859");
    await expect(dialog.getByLabel("Use TLS")).toBeChecked();
    await expect(dialog).toContainText("Review this address");
    expect(api.tests).toEqual([]);
    await dialog.getByLabel("Name").fill(name);
    await dialog.getByLabel("Address").fill(server);
    await dialog.getByLabel("Port").fill(String(port));
    await expect(dialog.locator("input[type=password]")).toHaveCount(0);
    await dialog.getByLabel("Visibility").selectOption("Global");
    await expect(dialog).toContainText("Everyone using this ComfyUI installation");
    await dialog.getByLabel("Use TLS").uncheck();
    await dialog.getByText("Save", { exact: true }).click();
    await expect.poll(() => api.discoveries).toContain(createdId);
    expect(api.writes[0]).toEqual({ name, server, port, global: true, use_tls: false });
    const exported = await page.evaluate(async () => {
        const n = app.graph.nodes.find((n) => n.type === "DrawThingsSampler");
        const clone = n.clone();
        return { node: n.serialize(), clone: clone.serialize(), ...(await app.graphToPrompt()) };
    });
    expect(exported.output[String(sampler.id)].inputs.profile_id).toBe(createdId);
    for (const node of [exported.node, exported.clone]) {
        expect(node.widgets_values[1]).toBe(createdId);
        expect(node.widget_values_keyed.profile_id).toBe(createdId);
        if (node.widgets_values_named) expect(node.widgets_values_named.profile_id).toBe(createdId);
    }
    for (const sentinel of [name, server, String(port), "shared_secret", "use_tls", "localhost"])
        expect(JSON.stringify(exported)).not.toContain(sentinel);
    await page.evaluate(async (wf) => await app.loadGraphData(wf), exported.workflow);
    expect((await getProfile(page))[0]).toBe(createdId);
    expect(api.discoveries).not.toContain(onlineId);
});

test("new nodes use the personal default, menu distinguishes duplicates and revocation preserves the ID", async ({
    page,
    comfy,
}) => {
    const api = await setup(page);
    await comfy.createNewWorkflow();
    const id = await createNode(page);
    const sampler = (await comfy.getNodeRef(id))!;
    await expect.poll(() => sampler.getWidgetValue("profile_id")).toBe(onlineId);
    await sampler.clickWidget("profile_id");
    const menu = page.locator(".dt-server-menu").last();
    await expect(menu.getByRole("menuitem")).toHaveText([
        "None",
        `✓ ${name} · ${server}:${port} · 1`,
        `${name} · ${server}:${port} · 2`,
        "Manage servers",
    ]);
    await menu.getByText(/· 2$/).click();
    await expect.poll(() => api.discoveries).toContain(offlineId);
    api.revoke();
    await page.evaluate(() => window.dispatchEvent(new Event("focus")));
    await expect.poll(() => getProfile(page)).toEqual([offlineId, "Unavailable"]);
    const data = await page.evaluate(() => app.graph.serialize());
    expect(data.nodes.find((n) => n.type === "DrawThingsSampler").widgets_values[1]).toBe(offlineId);
    api.discoveries.length = 0;
    await page.evaluate(async (wf) => await app.loadGraphData(wf), data);
    expect(await getProfile(page)).toEqual([offlineId, "Unavailable"]);
    expect(api.discoveries).toEqual([]);
});

test("None clears the sampler without changing the default or reconnecting on reload", async ({ page, comfy }) => {
    const api = await setup(page, [privateServer]);
    await comfy.createNewWorkflow();
    const sampler = (await comfy.getNodeRef(await createNode(page)))!;
    await expect.poll(() => api.discoveries).toContain(onlineId);
    api.discoveries.length = 0;
    await sampler.selectWidgetOption("profile_id", "None");
    await expect.poll(() => getProfile(page)).toEqual(["", "None"]);
    const workflow = await page.evaluate(() => app.graph.serialize());
    expect(workflow.nodes[0].widgets_values[1]).toBe("");
    await page.evaluate(async (wf) => await app.loadGraphData(wf), workflow);
    expect(await getProfile(page)).toEqual(["", "None"]);
    await (await comfy.getNodeRef("DrawThingsSampler"))!.clickWidget("profile_id");
    await expect(page.locator(".dt-server-menu").last().getByRole("menuitem")).toHaveText([
        "✓ None",
        name,
        "Manage servers",
    ]);
    expect(api.preferred()).toBe(onlineId);
    expect(api.writes).toEqual([]);
    expect(api.discoveries).toEqual([]);
});

test("choosing None before profiles load prevents a late default", async ({ page, comfy }) => {
    const api = await setup(page, [privateServer]);
    let release!: () => void;
    const pending = new Promise<void>((resolve) => {
        release = resolve;
    });
    await page.route("**/dt_grpc/profiles", async (route) => {
        await pending;
        await route.fallback();
    });
    await comfy.createNewWorkflow();
    const sampler = (await comfy.getNodeRef(await createNode(page)))!;
    await sampler.selectWidgetOption("profile_id", "None");
    release();
    const fresh = (await comfy.getNodeRef(await createNode(page)))!;
    await expect.poll(() => fresh.getWidgetValue("profile_id")).toBe(onlineId);
    expect(await sampler.getWidgetValue("profile_id")).toBe("");
    expect(api.discoveries).not.toContain("");
});

test("command, read-only global, private duplicate, personal default and deletion", async ({ page, comfy }) => {
    const api = await setup(page);
    await comfy.createNewWorkflow();
    await openManager(page);
    const dialog = page.locator("dialog.dt-servers");
    await dialog.locator(".dt-list button").filter({ hasText: "· 2" }).click();
    await expect(dialog.locator("dd").getByText(server)).toBeVisible();
    await expect(dialog.getByLabel("Address")).toBeHidden();
    await expect(dialog).not.toContainText("Shared secret");
    await dialog.getByText("Test connection").click();
    await expect(dialog).toContainText("Connection successful");
    expect(api.tests).toEqual([{ profile_id: offlineId }]);
    await dialog.getByRole("checkbox", { name: "Default server" }).check();
    await dialog.getByText("Save default").click();
    await expect.poll(api.preferred).toBe(offlineId);
    await expect(dialog).toBeHidden();
    await openManager(page);
    await dialog.locator(".dt-list button").filter({ hasText: "· 2" }).click();
    await dialog.getByText("Duplicate", { exact: true }).click();
    await expect(dialog.getByLabel("Visibility")).toHaveValue("Private");
    await dialog.getByText("Save", { exact: true }).click();
    await expect.poll(() => api.writes.length).toBe(1);
    expect(api.writes[0]).not.toHaveProperty("shared_secret");
    const id = await createNode(page);
    const sampler = (await comfy.getNodeRef(id))!;
    await expect.poll(() => sampler.getWidgetValue("profile_id")).toBe(offlineId);
    await sampler.selectWidgetOption("profile_id", /copy/);
    await sampler.selectWidgetOption("profile_id", "Manage servers");
    await dialog.locator(".dt-list button").filter({ hasText: "copy" }).click();
    page.once("dialog", (d) => d.accept());
    await dialog.getByText("Delete", { exact: true }).click();
    await expect.poll(() => getProfile(page)).toEqual([createdId, "Unavailable"]);
    await page.keyboard.press("Escape");
    await expect(dialog).toBeHidden();
});

test("manage opens without selection, cancellation preserves the sampler and edits can be tested", async ({
    page,
    comfy,
}) => {
    const api = await setup(page, [privateServer]);
    await comfy.createNewWorkflow();
    const sampler = (await comfy.getNodeRef(await createNode(page)))!;
    const dialog = page.locator("dialog.dt-servers");
    const manage = () => sampler.selectWidgetOption("profile_id", "Manage servers");
    await expect.poll(() => getProfile(page)).toEqual([onlineId, name]);
    await manage();
    await expect(dialog).toContainText("No server selected");
    await expect(dialog.locator("[aria-current=true]")).toHaveCount(0);
    await expect(dialog).not.toContainText(/…|\.\.\./);
    await page.keyboard.press("Escape");
    expect(await getProfile(page)).toEqual([onlineId, name]);
    await manage();
    await dialog.locator(".dt-list button").first().click();
    await dialog.getByLabel("Name").fill("Renamed");
    await dialog.getByRole("checkbox", { name: "Default server" }).uncheck();
    await dialog.getByLabel("Address").fill("changed.example");
    await dialog.getByText("Test connection").click();
    await expect(dialog).toContainText("Connection successful");
    expect(api.tests).toEqual([{ profile_id: onlineId, server: "changed.example", port, use_tls: true }]);
    expect(api.writes).toHaveLength(0);
    await dialog.getByText("Save", { exact: true }).click();
    await expect.poll(api.preferred).toBe(null);
    expect(api.writes[0]).not.toHaveProperty("shared_secret");
    expect(await getProfile(page)).toEqual([onlineId, "Renamed"]);
});

test("authentication errors survive discovery, model menus and connection tests", async ({ page, comfy }) => {
    await setup(page, [privateServer]);
    await page.route(/dt_grpc\/(files_info|test_connection)$/, (route) =>
        route.fulfill({ status: 502, json: { error: { code: "authentication_failed" } } }),
    );
    await comfy.createNewWorkflow();
    const sampler = (await comfy.getNodeRef(await createNode(page)))!;
    await expect.poll(() => getProfile(page)).toEqual([onlineId, "Secret required"]);
    await sampler.selectWidgetOption("profile_id", "Manage servers");
    const dialog = page.locator("dialog.dt-servers");
    await dialog.locator(".dt-list button").first().click();
    await dialog.getByText("Test connection").click();
    await expect(dialog.locator("[role=status]")).toHaveText(authMessage);
    await dialog.getByText("Cancel").click();
    expect(await getProfile(page)).toEqual([onlineId, "Secret required"]);
    await sampler.clickWidget("model");
    await expect(page.locator(".litecontextmenu").last()).toContainText(authMessage);
});

test("legacy review takes priority with no profiles", async ({ page, comfy }) => {
    const api = await setup(page, []);
    await comfy.openWorkflow("old_version", false);
    await page.evaluate(async () => {
        const data = app.graph.serialize();
        const sampler = data.nodes.find((n) => n.type === "DrawThingsSampler");
        Object.assign(sampler.widget_values_keyed, { server: "legacy.example", port: 1234, use_tls: false });
        await app.loadGraphData(data);
    });
    const sampler = (await comfy.getNodeRef("DrawThingsSampler"))!;
    await sampler.clickWidget("profile_id");
    const menu = page.locator(".dt-server-menu").last();
    await expect(menu.getByRole("menuitem")).toHaveText(["✓ None", "Manage servers"]);
    await menu.getByText("Manage servers").click();
    const dialog = page.locator("dialog.dt-servers");
    await expect(dialog).toContainText("Review this address");
    await expect(dialog.getByLabel("Address")).toHaveValue("legacy.example");
    await expect(dialog.getByLabel("Port")).toHaveValue("1234");
    await expect(dialog.getByLabel("Use TLS")).not.toBeChecked();
    await dialog.getByText("Cancel").click();
    expect(await getProfile(page)).toEqual(["", "None"]);
    expect(api.tests).toEqual([]);
    expect(api.discoveries).toEqual([]);
    expect(api.writes).toEqual([]);
    expect(JSON.stringify(await page.evaluate(() => app.graph.serialize()))).not.toContain("legacy.example");
});

test("empty selector adds a private server even when offline and validates before testing", async ({ page, comfy }) => {
    const api = await setup(page, []);
    await page.route("**/dt_grpc/test_connection", (route) =>
        route.fulfill({ status: 502, json: { error: { code: "connection_failed" } } }),
    );
    await comfy.createNewWorkflow();
    const sampler = (await comfy.getNodeRef(await createNode(page)))!;
    await expect.poll(() => getProfile(page)).toEqual(["", "None"]);
    await sampler.clickWidget("profile_id");
    const menu = page.locator(".dt-server-menu").last();
    await expect(menu.getByRole("menuitem")).toHaveText(["✓ None", "Manage servers"]);
    await menu.getByText("Manage servers").click();
    const dialog = page.locator("dialog.dt-servers");
    await dialog.getByLabel("Name").fill("Offline");
    await dialog.getByLabel("Port").fill("0");
    await dialog.getByText("Save", { exact: true }).click();
    expect(api.writes).toEqual([]);
    await dialog.getByLabel("Port").fill("7859");
    await dialog.getByText("Test connection").click();
    await expect(dialog).toContainText("Connection failed");
    page.once("dialog", (d) => d.dismiss());
    await page.keyboard.press("Escape");
    await expect(dialog.getByLabel("Name")).toHaveValue("Offline");
    await dialog.getByText("Save", { exact: true }).click();
    await expect.poll(() => getProfile(page)).toEqual([createdId, "Offline"]);
    expect(api.writes).toEqual([{ name: "Offline", server: "localhost", port: 7859, use_tls: true, global: false }]);
});

test("unconfigured exports remain empty with a default until a server is chosen", async ({ page, comfy }) => {
    const api = await setup(page);
    await comfy.openWorkflow("node", false);
    const exported = await page.evaluate(() => app.graph.serialize());
    await page.evaluate(async (wf) => await app.loadGraphData(wf), exported);
    await expect.poll(() => getProfile(page)).toEqual(["", "None"]);
    expect(api.discoveries).toEqual([]);
    const sampler = (await comfy.getNodeRef("DrawThingsSampler"))!;
    await sampler.selectWidgetOption("profile_id", /· 2$/);
    await expect.poll(() => api.discoveries).toContain(offlineId);
    expect(api.discoveries).not.toContain(onlineId);
});

test("failed initial load recovers without applying a late default and menu names are plain text", async ({
    page,
    comfy,
}) => {
    const label = "<b>Studio</b>";
    const api = await setup(page, [{ ...privateServer, name: label }]);
    const failure = async (route: import("@playwright/test").Route) =>
        route.fulfill({ status: 500, json: { error: { code: "storage_error" } } });
    await page.route("**/dt_grpc/profiles", failure);
    await comfy.createNewWorkflow();
    const sampler = (await comfy.getNodeRef(await createNode(page)))!;
    await expect.poll(() => getProfile(page)).toEqual(["", "Load failed"]);
    await sampler.selectWidgetOption("profile_id", "Manage servers");
    const dialog = page.locator("dialog.dt-servers");
    await expect(dialog).toContainText("Retry");
    await expect(dialog.locator("form")).toHaveCount(0);
    await page.keyboard.press("Escape");
    await page.unroute("**/dt_grpc/profiles", failure);
    await sampler.clickWidget("profile_id");
    const menu = page.locator(".dt-server-menu").last();
    await expect(menu).toContainText(label);
    expect(api.discoveries).toEqual([]);
    await menu.getByText(label, { exact: true }).click();
    await expect.poll(() => getProfile(page)).toEqual([onlineId, label]);
});

test("Manage servers waits for a pending list and counts accessible global servers", async ({ page, comfy }) => {
    await setup(page, []);
    let release!: () => void;
    const pending = new Promise<void>((resolve) => {
        release = resolve;
    });
    await page.route("**/dt_grpc/profiles", async (route) => {
        await pending;
        await route.fulfill({ json: { profiles: [shared], default_profile: null } });
    });
    await comfy.createNewWorkflow();
    const sampler = (await comfy.getNodeRef(await createNode(page)))!;
    await sampler.selectWidgetOption("profile_id", "Manage servers");
    const dialog = page.locator("dialog.dt-servers");
    await expect(dialog).toContainText("Loading servers");
    await expect(dialog.locator("form")).toHaveCount(0);
    release();
    await expect(dialog).toContainText("No server selected");
    await expect(dialog.locator(".dt-list button")).toHaveText([name]);
    await expect(dialog.locator("form")).toHaveCount(0);
    await page.keyboard.press("Escape");
    expect(await getProfile(page)).toEqual(["", "None"]);
});

test("editing an endpoint reconnects every sampler using the profile", async ({ page, comfy }) => {
    const api = await setup(page, [privateServer]);
    await page.route("**/dt_grpc/files_info", (route) =>
        api.writes.length ? route.fallback() : route.fulfill({ status: 502 }),
    );
    await comfy.createNewWorkflow();
    await comfy.updateSetting("drawthings.bridge_mode.enabled", false);
    const first = (await comfy.getNodeRef(await createNode(page)))!;
    const second = (await comfy.getNodeRef(await createNode(page)))!;
    await page.evaluate((id) => {
        app.graph.getNodeById(id).pos = [1000, 0];
    }, second.id);
    for (const node of [first, second]) await expect.poll(() => node.getWidgetValue("model")).toBe("Not connected");
    await openManager(page);
    const dialog = page.locator("dialog.dt-servers");
    await dialog.locator(".dt-list button").first().click();
    await dialog.getByLabel("Address").fill("new.example");
    await dialog.getByText("Save", { exact: true }).click();
    await expect(dialog).toBeHidden();
    for (const node of [first, second]) {
        await expect.poll(() => node.getWidgetValue("model")).not.toBe("Not connected");
        expect(await node.getWidgetValue("profile_id")).toBe(onlineId);
    }
    expect(api.discoveries).toContain(onlineId);
    for (const node of [first, second]) {
        await node.centerNode();
        expect(await node.getWidgetOptions("model")).toContain("animyo (SD)");
    }
});

test("a delayed failure from the previous server cannot disconnect a new selection", async ({ page, comfy }) => {
    const api = await setup(page, [privateServer, { ...shared, name: "Replacement" }]);
    let release!: () => void;
    const pending = new Promise<void>((resolve) => {
        release = resolve;
    });
    const oldRequest = page.waitForRequest("**/dt_grpc/files_info");
    await page.route("**/dt_grpc/files_info", async (route) => {
        if (route.request().postDataJSON().profile_id !== onlineId) return route.fallback();
        await pending;
        await route.fulfill({ status: 502 });
    });
    await comfy.createNewWorkflow();
    await comfy.updateSetting("drawthings.bridge_mode.enabled", false);
    const sampler = (await comfy.getNodeRef(await createNode(page)))!;
    const request = await oldRequest;
    await sampler.selectWidgetOption("profile_id", "Replacement");
    await expect.poll(() => api.discoveries).toContain(offlineId);
    await sampler.selectWidgetOption("model", /animyo/);
    release();
    await (await request.response())!.finished();
    await expect.poll(() => getProfile(page)).toEqual([offlineId, "Replacement"]);
    expect(await sampler.getWidgetValue("model")).toMatchObject({ value: { file: "animyo.ckpt" } });
    expect(await sampler.getWidgetOptions("model")).toContain("animyo (SD)");
});

test("API imports with missing and empty profiles never inherit the default", async ({ page, comfy }) => {
    const api = await setup(page, [privateServer]);
    await comfy.createNewWorkflow();
    await page.evaluate(async () => {
        await app.loadApiJson(
            {
                "1": { class_type: "DrawThingsSampler", inputs: { seed: 41 } },
                "2": { class_type: "DrawThingsSampler", inputs: { seed: 42, profile_id: "" } },
            },
            "profiles-api.json",
        );
    });
    for (const id of [1, 2]) {
        const sampler = (await comfy.getNodeRef(id))!;
        await expect.poll(() => sampler.getWidgetValue("model")).toBe("Not connected");
        expect(await sampler.getWidgetValue("profile_id")).toBe("");
        expect(await sampler.getWidgetValue("seed")).toBe(40 + id);
    }
    expect(api.discoveries).toEqual([]);
    const fresh = (await comfy.getNodeRef(await createNode(page)))!;
    await expect.poll(() => fresh.getWidgetValue("profile_id")).toBe(onlineId);
});

test("legacy primitive server links migrate without moving prompt connections", async ({ page, comfy }) => {
    const api = await setup(page);
    await comfy.createNewWorkflow();
    const workflow = JSON.parse(await readFile("./tests/workflows/sd1_a.json", "utf8"));
    const sampler = workflow.nodes.find((n) => n.type === "DrawThingsSampler");
    // Insert the converted server before positive and negative to exercise slot remapping.
    for (const link of workflow.links) if (link[3] === sampler.id && link[4] >= 2) link[4]++;
    const id = ++workflow.last_node_id;
    const link = ++workflow.last_link_id;
    sampler.inputs.splice(2, 0, { name: "server", type: "STRING", widget: { name: "server" }, link });
    workflow.nodes.push({
        id,
        type: "PrimitiveNode",
        pos: [0, 0],
        size: [200, 80],
        flags: {},
        order: 0,
        mode: 0,
        inputs: [],
        outputs: [{ name: "STRING", type: "STRING", links: [link] }],
        properties: {},
        widgets_values: ["linked.example"],
    });
    workflow.links.push([link, id, 0, sampler.id, 2, "STRING"]);
    await page.evaluate(async (wf) => await app.loadGraphData(wf), workflow);
    expect(await getProfile(page)).toEqual(["", "None"]);
    const exported = await page.evaluate(() => app.graphToPrompt());
    expect(exported.output[String(sampler.id)].inputs).toMatchObject({
        positive: ["11", 0],
        negative: ["12", 0],
        profile_id: "",
    });
    expect(JSON.stringify(exported)).not.toContain("linked.example");
    expect(exported.workflow.links.some((l) => l[0] === link)).toBe(false);
    const node = (await comfy.getNodeRef(sampler.id))!;
    await node.centerNode();
    await node.selectWidgetOption("profile_id", "Manage servers");
    await expect(page.locator("dialog.dt-servers").getByLabel("Address")).toHaveValue("linked.example");
    expect(api.discoveries).toEqual([]);
    expect(api.tests).toEqual([]);
});
