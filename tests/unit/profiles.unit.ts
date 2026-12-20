import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { test } from "node:test";
import { getModels, modelService, updateServerConnection } from "../../web/src/models";
import { legacyServers, prepareSampler, removeServerLinks } from "../../web/src/profileMigration";
import { ProfileError, ProfileService, profiles } from "../../web/src/profiles";
import { serverLabel } from "../../web/src/profileWidget";
import { offline, offlineId, online, onlineId } from "../profileFixtures";

let fetchApi: (path: string, init: any) => Promise<any>;
const app = { graph: { nodes: [] }, extensionManager: { setting: { get: () => false } } };
(globalThis as any).window = {
    comfyAPI: { app: { app }, api: { api: { fetchApi: (path: string, init: any) => fetchApi(path, init) } } },
};
const ok = (data: unknown) => ({ ok: true, json: async () => data });
const list = (...profiles: unknown[]) => ok({ profiles, default_profile: onlineId });

test("list loads coalesce, fail closed, recover and cannot roll back a write", async () => {
    const store = new ProfileService();
    let count = 0;
    fetchApi = async () => {
        count++;
        throw new Error("offline");
    };
    await Promise.all([store.ready(), store.ready()]);
    assert.equal(count, 1);
    assert.equal(store.state, "failed");
    assert.equal(store.defaultId, null);
    fetchApi = async () => list(online, { ...offline, global: true, name: online.name });
    await store.refresh();
    assert.deepEqual(
        store.groups().map((g) => g.label),
        ["My servers", "Global servers"],
    );
    assert.notEqual(store.label(store.all[0]), store.label(store.all[1]));
    let finish!: (data: any) => void;
    fetchApi = () =>
        new Promise((resolve) => {
            finish = resolve;
        });
    const pending = store.refresh();
    fetchApi = async () => ok({ ...online, name: "Changed" });
    await store.save({ name: "Changed", port: 1, server: "a", use_tls: true, global: false }, onlineId);
    finish(list(online));
    await pending;
    assert.equal(store.get(onlineId)?.name, "Changed");
});

test("endpoint revisions invalidate both in-flight and cached models independently of identical endpoints", async () => {
    fetchApi = async () => list(online, offline);
    await profiles.refresh();
    const node: any = { isDtServerNode: true, getProfileId: () => onlineId };
    let finish!: (result: any) => void;
    const calls: string[] = [];
    fetchApi = async (path, init) => {
        assert.equal(path, "/dt_grpc/files_info");
        const { profile_id } = JSON.parse(init.body);
        calls.push(profile_id);
        if (profile_id === onlineId)
            return new Promise((resolve) => {
                finish = resolve;
            });
        return ok({ models: ["second"] });
    };
    const pending = getModels(onlineId);
    assert.equal(pending, getModels(onlineId));
    assert.deepEqual((await getModels(offlineId)).models, ["second"]);
    assert.deepEqual(calls, [onlineId, offlineId]);
    fetchApi = async () => list({ ...online, revision: "new" }, offline);
    await profiles.refresh();
    finish(ok({ models: ["stale"] }));
    await assert.rejects(pending);
    assert.deepEqual(modelService.getCachedLocalModels(node), []);
    fetchApi = async () => ok({ models: ["fresh"] });
    await getModels(onlineId);
    fetchApi = async () => list({ ...online, revision: "new", name: "Renamed" }, offline);
    await profiles.refresh();
    assert.equal(modelService.getCachedLocalModels(node).length, 1);
    fetchApi = async () => list(offline);
    await profiles.refresh();
    await assert.rejects(getModels(onlineId));
    assert.deepEqual(modelService.getCachedLocalModels(node), []);
    assert.equal(modelService.getCachedLocalModels({ ...node, getProfileId: () => offlineId }).length, 1);
});

test("positional and keyed legacy layouts preserve generation settings and discard connection fields", async () => {
    for (const file of ["old_version", "sd1_a", "lora_inputs", "node"]) {
        const original = JSON.parse(await readFile(`tests/workflows/${file}.json`, "utf8")).nodes.find(
            (node: any) => node.type === "DrawThingsSampler",
        );
        const expected = original.widget_values_keyed ?? {
            width: 512,
            height: 512,
            sampler_name: "Euler A",
            seed: 1,
            clip_skip: 1,
            tea_cache_threshold: 0.2,
        };
        for (const keyed of [false, true]) {
            const data = structuredClone(original);
            if (!keyed) delete data.widget_values_keyed;
            const node: any = {
                widgets: [
                    "settings",
                    "profile_id",
                    "model",
                    "strength",
                    "seed",
                    "width",
                    "height",
                    "sampler_name",
                    "clip_skip",
                ].map((name) => ({ name })),
            };
            prepareSampler(node, data);
            assert.equal(legacyServers.get(node)?.server, "localhost");
            assert.equal(data.widgets_values[1], "");
            for (const [key, value] of Object.entries(expected)) {
                if (["server", "port", "use_tls"].includes(key)) continue;
                assert.deepEqual(data.widget_values_keyed[key], value, `${file} ${key}`);
            }
            assert.ok(!JSON.stringify(data).includes("localhost"));
        }
    }
});

