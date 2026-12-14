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
    await page.getByRole("button", { name: "Menu", exact: true }).click();
    await page.getByText("Draw Things", { exact: true }).hover();
    await page
        .getByText(/Manage servers/)
        .first()
        .click();
    await expect(page.locator("dialog.dt-servers")).toBeVisible();
}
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

test("main menu, read-only global, private duplicate, personal default and deletion", async ({ page, comfy }) => {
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
    await expect(menu.getByRole("menuitem")).toHaveText(["Manage servers"]);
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
    await expect(menu.getByRole("menuitem")).toHaveText(["Manage servers"]);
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