test("keyed legacy samplers leave newly inserted widgets absent for model-specific defaults", () => {
    const node: any = {
        widgets: ["settings", "profile_id", "model", "steps", "width"].map((name) => ({ name, value: 20 })),
    };
    const endpoint = { server: "localhost", port: 1234, use_tls: false };
    const data: any = {
        widgets_values: ["All", "localhost", 1234, false, "saved", 512],
        widget_values_keyed: { settings: "All", ...endpoint, model: "saved", width: 512 },
    };
    prepareSampler(node, data);
    assert.equal("steps" in data.widget_values_keyed, false);
    assert.equal("steps" in data.widgets_values_named, false);
    assert.deepEqual(data.widgets_values, ["All", "", "saved", 20, 512]);
    assert.deepEqual(legacyServers.get(node), endpoint);
});

test("named widget values, unknown IDs and obsolete linked inputs", () => {
    const node: any = { widgets: [{ name: "settings" }, { name: "profile_id" }, { name: "model" }] };
    const data: any = {
        widgets_values_named: { settings: "All", profile_id: offlineId, model: "saved" },
        properties: { title: "user text" },
    };
    prepareSampler(node, data);
    assert.deepEqual(data.widgets_values, ["All", offlineId, "saved"]);
    assert.equal(data.properties.title, "user text");
    const graph = {
        nodes: [
            {
                type: "DrawThingsSampler",
                id: 1,
                inputs: [
                    { name: "server", link: 8 },
                    { name: "positive", link: 9 },
                ],
            },
            { outputs: [{ links: [8, 9] }] },
        ],
        links: [
            [8, 2, 0, 1, 0, "STRING"],
            [9, 2, 0, 1, 1, "STRING"],
        ],
    };
    removeServerLinks(graph);
    assert.deepEqual(graph.links, [[9, 2, 0, 1, 0, "STRING"]]);
    assert.deepEqual(graph.nodes[1].outputs?.[0].links, [9]);
});

test("converted server primitives are reviewable and only exclusive values are cleared", () => {
    const primitive = { id: 2, type: "PrimitiveNode", widgets_values: ["review.example"], outputs: [{ links: [1] }] };
    const sampler: any = { type: "DrawThingsSampler", id: 1, inputs: [{ name: "server", link: 1 }] };
    const graph = { nodes: [primitive, sampler], links: [{ id: 1, origin_id: 2, target_id: 1, target_slot: 0 }] };
    const shared = structuredClone(graph);
    shared.links.push({ id: 2, origin_id: 2, target_id: 3, target_slot: 0 });
    removeServerLinks(shared);
    assert.equal(shared.nodes[0].widgets_values[0], "review.example");
    removeServerLinks(graph);
    const node: any = { widgets: [{ name: "settings" }, { name: "profile_id" }] };
    prepareSampler(node, sampler);
    assert.equal(legacyServers.get(node)?.server, "review.example");
    assert.equal(sampler.widgets_values[1], "");
    assert.ok(!JSON.stringify(graph).includes("review.example"));
});

test("a late default cannot replace a manual choice or a restored empty node", async () => {
    const { default: extension } = await import("../../web/src/dtModelNodes");
    class Sampler {
        static comfyClass = "DrawThingsSampler";
        comfyClass = Sampler.comfyClass;
        widgets = [{ name: "profile_id", value: "" }];
        graph = { getNodeById: () => this };
    }
    (extension.beforeRegisterNodeDef as any)(Sampler, {}, app);
    const manual: any = new Sampler();
    const restored: any = new Sampler();
    const fresh: any = new Sampler();
    let finish!: (result: unknown) => void;
    const calls: string[] = [];
    fetchApi = async (path, init) => {
        if (path === "/dt_grpc/profiles")
            return new Promise((resolve) => {
                finish = resolve;
            });
        calls.push(JSON.parse(init.body).profile_id);
        return ok({ models: [] });
    };
    profiles.state = "loading";
    const pending = profiles.refresh();
    for (const node of [manual, restored, fresh]) node.onAdded();
    await Promise.resolve();
    manual.widgets[0].value = offlineId;
    manual.onWidgetChanged("profile_id");
    restored.onConfigure({});
    finish(list(online, offline));
    await pending;
    await new Promise((resolve) => setImmediate(resolve));
    assert.equal(manual.getProfileId(), offlineId);
    assert.equal(restored.getProfileId(), "");
    assert.equal(fresh.getProfileId(), onlineId);
    assert.deepEqual(calls.sort(), [offlineId, onlineId].sort());
    for (const node of [manual, restored, fresh]) node.onRemoved();
});

test("sampler keeps the name during checks and distinguishes auth, transport and missing profiles", async () => {
    fetchApi = async () => list(online);
    await profiles.refresh();
    const node: any = { isDtServerNode: true, getProfileId: () => onlineId };
    assert.equal(serverLabel(node, ""), "None");
    assert.equal(serverLabel(node, offlineId), "Unavailable");
    for (const [code, label] of [
        ["connection_failed", "Connection failed"],
        ["authentication_failed", "Secret required"],
    ]) {
        fetchApi = async () => ({ ok: false, json: async () => ({ error: { code } }) });
        const check = updateServerConnection(node);
        assert.equal(serverLabel(node, onlineId), online.name);
        await assert.rejects(check, (error) =>
            code === "authentication_failed"
                ? error instanceof ProfileError && error.code === code
                : !(error instanceof ProfileError),
        );
        assert.equal(serverLabel(node, onlineId), label);
    }
    fetchApi = async () => ok({ models: [] });
    await updateServerConnection(node);
    assert.equal(serverLabel(node, onlineId), online.name);
});
