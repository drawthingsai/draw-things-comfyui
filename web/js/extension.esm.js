import { app } from '../../scripts/app.js';

// web/src/extension.ts

// src/modelVersions.json
var modelVersions_default = [
  {
    version: "auraflow",
    name: "AuraFlow",
    tag: "AF",
    features: ["cfgZero"]
  },
  {
    version: "flux1",
    name: "FLUX.1",
    tag: "F1",
    features: [
      "cfgZero",
      "resolutionDependentShift",
      "zeroNegativePrompt",
      "separateClipL",
      "guidanceEmbed",
      "teaCache"
    ]
  },
  {
    version: "flux2",
    name: "FLUX.2",
    tag: "F2",
    features: ["cfgZero", "guidanceEmbed", "resolutionDependentShift"]
  },
  {
    version: "flux2_4b",
    name: "FLUX.2 [4B]",
    tag: "F2",
    features: ["cfgZero", "resolutionDependentShift"]
  },
  {
    version: "flux2_9b",
    name: "FLUX.2 [9B]",
    tag: "F2",
    features: ["resolutionDependentShift", "cfgZero"]
  },
  {
    version: "hidream_i1",
    name: "HiDream-I1",
    tag: "HiD",
    features: [
      "cfgZero",
      "resolutionDependentShift",
      "zeroNegativePrompt",
      "separateClipL",
      "guidanceEmbed",
      "separateOpenClipG",
      "separateT5Text"
    ]
  },
  {
    version: "hunyuan_video",
    name: "HunyuanVideo",
    tag: "Hun",
    features: ["cfgZero", "numFrames", "compressionArtifacts", "teaCache", "guidanceEmbed"],
    numFramesStep: 4
  },
  {
    version: "kandinsky2.1",
    name: "Kandinsky 2.1",
    tag: "Kan",
    features: ["deprecated"]
  },
  {
    version: "ltx2",
    name: "LTX-2",
    tag: "LTX2",
    features: ["cfgZero", "numFrames", "compressionArtifacts"],
    numFramesStep: 8
  },
  {
    version: "ltx2.3",
    name: "LTX-2.3",
    tag: "LTX2.3",
    features: ["numFrames"],
    aliases: ["ltx2_3"],
    numFramesStep: 8
  },
  {
    version: "pixart",
    name: "PixArt",
    tag: "Pix",
    features: ["zeroNegativePrompt"]
  },
  {
    version: "qwen_image",
    name: "Qwen-Image",
    tag: "Qwen",
    features: ["cfgZero", "resolutionDependentShift"]
  },
  {
    version: "sd3",
    name: "Stable Diffusion 3",
    tag: "SD3",
    features: [
      "cfgZero",
      "resolutionDependentShift",
      "zeroNegativePrompt",
      "separateClipL",
      "t5TextEncoder",
      "separateOpenClipG"
    ]
  },
  {
    version: "sd3_large",
    name: "Stable Diffusion 3 Large",
    tag: "SD3L",
    features: [
      "cfgZero",
      "resolutionDependentShift",
      "zeroNegativePrompt",
      "separateClipL",
      "separateOpenClipG",
      "t5TextEncoder"
    ]
  },
  {
    version: "sdxl_base_v0.9",
    name: "Stable Diffusion XL 0.9 Base",
    tag: "SDXL",
    features: ["zeroNegativePrompt", "sdxlSize"]
  },
  {
    version: "sdxl_refiner_v0.9",
    name: "Stable Diffusion XL 0.9 Refiner",
    tag: "SDXL",
    features: ["zeroNegativePrompt", "sdxlSize"]
  },
  {
    version: "ssd_1b",
    name: "Segmind Stable Diffusion 1B",
    tag: "SSD",
    features: ["zeroNegativePrompt"]
  },
  {
    version: "svd_i2v",
    name: "Stable Video Diffusion Image-to-Video",
    tag: "SVD",
    features: ["numFrames", "svdOptions"],
    numFramesStep: 1
  },
  {
    version: "v1",
    name: "Stable Diffusion",
    tag: "SD",
    features: []
  },
  {
    version: "v2",
    name: "Stable Diffusion 2",
    tag: "SD2",
    features: []
  },
  {
    version: "wan_v2.1_1.3b",
    name: "Wan 2.1 [1.3B]",
    tag: "Wan",
    features: ["numFrames", "cfgZero", "causalInference", "compressionArtifacts", "teaCache"],
    numFramesStep: 4
  },
  {
    version: "wan_v2.1_14b",
    name: "Wan 2.1 [14B]",
    tag: "Wan",
    features: ["numFrames", "compressionArtifacts", "cfgZero", "causalInference", "teaCache"],
    numFramesStep: 4
  },
  {
    version: "wan_v2.2_5b",
    name: "Wan 2.2 [5B]",
    tag: "Wan",
    features: ["numFrames", "cfgZero", "causalInference", "compressionArtifacts"],
    numFramesStep: 4
  },
  {
    version: "wurstchen_v3.0_stage_c",
    name: "W\xFCrstchen 3.0 Stage C",
    tag: "Wur",
    features: ["deprecated"]
  },
  {
    version: "z_image",
    name: "Z-Image",
    tag: "Z Image",
    features: ["cfgZero", "resolutionDependentShift"]
  },
  {
    version: "ernie_image",
    name: "ERNIE Image",
    tag: "Ernie",
    features: ["cfgZero"]
  },
  {
    version: "cosmos2.5_2b",
    name: "Cosmos 2.5 [2B]",
    tag: "Cosmos2.5",
    features: ["cfgZero", "resolutionDependentShift"]
  },
  {
    version: "ideogram_4",
    name: "Ideogram 4",
    tag: "Ideogram4",
    features: ["cfgZero", "resolutionDependentShift", "zeroNegativePrompt"]
  },
  {
    version: "krea_2",
    name: "Krea 2",
    tag: "Krea2",
    features: ["cfgZero", "resolutionDependentShift"]
  },
  {
    version: "minimax_h3",
    name: "MiniMax Hailuo 3",
    tag: "MMH3",
    features: [
      "cfgZero",
      "resolutionDependentShift",
      "numFrames",
      "audioShift",
      "compressionArtifacts",
      "solAttention",
      "teaCache"
    ],
    numFramesStep: 4
  },
  {
    version: "minimax_h3_image",
    name: "MiniMax H3 Image",
    tag: "MMH3 Image",
    features: ["cfgZero"]
  },
  {
    version: "qwen_image_2.1",
    name: "Qwen-Image 2.1",
    tag: "Qwen 2.1",
    features: ["cfgZero", "resolutionDependentShift"]
  },
  {
    version: "seedvr2_3b",
    name: "SeedVR2 3B",
    tag: "SeedVR2 3b",
    features: ["cfgZero", "resolutionDependentShift"]
  },
  {
    version: "seedvr2_7b",
    name: "SeedVR2 7B",
    tag: "SeedVR2 7b",
    features: ["cfgZero", "resolutionDependentShift"]
  },
  {
    version: "moss_image",
    name: "MOSS Image",
    tag: "MOSS",
    features: ["cfgZero", "resolutionDependentShift"]
  },
  {
    version: "flux3_5b",
    name: "FLUX.3 [klein] 5.6B",
    tag: "F3k",
    features: ["cfgZero", "resolutionDependentShift"]
  }
];

// web/src/modelsTypes.ts
var combinedModelsResponseKeys = [
  "officialModels",
  "officialCnets",
  "officialLoras",
  "communityModels",
  "communityCnets",
  "communityLoras",
  "communityEmbeddings",
  "uncuratedModels"
];

// web/src/util.ts
function setCallback(target, callbackName, callback) {
  const original = target[callbackName];
  target[callbackName] = function(...args) {
    const r = original?.apply(this, args);
    callback?.apply(this, args);
    return r;
  };
}
function updateProto(base, update) {
  const proto = base.prototype;
  for (const key in update) {
    const val = update[key];
    if (typeof val === "function" && typeof proto[key] === "function") {
      const original = proto[key];
      const added = val;
      proto[key] = function(...args) {
        const r = original.apply(this, args);
        try {
          added.apply(this, args);
        } catch {
        }
        return r;
      };
    } else if (isPropertyDescriptor(val)) {
      Object.defineProperty(proto, key, val);
    } else {
      proto[key] = val;
    }
  }
}
function isPropertyDescriptor(v) {
  if (v == null) return false;
  const hasDescKeys = "value" in v || "get" in v || "set" in v || "writable" in v || "enumerable" in v || "configurable" in v;
  return typeof v === "object" && hasDescKeys;
}
var propertyMap = {
  preserveOriginalAfterInpaint: "preserve_original",
  hiresFix: "high_res_fix",
  sampler: "sampler_name"
};
Object.fromEntries(Object.entries(propertyMap).map(([k, v]) => [v, k]));
function findWidgetByName(node, name) {
  return node.widgets?.find((w) => w.name === name);
}
function getApp() {
  return window.comfyAPI.app.app;
}
function getApi() {
  return window.comfyAPI.api.api;
}
function getLiteGraph() {
  return window.LiteGraph;
}
function getLGraphCanvas() {
  return window.LGraphCanvas;
}
function plainWidgetValues(node) {
  const keyed = {};
  for (const w of node.widgets ?? []) {
    if (w.value === void 0) continue;
    try {
      keyed[w.name] = JSON.parse(JSON.stringify(w.value));
    } catch {
    }
  }
  return keyed;
}

// web/src/profiles.ts
function profileId(value) {
  return typeof value === "string" && /^[a-f0-9]{8}-[a-f0-9]{4}-4[a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12}$/.test(value) ? value : "";
}
var messages = {
  invalid_configuration: "Invalid configuration. Check the server settings.",
  invalid_user: "Unable to identify your ComfyUI user.",
  profile_unavailable: "Profile unavailable",
  forbidden: "Only the owner can edit this server.",
  authentication_failed: "This server requires a shared secret. Shared secret authentication is not currently supported.",
  connection_failed: "Connection failed. Check the address, port and TLS.",
  storage_error: "ComfyUI could not read or save server profiles."
};
var ProfileError = class extends Error {
  constructor(code) {
    super(messages[code] ?? "Server request failed. Please retry.");
    this.code = code;
  }
};
async function profileRequest(path, method = "GET", body) {
  try {
    const response = await getApi().fetchApi(`/dt_grpc/${path}`, {
      method,
      cache: "no-store",
      ...body && { headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) }
    });
    const data = await response.json();
    if (!response.ok) throw new ProfileError(data?.error?.code ?? "request_failed");
    return data;
  } catch (error) {
    if (error instanceof ProfileError) throw error;
    throw new ProfileError("request_failed");
  }
}
var ProfileService = class {
  constructor() {
    this.byId = /* @__PURE__ */ new Map();
    this.listeners = /* @__PURE__ */ new Set();
    this.epoch = 0;
    this.state = "loading";
    this.defaultId = null;
  }
  get all() {
    return [...this.byId.values()];
  }
  get(id) {
    return this.byId.get(id);
  }
  groups() {
    return ["My servers", "Global servers"].map((label, index) => ({
      label,
      entries: this.all.filter((p) => p.global === Boolean(index)).sort((a, b) => a.name.localeCompare(b.name))
    })).filter((g) => g.entries.length);
  }
  label(profile) {
    const duplicates = this.all.filter((p) => p.name === profile.name);
    if (duplicates.length === 1) return profile.name;
    const same = duplicates.filter((p) => p.server === profile.server && p.port === profile.port);
    return `${profile.name} \xB7 ${profile.server}:${profile.port}${same.length > 1 ? ` \xB7 ${same.indexOf(profile) + 1}` : ""}`;
  }
  subscribe(listener) {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  }
  publish(list, failed = false) {
    const next = new Map(list.profiles.map((p) => [p.id, p]));
    const changed = new Set(
      [...this.byId.keys(), ...next.keys()].filter((id) => {
        const a = this.get(id), b = next.get(id);
        return !a || !b || a.revision !== b.revision || a.server !== b.server || a.port !== b.port || a.use_tls !== b.use_tls;
      })
    );
    this.byId = next;
    this.defaultId = list.default_profile;
    this.state = failed ? "failed" : "ready";
    for (const listener of this.listeners) listener(changed);
  }
  refresh() {
    if (this.pending) return this.pending;
    if (this.state === "failed") this.state = "loading";
    const token = ++this.epoch;
    this.pending = profileRequest("profiles").then((data) => {
      if (token === this.epoch) this.publish(data);
    }).catch(() => {
      if (token === this.epoch) this.publish({ profiles: [], default_profile: null }, true);
    }).finally(() => {
      if (token === this.epoch) this.pending = void 0;
    });
    return this.pending;
  }
  ready() {
    return this.state === "loading" ? this.refresh() : Promise.resolve();
  }
  commit(profiles2, defaultId = this.defaultId) {
    this.epoch++;
    this.pending = void 0;
    this.publish({ profiles: profiles2, default_profile: defaultId });
  }
  async save(values, id) {
    const saved = await profileRequest(id ? `profiles/${id}` : "profiles", id ? "PATCH" : "POST", values);
    this.commit([...this.all.filter((p) => p.id !== saved.id), saved]);
    return saved;
  }
  async remove(id) {
    await profileRequest(`profiles/${id}`, "DELETE");
    this.commit(
      this.all.filter((p) => p.id !== id),
      this.defaultId === id ? null : this.defaultId
    );
  }
  async setDefault(id) {
    const result = await profileRequest("default_profile", "PUT", {
      profile_id: id
    });
    this.commit(this.all, result.default_profile);
  }
  test(input) {
    return profileRequest("test_connection", "POST", input);
  }
};
var profiles = new ProfileService();

// web/src/models.ts
function getMenuItem(model, disabled = false) {
  return {
    value: model,
    content: model.version ? `${model.name} (${getVersionAbbrev(model.version)})` : model.name,
    toString() {
      return model.name;
    },
    disabled
  };
}
function restoreModelLabel(selection) {
  if (!selection || typeof selection !== "object" || !selection.value) return selection;
  return {
    ...selection,
    content: selection.content ?? getMenuItem(selection.value).content,
    toString() {
      return this.value.name ?? this.value.file;
    }
  };
}
function modelSelection(node, widget, fallback) {
  return widget.value === "Not connected" || widget.value === "Click to retry" ? node._lastSelectedModel?.[widget.name] ?? fallback : widget.value;
}
function restoreModelSelections(node) {
  const selections = node._lastSelectedModel ?? {};
  for (const widget of node.widgets ?? []) {
    const type = widget.options?.modelType;
    if (!type) continue;
    const saved = selections[widget.name];
    const value = modelSelection(node, widget, type === "textualInversions" ? "..." : "(None selected)");
    widget.value = restoreModelLabel(value);
    if (saved) selections[widget.name] = restoreModelLabel(saved);
  }
  node.saveSelectedModels?.();
}
function getNodesRecursive(graph, seen = /* @__PURE__ */ new Set()) {
  if (seen.has(graph)) return [];
  seen.add(graph);
  return (graph.nodes ?? []).flatMap((node) => [
    node,
    ...node.subgraph ? getNodesRecursive(node.subgraph, seen) : []
  ]);
}
function findServerNodes(node) {
  const root = node.graph?.rootGraph ?? getApp().graph;
  const nodes = root ? getNodesRecursive(root) : [];
  const visited = /* @__PURE__ */ new Set();
  const traversedLinks = /* @__PURE__ */ new Set();
  const servers = /* @__PURE__ */ new Set();
  function followLinks(graph, links = []) {
    for (const id of links) {
      const link = graph?.getLink(id);
      if (!link || traversedLinks.has(link)) continue;
      traversedLinks.add(link);
      if (graph.outputNode?.id === link.target_id) {
        for (const container of nodes) {
          if (container.subgraph === graph)
            followLinks(container.graph, container.outputs?.[link.target_slot]?.links ?? []);
        }
      } else {
        const target = graph.getNodeById(link.target_id);
        if (target?.subgraph) {
          const slot = target.subgraph.inputNode?.slots?.[link.target_slot];
          const innerLinks = slot?.getLinks?.() ?? [];
          followLinks(
            target.subgraph,
            innerLinks.map((inner) => inner.id)
          );
        } else if (target) visit(target);
      }
    }
  }
  function visit(current) {
    if (visited.has(current)) return;
    visited.add(current);
    if (current.isDtServerNode) {
      servers.add(current);
      return;
    }
    for (const output of current.outputs ?? []) followLinks(current.graph, output.links ?? []);
  }
  visit(node);
  return [...servers];
}
function settingsKey() {
  const setting = getApp().extensionManager.setting;
  return JSON.stringify([
    !!setting.get("drawthings.bridge_mode.enabled"),
    !!setting.get("drawthings.bridge_mode.community"),
    !!setting.get("drawthings.bridge_mode.uncurated")
  ]);
}
var ConnectionError = class extends Error {
  constructor() {
    super("Couldn't connect to server. Check server settings and retry");
  }
};
var nodeChecks = /* @__PURE__ */ new WeakMap();
function getLastCheck(sampler) {
  return nodeChecks.get(sampler) ?? 0;
}
function startCheck(sampler) {
  const value = getLastCheck(sampler) + 1;
  nodeChecks.set(sampler, value);
  return value;
}
var connectionStatus = /* @__PURE__ */ new WeakMap();
async function updateServerConnection(node) {
  const id = node.getProfileId?.() ?? "";
  const key = catalogKey(id);
  connectionStatus.delete(node);
  const request = startCheck(node);
  const graph = node.graph;
  const current = () => getLastCheck(node) === request && catalogKey(node.getProfileId?.() ?? "") === key && node.graph === graph && (!graph || graph.getNodeById(node.id) === node);
  const update = (connected) => {
    if (!current() || !node.isDtServerNode) return;
    const widgets = (node.widgets ?? []).filter((w) => w.options?.modelType === "models");
    if (!connected) {
      if (widgets.some((widget) => widget.value !== "Not connected")) node.saveSelectedModels?.();
      for (const widget of widgets) widget.value = "Not connected";
    } else {
      for (const widget of widgets) {
        if (widget.value === "Not connected")
          widget.value = restoreModelLabel(node._lastSelectedModel?.[widget.name] ?? "(None selected)");
      }
    }
    node.setDirtyCanvas?.(true, true);
  };
  try {
    if (!profiles.get(id)) throw new ConnectionError();
    const models = await getModels(id);
    update(true);
    return models;
  } catch (error) {
    if (current() && profiles.get(id)) {
      const code = error instanceof ProfileError ? error.code : "";
      connectionStatus.set(
        node,
        code === "authentication_failed" ? "Secret required" : code === "profile_unavailable" ? "Unavailable" : "Connection failed"
      );
      if (code === "profile_unavailable") void profiles.refresh();
    }
    update(false);
    if (error instanceof ProfileError && error.code === "authentication_failed") throw error;
    throw new ConnectionError();
  }
}
var ModelService = class {
  getCachedModels(node) {
    if (getApp().extensionManager.setting.get("drawthings.bridge_mode.enabled"))
      return bridgeCache ? [bridgeCatalog(bridgeCache)] : [];
    return this.getCachedLocalModels(node);
  }
  getCachedLocalModels(node) {
    return this.context(node).servers.flatMap((server) => {
      const id = server.getProfileId?.();
      const cached = id && profiles.get(id) && modelInfoStore.get(id);
      return cached ? [cached] : [];
    });
  }
  context(node) {
    const connected = findServerNodes(node);
    let servers = connected;
    if (!servers.length) {
      const root = node.graph?.rootGraph ?? getApp().graph;
      const candidates = root ? getNodesRecursive(root).filter((n) => n.isDtServerNode) : [];
      const unique = new Map(candidates.map((n) => [JSON.stringify(n.getProfileId?.()), n]));
      if (unique.size === 1) servers = [...unique.values()];
    }
    return { servers, versions: connected.map((n) => n.getModelVersion?.()).filter((v) => !!v) };
  }
  contextKey(node) {
    const { servers, versions } = this.context(node);
    return JSON.stringify([settingsKey(), servers.map((n) => catalogKey(n.getProfileId?.() ?? "")), versions]);
  }
  async getMenuItems(node, type, filterVersions = true) {
    const { servers } = this.context(node);
    const shouldFilterVersions = filterVersions && type !== "upscalers";
    const useBridgeCatalog = type !== "upscalers" && getApp().extensionManager.setting.get("drawthings.bridge_mode.enabled");
    if (!servers.length) throw new ConnectionError();
    const responses = await Promise.allSettled(servers.map(updateServerConnection));
    const available = responses.flatMap((result) => result.status === "fulfilled" ? [result.value] : []);
    if (!available.length) {
      for (const result of responses)
        if (result.status === "rejected" && result.reason instanceof ProfileError) throw result.reason;
      throw new ConnectionError();
    }
    const { versions } = this.context(node);
    let catalogs;
    if (useBridgeCatalog) catalogs = [await getBridgeModels()];
    else catalogs = available;
    const models = /* @__PURE__ */ new Map();
    for (const catalog of catalogs)
      for (const model of catalog?.[type] ?? []) if (!models.has(model.file)) models.set(model.file, model);
    const rank = (model) => !shouldFilterVersions || !versions.length ? 0 : model.version ? versions.includes(model.version) ? 0 : 2 : 1;
    return [...models.values()].map(
      (model) => getMenuItem(
        model,
        !!(shouldFilterVersions && model.version && versions.length && !versions.includes(model.version))
      )
    ).sort(
      (a, b) => rank(a.value) - rank(b.value) || a.value.name.localeCompare(b.value.name, void 0, { sensitivity: "base" })
    );
  }
  async selectByFile(node, widget, file) {
    if (!file) {
      setModelValue(node, widget, "(None selected)");
      return;
    }
    const context = this.contextKey(node);
    const type = widget.options?.modelType;
    const find = (catalogs) => catalogs.flatMap((catalog) => catalog[type] ?? []).find((model2) => model2.file === file);
    let model = find(this.getCachedLocalModels(node));
    if (!model) {
      const local = await Promise.allSettled(
        this.context(node).servers.map(async (server) => {
          return getModels(server.getProfileId?.() ?? "");
        })
      );
      model = find(local.flatMap((result) => result.status === "fulfilled" ? [result.value] : []));
    }
    if (!model) {
      try {
        model = find([allModelsCatalog(await getCombinedModels())]);
      } catch {
      }
    }
    if (context !== this.contextKey(node)) return;
    setModelValue(
      node,
      widget,
      model ? getMenuItem(model) : {
        value: { file },
        content: file
      }
    );
  }
};
var modelService = new ModelService();
function setModelValue(node, widget, selection) {
  const canvas = getApp().canvas;
  widget.setValue(restoreModelLabel(selection), { node, canvas, e: void 0 });
}
var DtModelTypeHandler = (comfyNode, inputName, inputData) => {
  const node = comfyNode;
  const LiteGraph = getLiteGraph();
  const type = inputData[1].model_type;
  const isPrompt = type === "textualInversions";
  const widget = node.addWidget(
    "combo",
    inputName,
    isPrompt ? "..." : "(None selected)",
    () => {
      node.saveSelectedModels?.();
      if (node.isDtServerNode && type === "models") node.updateDynamicWidgets?.();
    },
    { values: [isPrompt ? "..." : "(None selected)"], modelType: type }
  );
  const unrestricted = type === "upscalers" || type === "models" && !!node.isDtServerNode;
  const getItems = () => modelService.getMenuItems(node, type, !unrestricted);
  let request = 0;
  function startRequest() {
    const token = ++request;
    const graph = node.graph;
    const context = modelService.contextKey(node);
    return () => token === request && node.graph === graph && !!graph && graph.getNodeById(node.id) === node && modelService.contextKey(node) === context;
  }
  async function step(delta, options) {
    if (isPrompt) return;
    const current = startRequest();
    const value = widget.value;
    let items;
    try {
      items = ["(None selected)", ...await getItems()];
    } catch {
      return;
    }
    if (!current() || widget.value !== value) return;
    const index = items.findIndex(
      (item) => typeof item === "string" ? item === value : item.value.file === value?.value?.file
    );
    let next = index + delta;
    while (next >= 0 && next < items.length && items[next].disabled) next += delta;
    if (next < 0 || next >= items.length) return;
    options.canvas.last_mouseclick = 0;
    widget.setValue(restoreModelLabel(items[next]), options);
  }
  widget.incrementValue = (options) => step(1, options);
  widget.decrementValue = (options) => step(-1, options);
  widget.canIncrement = () => !isPrompt;
  widget.canDecrement = () => !isPrompt && widget.value !== "(None selected)";
  widget.onClick = async ({ e, node: clickedNode, canvas }) => {
    if (!isPrompt) {
      const x = e.canvasX - clickedNode.pos[0];
      const width = widget.width || clickedNode.size[0];
      if (x < 40) return widget.decrementValue({ e, node: clickedNode, canvas });
      if (x > width - 40) return widget.incrementValue({ e, node: clickedNode, canvas });
    }
    const current = startRequest();
    let menu;
    const open = (items2) => new LiteGraph.ContextMenu(items2, {
      scale: Math.max(1, canvas.ds.scale),
      event: e,
      className: "dark",
      callback: (item) => {
        if (item?.disabled || item === "Not connected" || !current()) return;
        widget.setValue(typeof item === "string" ? item : restoreModelLabel(item), {
          e,
          node: clickedNode,
          canvas
        });
      }
    });
    menu = open([{ content: "Loading models\u2026", disabled: true }]);
    let items;
    let disconnected = false;
    try {
      items = await getItems();
      if (isPrompt) {
        const prompt = String(node.widgets?.find((w) => w.name === "prompt")?.value ?? "");
        const tags = new Set([...prompt.matchAll(/<(.*?)>/gm)].map((m) => m[1]));
        items = items.map((item) => ({
          ...item,
          content: `${tags.has(item.value.keyword) ? "\u2713 " : ""}${item.value.name} (${item.value.version})`
        }));
      }
      if (!items.length) items.push({ content: "No models available", disabled: true });
    } catch (error) {
      if (error instanceof ConnectionError || error instanceof ProfileError) {
        disconnected = true;
        items = [
          { content: "Not connected", disabled: true },
          { content: error.message, disabled: true }
        ];
      } else {
        items = [
          {
            content: error instanceof Error ? error.message : "Couldn't retrieve models. Click to retry",
            disabled: true
          }
        ];
      }
    }
    if (!current() || !menu.root?.isConnected) {
      menu.close();
      return;
    }
    menu.close();
    open(disconnected ? items : [isPrompt ? "..." : "(None selected)", ...items]);
  };
  return { widget };
};
var modelInfoStore = /* @__PURE__ */ new Map();
var modelInfoLoads = /* @__PURE__ */ new Map();
function catalogKey(id) {
  return JSON.stringify([id, profiles.get(id)?.revision]);
}
profiles.subscribe((changed) => {
  for (const id of changed) {
    modelInfoLoads.delete(id);
    modelInfoStore.delete(id);
  }
});
function getModels(id) {
  if (!profiles.get(id)) return Promise.reject(new ConnectionError());
  const pending = modelInfoLoads.get(id);
  if (pending) return pending;
  const load = profileRequest("files_info", "POST", { profile_id: id }).then((models) => {
    if (modelInfoLoads.get(id) !== load) throw new ConnectionError();
    testHack(models);
    modelInfoStore.set(id, models);
    return models;
  }).catch((error) => {
    if (modelInfoLoads.get(id) === load) modelInfoStore.delete(id);
    throw error;
  }).finally(() => {
    if (modelInfoLoads.get(id) === load) modelInfoLoads.delete(id);
  });
  modelInfoLoads.set(id, load);
  return load;
}
var bridgeLoad;
var bridgeCache;
var combinedLoad;
var combinedCache;
async function getCombinedModels() {
  if (combinedCache) return combinedCache;
  if (!combinedLoad)
    combinedLoad = (async () => {
      const response = await getApi().fetchApi("/dt_grpc/combined_models");
      if (!response.ok) throw new Error("Couldn't retrieve model metadata");
      const combined = await response.json();
      combinedCache = combined;
      return combined;
    })();
  const load = combinedLoad;
  try {
    return await load;
  } finally {
    if (combinedLoad === load) combinedLoad = void 0;
  }
}
function allModelsCatalog(combined) {
  return {
    models: [...combined.officialModels, ...combined.communityModels, ...combined.uncuratedModels],
    controlNets: [...combined.officialCnets, ...combined.communityCnets],
    loras: [...combined.officialLoras, ...combined.communityLoras],
    textualInversions: [...combined.communityEmbeddings],
    upscalers: []
  };
}
async function getBridgeModels() {
  if (bridgeCache) return bridgeCatalog(bridgeCache);
  if (!bridgeLoad)
    bridgeLoad = (async () => {
      const api = getApi();
      const [filesResponse, combined2] = await Promise.all([
        api.fetchApi("/dt_grpc/bridge_models"),
        getCombinedModels()
      ]);
      if (!filesResponse.ok) throw new Error("Couldn't retrieve DT+ models. Click to retry");
      const files = await filesResponse.json();
      const filtered = Object.fromEntries(
        combinedModelsResponseKeys.map((key) => [
          key,
          Array.isArray(combined2[key]) ? combined2[key].filter((model) => files.includes(model.file)) : []
        ])
      );
      bridgeCache = filtered;
      return filtered;
    })();
  const load = bridgeLoad;
  let combined;
  try {
    combined = await load;
  } finally {
    if (bridgeLoad === load) bridgeLoad = void 0;
  }
  return bridgeCatalog(combined);
}
function bridgeCatalog(combined) {
  const setting = getApp().extensionManager.setting;
  const community = !!setting.get("drawthings.bridge_mode.community");
  const uncurated = !!setting.get("drawthings.bridge_mode.uncurated");
  return {
    models: [
      ...combined.officialModels,
      ...community ? combined.communityModels : [],
      ...uncurated ? combined.uncuratedModels : []
    ],
    controlNets: [...combined.officialCnets, ...community ? combined.communityCnets : []],
    loras: [...combined.officialLoras, ...community ? combined.communityLoras : []],
    textualInversions: community ? [...combined.communityEmbeddings] : [],
    upscalers: []
  };
}
function getVersionAbbrev(version) {
  return modelVersions_default.find((model) => model.version === version || model.aliases?.includes(version))?.tag ?? version;
}
function testHack(models) {
  try {
    if (new URL(document.location.href).searchParams.has("dtgrpctesthack")) {
      if (Array.isArray(models?.models)) {
        models.models.push({
          file: "fake_qwen.ckpt",
          version: "qwen_image",
          name: "Qwen Image Fake"
        });
        models.models.push({
          file: "fake_wan.ckpt",
          version: "wan_v2.1_14b",
          name: "Wan Fake"
        });
      }
    }
  } catch {
  }
}

// web/src/configProperties.ts
var samplers = [
  "DPM++ 2M Karras",
  "Euler A",
  "DDIM",
  "PLMS",
  "DPM++ SDE Karras",
  "UniPC",
  "LCM",
  "Euler A Substep",
  "DPM++ SDE Substep",
  "TCD",
  "Euler A Trailing",
  "DPM++ SDE Trailing",
  "DPM++ 2M AYS",
  "Euler A AYS",
  "DPM++ SDE AYS",
  "DPM++ 2M Trailing",
  "DDIM Trailing",
  "UniPC Trailing",
  "UniPC AYS",
  "TCD Trailing"
];
var seedModes = ["Legacy", "TorchCpuCompatible", "ScaleAlike", "NvidiaGpuCompatible"];
function calcShift(h, w) {
  const step1 = h * w / 256;
  const step2 = (1.15 - 0.5) / (4096 - 256);
  const step3 = (step1 - 256) * step2;
  const step4 = step3 + 0.5;
  const result = Math.exp(step4);
  return Math.round(result * 100) / 100;
}
var numFramesMaxMap = {
  "wan_v2.1_1.3b": 129,
  "wan_v2.1_14b": 129,
  hunyuan_video: 201,
  svd_i2v: 25,
  ltx2: 249,
  "ltx2.3": 249,
  ltx2_3: 249,
  minimax_h3: 362
};
var numFramesDefMap = {
  "wan_v2.1_1.3b": 81,
  "wan_v2.1_14b": 81,
  hunyuan_video: 129,
  svd_i2v: 14,
  ltx2: 121,
  "ltx2.3": 121,
  ltx2_3: 121,
  minimax_h3: 124
};
function frameValue(map, version, fallback) {
  const value = map[version ?? "Other"];
  return typeof value === "number" ? value : fallback;
}
var propertyData = [
  ["start_width", "width", "DrawThingsSampler", "width", "int", 512, 128, 8192, 64, "roundTo64"],
  ["start_height", "height", "DrawThingsSampler", "height", "int", 512, 128, 8192, 64, "roundTo64"],
  ["seed", "seed", "DrawThingsSampler", "seed", "int", -1, -1, 4294967295, 1],
  ["steps", "steps", "DrawThingsSampler", "steps", "int", 16, 1, 150, 1],
  ["guidance_scale", "cfg", "DrawThingsSampler", "guidanceScale", "float", 5, 0, 50, 0.1],
  ["strength", "strength", "DrawThingsSampler", "strength", "float", 1, 0, 1, 0.01],
  ["model", "model", "DrawThingsSampler", "model", "DT_MODEL", null],
  ["sampler", "sampler_name", "DrawThingsSampler", "sampler", "index", 0, samplers],
  ["batch_count", "batch_count", "DrawThingsSampler", "batchCount", "int", 1, 1, 1, 1],
  ["batch_size", "batch_size", "DrawThingsSampler", "batchSize", "int", 1, 1, 4, 1],
  ["hires_fix", "high_res_fix", "DrawThingsSampler", "hiresFix", "bool", false],
  [
    "hires_fix_start_width",
    "high_res_fix_start_width",
    "DrawThingsSampler",
    "hiresFixWidth",
    "int",
    512,
    128,
    2048,
    64,
    "roundTo64,ifTrue=hiresFix"
  ],
  [
    "hires_fix_start_height",
    "high_res_fix_start_height",
    "DrawThingsSampler",
    "hiresFixHeight",
    "int",
    512,
    128,
    2048,
    64,
    "roundTo64,ifTrue=hiresFix"
  ],
  [
    "hires_fix_strength",
    "high_res_fix_strength",
    "DrawThingsSampler",
    "hiresFixStrength",
    "float",
    0.7,
    0,
    1,
    0.01,
    "ifTrue=hiresFix"
  ],
  ["image_guidance_scale", "image_guidance_scale", "DrawThingsSampler", "imageGuidanceScale", "float", 5, 0, 50, 0.1],
  ["seed_mode", "seed_mode", "DrawThingsSampler", "seedMode", "index", 2, seedModes],
  ["clip_skip", "clip_skip", "DrawThingsSampler", "clipSkip", "int", 1, 1, 23, 1],
  ["controls", null, "DrawThingsControlNet", "controls"],
  ["loras", null, "DrawThingsLoRA", "loras"],
  ["mask_blur", "mask_blur", "DrawThingsSampler", "maskBlur", "float", 2.5, 0, 50, 0.1],
  ["face_restoration", null, null, "faceRestoration"],
  ["decode_with_attention", null, null],
  ["hires_fix_decode_with_attention", null, null],
  ["clip_weight", null, null],
  ["negative_prompt_for_image_prior", null, null],
  ["image_prior_steps", null, null],
  ["original_image_height", null, null, "originalImageHeight"],
  ["original_image_width", null, null, "originalImageWidth"],
  ["crop_top", null, null, "cropTop"],
  ["crop_left", null, null, "cropLeft"],
  ["target_image_height", null, null, "targetImageHeight"],
  ["target_image_width", null, null, "targetImageWidth"],
  ["aesthetic_score", null, null, "aestheticScore"],
  ["negative_aesthetic_score", null, null, "negativeAestheticScore"],
  ["zero_negative_prompt", null, null, "zeroNegativePrompt"],
  ["negative_original_image_height", null, null, "negativeOriginalImageHeight"],
  ["negative_original_image_width", null, null, "negativeOriginalImageWidth"],
  ["name", null, null, null],
  ["fps_id", "fps", "DrawThingsSampler", "fps", "int", 12, 1, 30, 1],
  ["motion_bucket_id", "motion_scale", "DrawThingsSampler", "motionScale", "int", 127, 0, 255, 1],
  ["cond_aug", "guiding_frame_noise", "DrawThingsSampler", "guidingFrameNoise", "float", 0.02, 0, 1, 0.01],
  ["start_frame_cfg", "start_frame_guidance", "DrawThingsSampler", "startFrameGuidance", "float", 1, 0, 25, 0.1],
  ["num_frames", "num_frames", "DrawThingsSampler", "numFrames", "int", numFramesDefMap, 1, numFramesMaxMap, 1],
  ["mask_blur_outset", "mask_blur_outset", "DrawThingsSampler", "maskBlurOutset", "int", 0, -1e3, 1e3, 1],
  ["sharpness", "sharpness", "DrawThingsSampler", "sharpness", "float", 0, 0, 30, 0.1],
  ["shift", "shift", "DrawThingsSampler", "shift", "float", 1, 0, 16, 0.01],
  ["stage_2_steps", null, null, "stage2Steps"],
  ["stage_2_cfg", null, null, "stage2Guidance"],
  ["stage_2_shift", null, null, "stage2Shift"],
  ["tiled_decoding", "tiled_decoding", "DrawThingsSampler", "tiledDecoding", "bool", false],
  [
    "decoding_tile_width",
    "decoding_tile_width",
    "DrawThingsSampler",
    "decodingTileWidth",
    "int",
    512,
    128,
    2048,
    64,
    "roundTo64,ifTrue=tiledDecoding"
  ],
  [
    "decoding_tile_height",
    "decoding_tile_height",
    "DrawThingsSampler",
    "decodingTileHeight",
    "int",
    512,
    128,
    2048,
    64,
    "roundTo64,ifTrue=tiledDecoding"
  ],
  [
    "decoding_tile_overlap",
    "decoding_tile_overlap",
    "DrawThingsSampler",
    "decodingTileOverlap",
    "int",
    512,
    64,
    1024,
    64,
    "roundTo64,ifTrue=tiledDecoding"
  ],
  [
    "stochastic_sampling_gamma",
    "stochastic_sampling_gamma",
    "DrawThingsSampler",
    "stochasticSamplingGamma",
    "float",
    0.3,
    0,
    1,
    0.01
  ],
  [
    "preserve_original_after_inpaint",
    "preserve_original",
    "DrawThingsSampler",
    "preserveOriginalAfterInpaint",
    "bool",
    true
  ],
  ["tiled_diffusion", "tiled_diffusion", "DrawThingsSampler", "tiledDiffusion", "bool", false],
  [
    "diffusion_tile_width",
    "diffusion_tile_width",
    "DrawThingsSampler",
    "diffusionTileWidth",
    "int",
    512,
    128,
    2048,
    64,
    "roundTo64,ifTrue=tiledDiffusion"
  ],
  [
    "diffusion_tile_height",
    "diffusion_tile_height",
    "DrawThingsSampler",
    "diffusionTileHeight",
    "int",
    512,
    128,
    2048,
    64,
    "roundTo64,ifTrue=tiledDiffusion"
  ],
  [
    "diffusion_tile_overlap",
    "diffusion_tile_overlap",
    "DrawThingsSampler",
    "diffusionTileOverlap",
    "int",
    512,
    64,
    1024,
    64,
    "roundTo64,ifTrue=tiledDiffusion"
  ],
  ["t5_text_encoder", null, null, "t5TextEncoder"],
  ["separate_clip_l", "separate_clip_l", "DrawThingsSampler", "separateClipL", "bool", false],
  ["clip_l_text", "clip_l_text", "DrawThingsSampler", "clipLText", "string", "", "ifTrue=separateClipL"],
  ["separate_open_clip_g", "separate_open_clip_g", "DrawThingsSampler", "separateOpenClipG", "bool", false],
  [
    "open_clip_g_text",
    "open_clip_g_text",
    "DrawThingsSampler",
    "openClipGText",
    "string",
    "",
    "ifTrue=separateOpenClipG"
  ],
  ["speed_up_with_guidance_embed", "speed_up", "DrawThingsSampler", "speedUpWithGuidanceEmbed", "bool", true],
  [
    "guidance_embed",
    "guidance_embed",
    "DrawThingsSampler",
    "guidanceEmbed",
    "float",
    4.5,
    0,
    50,
    0.1,
    "ifFalse=speedUpWithGuidanceEmbed"
  ],
  ["resolution_dependent_shift", "res_dpt_shift", "DrawThingsSampler", "resolutionDependentShift", "bool", true],
  [
    "tea_cache_start",
    "tea_cache_start",
    "DrawThingsSampler",
    "teaCacheStart",
    "int",
    5,
    1,
    150,
    1,
    "ifTrue=teaCache"
  ],
  ["tea_cache_end", "tea_cache_end", "DrawThingsSampler", "teaCacheEnd", "int", -1, -151, 150, 1, "ifTrue=teaCache"],
  [
    "tea_cache_threshold",
    "tea_cache_threshold",
    "DrawThingsSampler",
    "teaCacheThreshold",
    "float",
    0.06,
    0,
    1,
    0.01,
    "ifTrue=teaCache"
  ],
  ["tea_cache", "tea_cache", "DrawThingsSampler", "teaCache", "bool", false],
  ["separate_t5", null, null, "separateT5"],
  ["t5_text", null, null, null],
  [
    "tea_cache_max_skip_steps",
    "tea_cache_max_skip_steps",
    "DrawThingsSampler",
    "teaCacheMaxSkipSteps",
    "int",
    3,
    1,
    50,
    1,
    "ifTrue=teaCache"
  ],
  // causal_inference_enabled is implied by causal_inference>0
  ["causal_inference_enabled", null, null, null],
  [
    "causal_inference",
    "causal_inference",
    "DrawThingsSampler",
    "causalInference",
    "int",
    0,
    0,
    129,
    4,
    "ifPos=set(causalInference, true),causInfConvert"
  ],
  [
    "causal_inference_pad",
    "causal_inference_pad",
    "DrawThingsSampler",
    "causalInferencePad",
    "int",
    0,
    0,
    129,
    4,
    "causInfConvert"
  ],
  // in upscaler node
  ["upscaler", "upscaler_model", "DrawThingsUpscaler", "upscaler"],
  ["upscaler_scale_factor", "upscaler_scale_factor", "DrawThingsUpscaler", "upscalerScaleFactor", "int", 4, 2, 4, 2],
  // in refiner node
  ["refiner_model", "refiner_model", "DrawThingsRefiner", "refinerModel"],
  ["refiner_start", "refiner_start", "DrawThingsRefiner", "refinerStart", "int", 0.85, 0, 1, 0.01],
  ["cfg_zero_star", "cfg_zero_star", "DrawThingsSampler", "cfgZeroStar", "bool", false],
  [
    "cfg_zero_star_init_steps",
    "cfg_zero_star_init_steps",
    "DrawThingsSampler",
    "cfgZeroInitSteps",
    "int",
    0,
    0,
    "ref=steps",
    1,
    "ifTrue=cfgZeroStar"
  ],
  ["shift_for_audio", "shift_for_audio", "DrawThingsSampler", "shiftForAudio", "float", 3, 0.1, 12, 0.01],
  ["uses_sol_attention", "uses_sol_attention", "DrawThingsSampler", "usesSolAttention", "bool", false],
  [
    "sol_attention_start",
    "sol_attention_start",
    "DrawThingsSampler",
    "solAttentionStart",
    "int",
    2,
    0,
    "ref=steps",
    1,
    "ifTrue=solAttention"
  ],
  [
    "sol_attention_tau",
    "sol_attention_tau",
    "DrawThingsSampler",
    "solAttentionTau",
    "float",
    0.5,
    0,
    4,
    0.05,
    "ifTrue=solAttention"
  ]
];
function roundBy64(value) {
  return Math.round(value / 64) * 64;
}
var importers = {
  model: async (_k, v, w, n) => {
    await modelService.selectByFile(n, w, v);
  },
  refiner_model: async (_k, v, w, n) => {
    await modelService.selectByFile(n, w, v);
  },
  upscaler: async (_k, v, w, n) => {
    await modelService.selectByFile(n, w, v);
  },
  start_width: (_k, v, w) => {
    if (w) w.value = roundBy64(v);
  },
  start_height: (_k, v, w) => {
    if (w) w.value = roundBy64(v);
  },
  sampler: (_k, v, w) => {
    w.value = samplers[v];
  },
  seed: (_k, v, w) => {
    if (typeof v === "number") w.value = v;
  },
  hires_fix_start_width: (_k, v, w, _n, c) => {
    if (!c.hiresFix) return;
    if (w) w.value = roundBy64(v);
  },
  hires_fix_start_height: (_k, v, w, _n, c) => {
    if (!c.hiresFix) return;
    if (w) w.value = roundBy64(v);
  },
  hires_fix_strength: (_k, v, w, _n, c) => {
    if (!c.hiresFix) return;
    if (w) w.value = v;
  },
  seed_mode: (_k, v, w) => {
    if (w && seedModes[v]) w.value = seedModes[v];
  },
  decoding_tile_width: (_k, v, w, _n, c) => {
    if (!c.tiledDecoding) return;
    if (w) w.value = roundBy64(v);
  },
  decoding_tile_height: (_k, v, w, _n, c) => {
    if (!c.tiledDecoding) return;
    if (w) w.value = roundBy64(v);
  },
  decoding_tile_overlap: (_k, v, w, _n, c) => {
    if (!c.tiledDecoding) return;
    if (w) w.value = roundBy64(v);
  },
  diffusion_tile_width: (_k, v, w, _n, c) => {
    if (!c.tiledDiffusion) return;
    if (w) w.value = roundBy64(v);
  },
  diffusion_tile_height: (_k, v, w, _n, c) => {
    if (!c.tiledDiffusion) return;
    if (w) w.value = roundBy64(v);
  },
  diffusion_tile_overlap: (_k, v, w, _n, c) => {
    if (!c.tiledDiffusion) return;
    if (w) w.value = roundBy64(v);
  },
  guidance_embed: (_k, v, w, _n, _c) => {
    if (w) w.value = v;
  },
  resolution_dependent_shift: (_k, v, w, n, c) => {
    if (w) w.value = v;
    if (v) {
      const shiftWidget = n.widgets?.find((w2) => w2.name === "shift");
      const width = c.width || n.widgets?.find((w2) => w2.name === "width")?.value;
      const height = c.height || n.widgets?.find((w2) => w2.name === "height")?.value;
      if (shiftWidget && width && height) shiftWidget.value = calcShift(width, height);
    }
  },
  causal_inference: (_k, v, w, _n, _c) => {
    if (Number.isFinite(v) && v > 0) w.value = (v - 1) * 4 + 1;
    else w.value = 0;
  },
  causal_inference_pad: (_k, v, w, _n, _c) => {
    w.value = Number.isFinite(v) && v > 0 ? v * 4 : 0;
  },
  // since upscaler and refiner live in different nodes, it's easier to do
  // coercion in the import function
  upscaler_scale_factor: (_k, v, w) => {
    if (v === 2) w.value = 2;
    else w.value = 4;
  },
  refiner_start: (_k, v, w) => {
    if (typeof v === "number") w.value = Math.min(1, Math.max(0, v));
    else w.value = 0.85;
  }
};
function modelFile(selection) {
  const model = selection?.value;
  return model?.file ?? model?.name;
}
var exporters = {
  model: (w, node, c) => {
    c.model = modelFile(modelSelection(node, w));
  },
  refiner_model: (w, _n, c) => {
    c.refinerModel = modelFile(w.value);
  },
  upscaler: (w, _n, c) => {
    c.upscaler = modelFile(w.value);
  },
  sampler: (w, _n, c) => {
    if (typeof w.value === "string") c.sampler = samplers.indexOf(w.value);
  },
  seed(w, _n, c) {
    c.seed = this.coerce(w.value);
  },
  seed_mode: (w, _n, c) => {
    if (typeof w.value === "string" && seedModes.includes(w.value)) c.seedMode = seedModes.indexOf(w.value);
  },
  causal_inference: (w, _n, c) => {
    if (typeof w.value === "number") c.causalInference = w.value > 0 ? 1 + Math.floor((w.value - 1) / 4) : 0;
  },
  causal_inference_pad: (w, _n, c) => {
    if (typeof w.value === "number") c.causalInferencePad = Math.floor(Math.max(0, w.value) / 4);
  }
};
var DTProperty = class {
  constructor(fbs, python, node, json, type, defaultValue, ...rest) {
    this.customImport = void 0;
    this.customExport = void 0;
    this.fbs = fbs;
    this.python = python;
    this.node = node;
    this.json = json;
    this.type = type;
    this.defaultValue = defaultValue;
    if (type === "int" || type === "float") {
      this.min = rest[0];
      this.max = rest[1];
      this.step = rest[2];
      this.spec = rest[3];
    }
    if (type === "bool") {
      this.spec = rest[0];
    }
    if (type === "index") {
      this.values = rest[0];
      this.spec = rest[1];
    }
    if (type === "string") {
      this.spec = rest[0];
    }
  }
  async import(jsonKey, jsonValue, widget, node, config) {
    if (!widget || !node) return;
    if (this.customImport) await this.customImport(jsonKey, jsonValue, widget, node, config);
    else {
      widget.value = jsonValue ?? this.getDefault(node.getModelVersion?.());
    }
  }
  async export(widget, node, config) {
    if (this.customExport) await this.customExport(widget, node, config);
    else {
      if (this.json && widget && widget.value !== void 0) config[this.json] = widget.value;
    }
  }
  getDefault(version) {
    return this.python === "num_frames" ? frameValue(this.defaultValue, version, 14) : this.defaultValue;
  }
  coerce(value, version) {
    if (this.type === "int" || this.type === "float") {
      if (!Number.isFinite(value)) return this.getDefault(version) ?? 0;
      const max = this.max !== null && typeof this.max === "object" ? frameValue(this.max, version, 362) : this.max;
      if (typeof this.min === "number" && Number.isFinite(this.min) && value < this.min) return this.min;
      if (typeof max === "number" && Number.isFinite(max) && value > max) return max;
      return this.type === "int" ? Math.round(value) : value;
    }
    if (this.type === "bool") {
      if (typeof value !== "boolean") return this.defaultValue || false;
      return value;
    }
    if (this.type === "string") {
      if (typeof value !== "string") return this.defaultValue || "";
      return value;
    }
    if (this.type === "index") {
      if (typeof value === "number" && value >= 0 && this.values && value < this.values.length)
        return this.values[value];
      if (typeof value === "string" && this.values && this.values.includes(value)) return value;
      return this.values ? this.values[this.defaultValue] : void 0;
    }
    return value;
  }
  getRequiredNodes(_value, _config) {
    if (this.node) return [this.node];
    return [];
  }
};
var properties = propertyData.map(([fbs, ...rest]) => {
  const prop = new DTProperty(fbs, ...rest);
  prop.customImport = importers[fbs];
  prop.customExport = exporters[fbs];
  return prop;
});
function findPropertyJson(name) {
  return properties.find((p) => p.json === name);
}
function findPropertyPython(name) {
  return properties.find((p) => p.python === name);
}
function findPropertiesByNode(nodeType) {
  return properties.filter((p) => p.node === nodeType);
}
patchProp("loras", "getRequiredNodes", (value) => {
  if (Array.isArray(value) && value.length > 0) return Array(Math.ceil(value.length / 8)).fill("DrawThingsLoRA");
  else return [];
});
patchProp("controls", "getRequiredNodes", (value) => {
  if (Array.isArray(value)) return value.map((_) => "DrawThingsControlNet");
  else return [];
});
patchProp("upscaler", "getRequiredNodes", (value) => {
  if (value) return ["DrawThingsUpscaler"];
  return [];
});
patchProp("upscalerScaleFactor", "getRequiredNodes", () => []);
patchProp("refinerModel", "getRequiredNodes", (value) => {
  if (value) return ["DrawThingsRefiner"];
  return [];
});
patchProp("refinerStart", "getRequiredNodes", () => []);
function patchProp(jsonName, funcName, func) {
  const prop = findPropertyJson(jsonName);
  if (prop) prop[funcName] = func;
}

// web/src/configImport.ts
var clipboardUnavailableMessage = "Unable to access clipboard directly. This may be due to permissions or using an unsecured URL. Check the permissions for this page, try changing your url to use 'localhost' instead of an IP, or serve Comfy over HTTPS.";
async function getClipbordConfig() {
  const clipboard = navigator.clipboard;
  if (clipboard) {
    try {
      const config = await clipboard.readText();
      return config;
    } catch {
    }
  }
  return window.prompt(`${clipboardUnavailableMessage}

Or just paste your config here:`);
}
async function importConfig(sampler) {
  const clipboard = navigator.clipboard;
  const text = await getClipbordConfig();
  if (!text) return;
  try {
    const config = JSON.parse(text);
    const requiredNodes = [];
    for (const [k, v] of Object.entries(config)) {
      const prop = findPropertyJson(k);
      if (!prop) {
        continue;
      }
      if (prop.node !== sampler.type) {
        requiredNodes.push(...prop.getRequiredNodes(v, config));
        continue;
      }
      const widget = sampler.widgets?.find((w) => w.name === prop.python);
      if (!widget) {
        continue;
      }
      await prop.import(k, v, widget, sampler, config);
    }
    sampler.coerceWidgetValues();
    await sampler.updateDynamicWidgets?.();
    const availableNodes = sampler.getConfigInputNodes();
    const missingNodes = [];
    if (requiredNodes.includes("DrawThingsUpscaler")) {
      if (!availableNodes.DrawThingsUpscaler.length) missingNodes.push("DrawThingsUpscaler");
      else await applyConfig(availableNodes.DrawThingsUpscaler[0], config);
    }
    if (requiredNodes.includes("DrawThingsRefiner")) {
      if (!availableNodes.DrawThingsRefiner.length) missingNodes.push("DrawThingsRefiner");
      else await applyConfig(availableNodes.DrawThingsRefiner[0], config);
    }
    if (Array.isArray(config.controls)) {
      const cnetNeeded = requiredNodes.filter((n) => n === "DrawThingsControlNet").length;
      if (cnetNeeded > availableNodes.DrawThingsControlNet.length)
        missingNodes.push(`${cnetNeeded - availableNodes.DrawThingsControlNet.length} x DrawThingsControlNet`);
      let controlIndex = 0;
      for (const cnetNode of availableNodes.DrawThingsControlNet) {
        await applyCnetConfig(cnetNode, config.controls[controlIndex++]);
      }
    }
    if (Array.isArray(config.loras)) {
      const loraNeeded = requiredNodes.filter((n) => n === "DrawThingsLoRA").length;
      if (loraNeeded > availableNodes.DrawThingsLoRA.length)
        missingNodes.push(`${loraNeeded - availableNodes.DrawThingsLoRA.length} x DrawThingsLoRA`);
      await applyLoraConfig(
        availableNodes.DrawThingsLoRA,
        config.loras
      );
    }
    if (missingNodes.length) {
      getApp().extensionManager.toast.add({
        severity: "warn",
        summary: "Draw Things gRPC",
        detail: [
          "The Draw Things config has been partially loaded. To load the full config, add the following nodes:\n",
          ...missingNodes.map((n) => `\u2022 ${n}`)
        ].join("\n"),
        life: 8e3
      });
    }
  } catch (e) {
    const source = clipboard === void 0 ? "" : " from clipboard";
    alert(`Failed to parse Draw Things config${source}

${e}`);
    console.warn(e);
  }
}
async function applyConfig(node, config) {
  const nodeProps = findPropertiesByNode(node.type);
  for (const nodeProp of nodeProps) {
    const widget = node.widgets?.find((w) => w.name === nodeProp.python);
    if (!widget || !nodeProp.json) continue;
    await nodeProp.import(nodeProp.json, config[nodeProp.json], widget, node, config);
  }
}
async function applyCnetConfig(node, controlConfig) {
  if (!controlConfig) {
    const model = node.widgets?.find((w) => w.name === "control_name");
    if (model) setModelValue(node, model, "(None selected)");
    return;
  }
  const widgets = node.widgets?.reduce(
    (acc, w) => {
      acc[w.name] = w;
      return acc;
    },
    {}
  ) ?? {};
  if ("file" in controlConfig) {
    await modelService.selectByFile(node, widgets.control_name, controlConfig.file);
  }
  if ("globalAveragePooling" in controlConfig)
    widgets.global_average_pooling.value = !!controlConfig.globalAveragePooling;
  if ("weight" in controlConfig && typeof controlConfig.weight === "number")
    widgets.control_weight.value = Math.min(Math.max(controlConfig.weight, 0), 2.5);
  else widgets.control_weight.value = 1;
  if ("guidanceStart" in controlConfig && typeof controlConfig.guidanceStart === "number")
    widgets.control_start.value = Math.min(Math.max(controlConfig.guidanceStart, 0), 1);
  else widgets.control_start.value = 0;
  if ("guidanceEnd" in controlConfig && typeof controlConfig.guidanceEnd === "number")
    widgets.control_end.value = Math.min(Math.max(controlConfig.guidanceEnd, 0), 1);
  else widgets.control_end.value = 1;
  if ("downSamplingRate" in controlConfig && typeof controlConfig.downSamplingRate === "number")
    widgets.down_sampling_rate.value = controlConfig.downSamplingRate;
  else widgets.down_sampling_rate.value = 1;
  if ("inputOverride" in controlConfig && typeof controlConfig.inputOverride === "string") {
    const capitalized = controlConfig.inputOverride.charAt(0).toUpperCase() + controlConfig.inputOverride.slice(1);
    const options = widgets.control_input_type?.options;
    if (options?.values?.includes(capitalized)) widgets.control_input_type.value = capitalized;
    else widgets.control_input_type.value = "Unspecified";
  } else widgets.control_input_type.value = "Unspecified";
  if ("controlImportance" in controlConfig && typeof controlConfig.controlImportance === "string") {
    const capitalized = controlConfig.controlImportance.charAt(0).toUpperCase() + controlConfig.controlImportance.slice(1);
    const options = widgets.control_mode?.options;
    if (options?.values?.includes(capitalized)) widgets.control_mode.value = capitalized;
    else widgets.control_mode.value = "Balanced";
  } else widgets.control_mode.value = "Balanced";
  if ("targetBlocks" in controlConfig && Array.isArray(controlConfig.targetBlocks)) {
    if (controlConfig.targetBlocks.length === 0) widgets.target_blocks.value = "All";
    if (controlConfig.targetBlocks.length === 1) widgets.target_blocks.value = "Style";
    if (controlConfig.targetBlocks.length > 1) widgets.target_blocks.value = "Style and Layout";
  } else widgets.target_blocks.value = "All";
}
async function applyLoraConfig(nodes, loraConfig) {
  for (let iNode = 0; iNode < nodes.length; iNode++) {
    const node = nodes[iNode];
    if (node.type !== "DrawThingsLoRA") continue;
    node.loraCount = Math.max(1, Math.min(8, loraConfig.length - iNode * 8));
    for (let iSlot = 0; iSlot < 8; iSlot++) {
      const lc = loraConfig[iSlot + iNode * 8];
      const { file, weight, mode } = getLoraSlotWidgets(node, iSlot);
      if (!lc?.file) {
        setModelValue(node, file, "(None selected)");
        weight.value = 1;
        mode.value = "All";
        continue;
      }
      await modelService.selectByFile(node, file, lc.file);
      if ("weight" in lc && typeof lc.weight === "number")
        weight.value = Math.min(Math.max(lc.weight, -5), 5);
      else weight.value = 1;
      if ("mode" in lc && typeof lc.mode === "string") {
        const capitalized = lc.mode.charAt(0).toUpperCase() + lc.mode.slice(1);
        const options = mode?.options;
        if (options?.values?.includes(capitalized)) mode.value = capitalized;
        else mode.value = "All";
      } else mode.value = "All";
    }
  }
}
function getLoraSlotWidgets(node, loraIndex) {
  const widgets = node.widgets?.slice(loraIndex * 3 + 1, loraIndex * 3 + 4) ?? [];
  return {
    file: widgets[0],
    weight: widgets[1],
    mode: widgets[2]
  };
}

// web/src/configExport.ts
async function exportWidgets(node, config) {
  for (const prop of findPropertiesByNode(node.type)) {
    const widget = node.widgets?.find((w) => w.name === prop.python);
    if (widget) await prop.export(widget, node, config);
  }
}
function exportLoras(node) {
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
function targetBlocks(version, selection) {
  const layout = selection === "Style and Layout";
  if (!layout && selection !== "Style") return [];
  if (version === "v1") return layout ? ["down_blocks.2", "mid_block", "up_blocks.1"] : ["up_blocks.1"];
  if (version?.startsWith("sdxl"))
    return layout ? ["down_blocks.2.attentions.1", "up_blocks.0.attentions.1"] : ["up_blocks.0.attentions.1"];
  return [];
}
function exportControls(node) {
  const values = Object.fromEntries((node.widgets ?? []).map((w) => [w.name, w.value]));
  const file = modelFile(values.control_name);
  if (!file) return [];
  const model = values.control_name;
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
      targetBlocks: targetBlocks(model.value.version, values.target_blocks)
    }
  ];
}
async function exportConfig(sampler) {
  const config = {};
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
async function copyConfig(sampler) {
  const text = JSON.stringify(await exportConfig(sampler));
  if (navigator.clipboard) {
    try {
      await navigator.clipboard.writeText(text);
      return;
    } catch {
    }
  }
  window.prompt(`${clipboardUnavailableMessage}

Or just copy out of this box:`, text);
}

// web/src/widgets.ts
var basicWidgets = [
  "profile_id",
  // "model",
  "strength",
  "seed",
  "control_after_generate",
  "width",
  "height",
  "steps",
  "cfg",
  "sampler_name",
  "res_dpt_shift",
  "shift",
  "shift_for_audio",
  "batch_size",
  "num_frames"
];
var advancedWidgets = [
  "seed_mode",
  "speed_up",
  "guidance_embed",
  "fps",
  "motion_scale",
  "guiding_frame_noise",
  "start_frame_guidance",
  "causal_inference",
  "causal_inference_pad",
  // zero neg
  // sep clip
  "clip_skip",
  "sharpness",
  "mask_blur",
  "mask_blur_outset",
  "preserve_original",
  "separate_clip_l",
  "clip_l_text",
  "separate_open_clip_g",
  "open_clip_g_text",
  "high_res_fix",
  "high_res_fix_start_width",
  "high_res_fix_start_height",
  "high_res_fix_strength",
  "upscaler",
  "image_guidance_scale",
  "tiled_decoding",
  "decoding_tile_width",
  "decoding_tile_height",
  "decoding_tile_overlap",
  "tiled_diffusion",
  "diffusion_tile_width",
  "diffusion_tile_height",
  "diffusion_tile_overlap",
  "uses_sol_attention",
  "sol_attention_start",
  "sol_attention_tau",
  "tea_cache",
  "tea_cache_start",
  "tea_cache_end",
  "tea_cache_threshold",
  "tea_cache_max_skip_steps",
  "color_calibration"
];
var origProps = {};
function updateInput(input, node) {
  if (!input?.widget || !node?.getWidgetFromSlot) return;
  if (input._origPos === void 0) {
    input._origPos = input.pos;
    const widget = node.getWidgetFromSlot(input);
    Object.defineProperty(input, "pos", {
      get() {
        if (widget.hidden) {
          return this.collapsedPos;
        } else {
          return input._origPos;
        }
      },
      set(value) {
        input._origPos = value;
      }
    });
  }
}
function showWidget(node, widgetName, show = false, _suffix = "") {
  const widget = findWidgetByName(node, widgetName);
  if (!widget) return;
  if (!origProps[widget.name]) {
    origProps[widget.name] = {
      // origType: widget.type,
      origComputeSize: widget.computeSize,
      origComputedHeight: widget.computedHeight
    };
  }
  const isVisible = !widget.hidden;
  if (isVisible === show) return;
  widget.computeSize = show ? origProps[widget.name].origComputeSize : () => [0, -4];
  widget.computedHeight = show ? origProps[widget.name].origComputedHeight : 0;
  widget.hidden = !show;
  widget.linkedWidgets?.forEach((w) => {
    showWidget(node, w, show, `:${widget.name}`);
  });
  const minHeight = node.computeSize()[1];
  if (minHeight > node.size[1]) node.setSize([node.size[0], minHeight]);
  if (getApp().extensionManager.setting.get("drawthings.node.keep_shrunk") && minHeight < node.size[1])
    node.setSize([node.size[0], minHeight]);
  setTimeout(() => getApp().canvas.setDirty(true, true), 10);
}
function showWidgets(node, show, ...widgetNames) {
  widgetNames.forEach((w) => {
    showWidget(node, w, show);
  });
}
function updateSamplerWidgets(node) {
  const selectedModel = findWidgetByName(node, "model")?.value;
  const version = selectedModel?.value?.version ?? node?._lastSelectedModel?.model?.value?.version;
  const features = modelVersions_default.find((model) => model.version === version || model.aliases?.includes(version))?.features ?? [];
  const settings = findWidgetByName(node, "settings")?.value;
  const isBasic = settings === "Basic" || settings === "All";
  const isAdvanced = settings === "Advanced" || settings === "All";
  showWidgets(node, isBasic, ...basicWidgets);
  showWidgets(node, isAdvanced, ...advancedWidgets);
  if (isBasic) {
    const isTcd = findWidgetByName(node, "sampler_name")?.value?.toString().startsWith("TCD");
    showWidget(node, "stochastic_sampling_gamma", isTcd);
    const resDPTShiftAvailable = features.includes("resolutionDependentShift");
    showWidget(node, "res_dpt_shift", resDPTShiftAvailable);
    const shiftDisabled = resDPTShiftAvailable && findWidgetByName(node, "res_dpt_shift")?.value;
    const shiftWidget = findWidgetByName(node, "shift");
    if (shiftWidget) shiftWidget.disabled = shiftDisabled;
    const isVideo = features.includes("numFrames");
    showWidget(node, "num_frames", isVideo);
    const audioShift = features.includes("audioShift");
    showWidget(node, "shift_for_audio", audioShift);
  }
  const zeroCfgAvailable = isBasic && features.includes("cfgZero");
  const zeroCfgEnabled = zeroCfgAvailable && findWidgetByName(node, "cfg_zero_star")?.value;
  showWidget(node, "cfg_zero_star", zeroCfgAvailable);
  showWidget(node, "cfg_zero_star_init_steps", !!zeroCfgEnabled);
  if (isAdvanced) {
    const solAttentionAvailable = features.includes("solAttention");
    const solAttentionEnabled = solAttentionAvailable && findWidgetByName(node, "uses_sol_attention")?.value;
    showWidget(node, "uses_sol_attention", solAttentionAvailable);
    showWidgets(node, !!solAttentionEnabled, "sol_attention_start", "sol_attention_tau");
    const teaCacheAvailable = features.includes("teaCache");
    const teaCacheEnabled = teaCacheAvailable && findWidgetByName(node, "tea_cache")?.value;
    showWidget(node, "tea_cache", teaCacheAvailable);
    showWidgets(
      node,
      !!teaCacheEnabled,
      "tea_cache_start",
      "tea_cache_end",
      "tea_cache_threshold",
      "tea_cache_max_skip_steps"
    );
    const speedUpAvailable = features.includes("guidanceEmbed");
    showWidget(node, "speed_up", speedUpAvailable);
    const speedUpEnabled = findWidgetByName(node, "speed_up")?.value;
    showWidget(node, "guidance_embed", speedUpAvailable && !speedUpEnabled);
    const separateClipLAvailable = features.includes("separateClipL");
    showWidget(node, "separate_clip_l", separateClipLAvailable);
    const separateClipLEnabled = separateClipLAvailable && findWidgetByName(node, "separate_clip_l")?.value;
    showWidget(node, "clip_l_text", !!separateClipLEnabled);
    const separateOpenClipGAvailable = features.includes("separateOpenClipG");
    showWidget(node, "separate_open_clip_g", separateOpenClipGAvailable);
    const separateOpenClipGEnabled = separateOpenClipGAvailable && findWidgetByName(node, "separate_open_clip_g")?.value;
    showWidget(node, "open_clip_g_text", !!separateOpenClipGEnabled);
    const isSvd = features.includes("svdOptions");
    showWidgets(node, isSvd, "fps", "motion_scale", "guiding_frame_noise", "start_frame_guidance");
    const causalInferenceAvailable = features.includes("causalInference");
    showWidget(node, "causal_inference", causalInferenceAvailable);
    showWidget(node, "causal_inference_pad", causalInferenceAvailable);
    const hiResFixEnabled = findWidgetByName(node, "high_res_fix")?.value;
    showWidgets(
      node,
      !!hiResFixEnabled,
      "high_res_fix_start_width",
      "high_res_fix_start_height",
      "high_res_fix_strength"
    );
    const tiledDecodingEnabled = findWidgetByName(node, "tiled_decoding")?.value;
    showWidgets(
      node,
      !!tiledDecodingEnabled,
      "decoding_tile_width",
      "decoding_tile_height",
      "decoding_tile_overlap"
    );
    const tiledDiffusionEnabled = findWidgetByName(node, "tiled_diffusion")?.value;
    showWidgets(
      node,
      !!tiledDiffusionEnabled,
      "diffusion_tile_width",
      "diffusion_tile_height",
      "diffusion_tile_overlap"
    );
  }
}
var extension = {
  name: "widgets",
  settings: [
    {
      id: "drawthings.node.keep_shrunk",
      type: "boolean",
      name: "Keep node shrunk when widgets change",
      defaultValue: true,
      category: ["Draw Things", "Nodes", "Keep node shrunk"],
      onChange: (newVal, oldVal) => {
        if (oldVal === false && newVal === true) {
          getApp().graph.nodes.filter((n) => n.type === "DrawThingsSampler").forEach((n) => {
            setTimeout(() => n.updateDynamicWidgets(), 10);
          });
        }
      }
    }
  ],
  async beforeRegisterNodeDef(nodeType, _nodeData, _app) {
    if (nodeType.comfyClass === "DrawThingsSampler") {
      updateProto(nodeType, samplerWidgetsProto);
    }
  }
};
var widgets_default = extension;
var samplerWidgetsProto = {
  updateDynamicWidgets() {
    updateSamplerWidgets(this);
  },
  onNodeCreated() {
    this.updateDynamicWidgets();
  },
  onConfigure(_data) {
    this.updateDynamicWidgets();
  },
  onInputAdded(input) {
    if (input.widget) updateInput(input, this);
  },
  onWidgetChanged(name, _value, _old_Value, _widget) {
    this.updateDynamicWidgets();
    if (name === "res_dpt_shift") {
      const version = this.getModelVersion();
      const features = modelVersions_default.find((model) => model.version === version || model.aliases?.includes(version))?.features ?? [];
      const resDPTShiftAvailable = features.includes("resolutionDependentShift");
      const resDptShiftEnabled = resDPTShiftAvailable && findWidgetByName(this, "res_dpt_shift")?.value;
      if (resDptShiftEnabled) {
        const height = findWidgetByName(this, "height")?.value;
        const width = findWidgetByName(this, "width")?.value;
        const shiftWidget = findWidgetByName(this, "shift");
        if (shiftWidget && typeof height === "number" && typeof width === "number") {
          shiftWidget.value = calcShift(height, width);
        }
      }
    }
  }
};

// web/src/lora.ts
var DEFAULT_LORA = "(None selected)";
function DtButtonsTypeHandler(node, _inputName, _inputData, _app) {
  const { container, buttons } = createButtons([
    {
      label: "Show Mode",
      callback: () => {
        node.showMode = !node.showMode;
      },
      dataTestId: "dtgrpc-lora-show-mode"
    },
    {
      label: "Less",
      callback: () => {
        node.loraCount -= 1;
      },
      dataTestId: "dtgrpc-lora-less"
    },
    {
      label: "More",
      callback: () => {
        node.loraCount += 1;
      },
      dataTestId: "dtgrpc-lora-more"
    }
  ]);
  const options = {
    hideOnZoom: false,
    getValue: () => void 0,
    setValue: (_value) => {
    },
    getMinHeight: () => 36,
    getMaxHeight: () => 36,
    getHeight: () => 36,
    margin: 4
  };
  const widget = node.addDOMWidget("buttons", "DT_BUTTONS", container, options);
  widget._buttonElements = buttons;
  widget.value = null;
  return { widget };
}
var loraProto = {
  onNodeCreated(_graph) {
    this.loraCount = 1;
    this.showMode = false;
  },
  onConfigure(serialised) {
    if ("loraCount" in serialised) this.loraCount = serialised.loraCount;
    if ("showMode" in serialised) this.showMode = serialised.showMode;
    if (serialised.widget_values_keyed && this.widgets) {
      for (const [name, value] of Object.entries(serialised.widget_values_keyed)) {
        const widget = this.widgets.find((w) => w.name === name);
        if (widget) widget.value = value;
      }
    } else if (serialised.widgets_values && serialised.widgets_values.length === 2 && this.widgets) {
      this.widgets[0].value = null;
      const modelWidget = this.widgets.find((w) => w.name === "lora");
      if (modelWidget) modelWidget.value = serialised.widgets_values[0];
      const weightWidget = this.widgets.find((w) => w.name === "weight");
      if (weightWidget) weightWidget.value = serialised.widgets_values[1];
      const inputs = this.inputs.map((input, slot) => ({ slot, input })).filter(({ input }) => input.link !== null);
      const inputNodes = inputs.map(({ input, slot }) => ({ node: this.getInputNode(slot), input, slot }));
      for (const { node, input, slot } of inputNodes) {
        if (node && node.type === "DrawThingsLoRA" && input.link !== null) {
          this.disconnectInput(slot);
          this.graph?.removeLink(input.link);
          const connectNode = node.connect;
          connectNode.call(node, 0, this, 0);
        } else if (input.link !== null) {
          this.disconnectInput(slot);
          this.graph?.removeLink(input.link);
        }
      }
      const imageInput = this.inputs.findIndex((input) => input.name === "control_image");
      if (imageInput !== -1) this.removeInput(imageInput);
    }
    for (const widget of this.widgets ?? []) {
      if ("model_type" in widget && !widget.value) widget.value = DEFAULT_LORA;
    }
    delete this.widget_values_keyed;
    restoreModelSelections(this);
  },
  onSerialize(serialised) {
    serialised.loraCount = this._loraCount;
    serialised.showMode = this._showMode;
    serialised.nodePackVersion = nodePackVersion;
    if (this.widgets) {
      serialised.widget_values_keyed = plainWidgetValues(this);
    }
  },
  loraCount: {
    get() {
      return this._loraCount;
    },
    set(count) {
      if (this._loraCount === count) return;
      this._loraCount = Math.max(0, Math.min(count, 8));
      this.updateWidgets();
      const buttons = this.widgets?.[0]?._buttonElements;
      if (buttons) {
        buttons[1].disabled = this._loraCount <= 1;
        buttons[2].disabled = this._loraCount >= 8;
      }
    },
    enumerable: true
  },
  showMode: {
    get() {
      return this._showMode;
    },
    set(value) {
      if (this._showMode === value) return;
      this._showMode = value;
      this.updateWidgets();
      const buttons = this.widgets?.[0]?._buttonElements;
      if (buttons) {
        buttons[0].textContent = value ? "Hide Mode" : "Show Mode";
      }
    },
    enumerable: true
  },
  updateWidgets() {
    if (!this.widgets) return;
    for (let i = 0; i < 8; i++) {
      const modelIndex = i * 3 + 1;
      const weightIndex = i * 3 + 2;
      const modeIndex = i * 3 + 3;
      if (i < this.loraCount) {
        showWidget(this, this.widgets[modelIndex].name, true);
        showWidget(this, this.widgets[weightIndex].name, true);
        showWidget(this, this.widgets[modeIndex].name, this.showMode);
        if (!this.widgets[modelIndex].value) {
          this.widgets[modelIndex].value = DEFAULT_LORA;
        }
      } else {
        showWidget(this, this.widgets[modelIndex].name, false);
        showWidget(this, this.widgets[weightIndex].name, false);
        showWidget(this, this.widgets[modeIndex].name, false);
        this.widgets[modelIndex].value = DEFAULT_LORA;
      }
    }
  }
};
var extension2 = {
  name: "loraNode",
  beforeRegisterNodeDef(nodeType, _nodeData, _app) {
    if (nodeType.comfyClass === "DrawThingsLoRA") {
      updateProto(nodeType, loraProto);
    }
  }
};
var lora_default = extension2;
function createButtons(buttonsDefs) {
  const container = document.createElement("div");
  container.classList.add("dt-buttons-container");
  const buttons = [];
  for (const buttonDef of buttonsDefs) {
    const button = document.createElement("button");
    buttons.push(button);
    button.classList.add("dt-button");
    if (buttonDef.label) button.innerText = buttonDef.label;
    button.addEventListener("click", () => {
      buttonDef.callback();
    });
    if (buttonDef.style) {
      button.style.cssText = buttonDef.style;
    }
    if (buttonDef.classList) {
      button.classList.add(...buttonDef.classList);
    }
    if (buttonDef.dataTestId) {
      button.setAttribute("data-testid", buttonDef.dataTestId);
    }
    container.appendChild(button);
  }
  return { container, buttons };
}

// web/src/profileMigration.ts
var legacyServers = /* @__PURE__ */ new WeakMap();
var obsolete = /* @__PURE__ */ new Set(["server", "port", "use_tls", "shared_secret", "sharedSecret", "has_shared_secret"]);
var connectionSlot = (input) => obsolete.has(input.name) || input.name === "profile_id";
var maps = ["widgets_values_named", "widgets_values_keyed", "widget_values_named", "widget_values_keyed"];
var historical = `settings server port use_tls model strength seed control_after_generate seed_mode width height steps num_frames cfg cfg_zero_star cfg_zero_star_init_steps speed_up guidance_embed sampler_name stochastic_sampling_gamma res_dpt_shift shift batch_size fps motion_scale guiding_frame_noise start_frame_guidance causal_inference causal_inference_pad clip_skip sharpness mask_blur mask_blur_outset preserve_original high_res_fix high_res_fix_start_width high_res_fix_start_height high_res_fix_strength tiled_decoding decoding_tile_width decoding_tile_height decoding_tile_overlap tiled_diffusion diffusion_tile_width diffusion_tile_height diffusion_tile_overlap tea_cache tea_cache_start tea_cache_end tea_cache_threshold tea_cache_max_skip_steps separate_clip_l clip_l_text separate_open_clip_g open_clip_g_text`.split(
  " "
);
function clean(record) {
  if (!record || typeof record !== "object") return;
  for (const name of obsolete) delete record[name];
}
function prepareSampler(node, data) {
  const values = Array.isArray(data.widgets_values) ? data.widgets_values : [];
  const keyed = Object.assign(/* @__PURE__ */ Object.create(null), ...maps.map((k) => data[k]));
  const legacy = ["server", "port", "use_tls"].some((k) => k in keyed) || data.inputs?.some((slot) => obsolete.has(slot.name)) || typeof values[3] === "boolean" || values[1] && !profileId(values[1]) && typeof values[2] !== "object" && values.length >= 5;
  const widgets = (node.widgets ?? []).filter((w) => w.serialize !== false);
  legacyServers.delete(node);
  if (legacy) {
    if (Object.keys(keyed).every((name) => obsolete.has(name))) {
      const names = [51, 53, 55].includes(values.length) ? historical.filter((name) => {
        if (values.length < 55 && name.startsWith("cfg_zero_star")) return false;
        return values.length !== 51 || !["stochastic_sampling_gamma", "causal_inference_pad"].includes(name);
      }) : widgets.flatMap((w) => w.name === "profile_id" ? ["server", "port", "use_tls"] : [w.name]);
      for (const [i, name] of names.slice(0, values.length).entries()) {
        if (!(name in keyed)) keyed[name] = values[i];
      }
    }
    legacyServers.set(node, {
      server: typeof keyed.server === "string" ? keyed.server : "",
      port: typeof keyed.port === "number" || typeof keyed.port === "string" ? Number(keyed.port) : 0,
      use_tls: keyed.use_tls !== false && keyed.use_tls !== "false"
    });
    keyed.profile_id = "";
  } else keyed.profile_id = profileId(keyed.profile_id ?? values[1]);
  clean(keyed);
  clean(data.properties);
  clean(data._lastSelectedModel);
  clean(data);
  for (const key of maps) delete data[key];
  if (data.inputs) data.inputs = data.inputs.filter((input) => !connectionSlot(input));
  data.widgets_values = widgets.map(
    (w, i) => w.name in keyed ? keyed[w.name] : legacy ? w.value : values[i] ?? w.value
  );
  if (Object.keys(keyed).length > 1) {
    data.widget_values_keyed = keyed;
    data.widgets_values_named = { ...keyed };
  }
}
function removeServerLinks(graph) {
  for (const subgraph of graph.definitions?.subgraphs ?? []) removeServerLinks(subgraph);
  const removed = /* @__PURE__ */ new Set();
  const primitives = /* @__PURE__ */ new Set();
  const origin = (link) => String(Array.isArray(link) ? link[1] : link.origin_id);
  for (const node of graph.nodes ?? []) {
    if (node.type !== "DrawThingsSampler" || !node.inputs?.some(connectionSlot)) continue;
    for (const link of graph.links ?? []) {
      const array = Array.isArray(link);
      if (String(array ? link[3] : link.target_id) !== String(node.id)) continue;
      const index = array ? link[4] : link.target_slot;
      const input = node.inputs[index];
      if (!input) continue;
      if (connectionSlot(input)) {
        const source = graph.nodes.find((n) => String(n.id) === origin(link));
        if (source?.type === "PrimitiveNode") {
          primitives.add(source);
          const value = source.widgets_values?.[0];
          if (["server", "port", "use_tls"].includes(input.name) && value != null) {
            node.widget_values_keyed = { ...node.widget_values_keyed, [input.name]: value };
          }
        }
        removed.add(array ? link[0] : link.id);
        input.link = null;
      } else {
        const slot = index - node.inputs.slice(0, index).filter(connectionSlot).length;
        if (array) link[4] = slot;
        else link.target_slot = slot;
      }
    }
  }
  if (!removed.size) return;
  graph.links = graph.links.filter((link) => !removed.has(Array.isArray(link) ? link[0] : link.id));
  for (const source of primitives) {
    if (graph.links.some((link) => origin(link) === String(source.id))) continue;
    source.widgets_values = [];
    for (const key of maps) delete source[key];
  }
  for (const n of graph.nodes)
    for (const output of n.outputs ?? []) {
      if (output.links) output.links = output.links.filter((id) => !removed.has(id));
    }
}
function scrubSampler(data) {
  clean(data.properties);
  clean(data._lastSelectedModel);
  clean(data);
  for (const key of maps) clean(data[key]);
  if (data.widgets_values) data.widgets_values[1] = profileId(data.widgets_values[1]);
  for (const key of maps) if (data[key]) data[key].profile_id = profileId(data[key].profile_id);
}

// web/src/profileDialog.ts
var defaults = { server: "localhost", port: 7859, use_tls: true };
var errorText = (err) => err instanceof ProfileError ? err.message : "Request failed. Please try again.";
function manageServers(options = {}) {
  if (document.querySelector("dialog.dt-servers")) return;
  const opener = document.activeElement;
  const dialog = document.createElement("dialog");
  dialog.className = "dt-servers";
  dialog.setAttribute("aria-labelledby", "dt-server-heading");
  dialog.innerHTML = `
        <header><h2 id="dt-server-heading">Manage servers</h2><button type="button" aria-label="Close">\xD7</button></header>
        <div class="dt-panes">
            <nav aria-label="Servers"><button type="button" class="dt-add">+ Add server</button><div class="dt-list"></div></nav>
            <section><p role="status">Loading servers</p></section>
        </div>`;
  const pane = dialog.querySelector("section");
  const list = dialog.querySelector(".dt-list");
  const add = dialog.querySelector(".dt-add");
  let dirty = false;
  let busy = false;
  let edit = 0;
  let selected;
  const canDiscard = () => !busy && (!dirty || window.confirm("Discard unsaved server changes?"));
  const clear = () => {
    dirty = false;
    edit++;
  };
  const close = () => {
    if (!canDiscard()) return;
    clear();
    unsubscribe();
    dialog.close();
    dialog.remove();
    if (opener instanceof HTMLElement && opener.isConnected && opener !== document.body) opener.focus();
    else document.getElementById("graph-canvas")?.focus();
  };
  dialog.querySelector("header button").addEventListener("click", close);
  const onBackdrop = (event) => {
    if (event.target !== dialog) return false;
    const { left, right, top, bottom } = dialog.getBoundingClientRect();
    return event.clientX < left || event.clientX >= right || event.clientY < top || event.clientY >= bottom;
  };
  let startedOutside = false;
  dialog.onpointerdown = (event) => {
    startedOutside = onBackdrop(event);
  };
  dialog.onclick = (event) => {
    if (startedOutside && onBackdrop(event)) close();
  };
  dialog.oncancel = (e) => {
    e.preventDefault();
    close();
  };
  dialog.addEventListener("keydown", (e) => e.stopPropagation());
  function renderList() {
    list.replaceChildren();
    for (const { label, entries } of profiles.groups()) {
      const heading = document.createElement("h3");
      heading.textContent = label;
      list.append(heading);
      for (const item of entries) {
        const button = document.createElement("button");
        button.type = "button";
        const name = document.createElement("span");
        name.textContent = profiles.label(item);
        button.title = name.textContent;
        button.append(name);
        if (item.id === profiles.defaultId) {
          const star = document.createElement("span");
          star.textContent = "\u2605";
          star.setAttribute("aria-label", "Default server");
          button.append(star);
        }
        button.setAttribute("aria-current", String(selected?.id === item.id));
        button.onclick = () => {
          if (selected?.id !== item.id && canDiscard()) show(item);
        };
        list.append(button);
      }
    }
    if (profiles.state === "failed") {
      const retry = document.createElement("button");
      retry.textContent = "Couldn\u2019t load servers \xB7 Retry";
      retry.onclick = () => void (pane.querySelector("form") ? profiles.refresh() : initialize());
      list.append(retry);
    }
  }
  function empty() {
    clear();
    selected = void 0;
    renderList();
    pane.innerHTML = '<div class="dt-empty"><h3>No server selected</h3><p>Choose a server or add one to connect to Draw Things.</p><button type="button">Add server</button></div>';
    pane.querySelector("button").onclick = () => show();
  }
  function show(profile, seed, copyName) {
    clear();
    selected = profile;
    renderList();
    const readOnly = profile && !profile.owned;
    const legacy = seed && seed === options.legacy;
    const endpoint = profile ?? seed ?? defaults;
    pane.innerHTML = `<form autocomplete="off">
            <h3>${readOnly ? "Global server" : profile ? "Server settings" : "Add server"}</h3>
            ${readOnly ? "<p>Read only. Only the owner can edit this server. Duplicate it to make a private copy.</p>" : ""}
            ${legacy ? "<p class='dt-warning'>Review this address from the imported workflow before testing or saving. Saving the workflow without a selection discards these legacy settings.</p>" : ""}
            <fieldset>
                <label>Name<input name="name" required maxlength="128" placeholder="Mac Studio" autocomplete="off"></label>
                <div class="dt-host">
                    <label>Address<input name="server" required maxlength="255" placeholder="localhost" autocomplete="off" spellcheck="false"></label>
                    <label>Port<input name="port" type="number" min="1" max="65535" required></label>
                </div>
                <label class="dt-check"><input name="tls" type="checkbox">Use TLS</label>
                <label>Visibility<select name="visibility"><option>Private</option><option>Global</option></select></label>
            </fieldset>
            <p class="dt-warning" hidden>Everyone using this ComfyUI installation can connect to this server.</p>
            <label class="dt-check"><input name="preferred" type="checkbox">Default server for my new samplers</label>
            <div class="dt-test"><button type="button" data-action="test">Test connection</button><span role="status"></span></div>
            <footer>
                <button type="button" data-action="delete" ${profile && !readOnly ? "" : "hidden"}>Delete</button>
                <button type="button" data-action="copy" ${readOnly ? "" : "hidden"}>Duplicate</button>
                <button type="button" data-action="cancel">Cancel</button>
                <button class="dt-primary" type="submit">${readOnly ? "Save default" : "Save"}</button>
            </footer>
        </form>`;
    const form = pane.querySelector("form");
    const field = (name) => form.elements.namedItem(name);
    const button = (action) => form.querySelector(`[data-action="${action}"]`);
    const status = form.querySelector('[role="status"]');
    const warning = form.querySelector("p.dt-warning[hidden]");
    field("name").value = profile?.name ?? copyName ?? "";
    field("server").value = endpoint.server;
    field("port").value = String(endpoint.port);
    field("tls").checked = endpoint.use_tls;
    field("visibility").value = profile?.global ? "Global" : "Private";
    field("preferred").checked = !!profile && profile.id === profiles.defaultId;
    form.querySelector("fieldset").disabled = !!readOnly;
    if (readOnly) {
      form.querySelector("fieldset").hidden = true;
      const details = document.createElement("dl");
      for (const [key, value] of Object.entries({
        Name: profile.name,
        Address: profile.server,
        Port: String(profile.port),
        "Use TLS": profile.use_tls ? "Yes" : "No"
      })) {
        const term = document.createElement("dt");
        term.textContent = key;
        const description = document.createElement("dd");
        description.textContent = value;
        details.append(term, description);
      }
      form.querySelector("fieldset").before(details);
    }
    const config = () => ({
      server: field("server").value.trim(),
      port: Number(field("port").value),
      use_tls: field("tls").checked
    });
    function validate() {
      const dest = config();
      field("name").setCustomValidity(field("name").value.trim() ? "" : "Enter a name.");
      field("server").setCustomValidity(
        !dest.server || /[\s/?#@\\]/.test(dest.server) || dest.server.includes(":") && !dest.server.match(/:.*:/) ? "Enter a hostname or IP address without a scheme or port." : ""
      );
      warning.hidden = !!readOnly || field("visibility").value !== "Global";
    }
    function feedback(message, failed = false) {
      status.textContent = message;
      status.classList.toggle("dt-error", failed);
    }
    validate();
    form.oninput = () => {
      dirty = true;
      edit++;
      feedback("");
      button("test").disabled = false;
      validate();
    };
    button("test").onclick = async () => {
      validate();
      if (!readOnly && !["server", "port"].every((key) => field(key).reportValidity())) return;
      const snapshot = ++edit;
      button("test").disabled = true;
      feedback("Testing");
      try {
        await profiles.test(profile ? { profile_id: profile.id, ...!readOnly && config() } : config());
        if (snapshot === edit) feedback("Connection successful");
      } catch (error) {
        if (snapshot === edit) feedback(errorText(error), true);
      } finally {
        if (snapshot === edit) button("test").disabled = false;
      }
    };
    button("copy").onclick = () => {
      if (canDiscard()) show(void 0, config(), `${profile?.name} copy`);
    };
    button("cancel").onclick = close;
    async function submit(deleting = false) {
      if (busy) return;
      busy = true;
      edit++;
      form.inert = true;
      feedback(deleting ? "Deleting" : "Saving");
      const preferred = field("preferred").checked;
      let result = profile;
      try {
        if (deleting && profile) {
          await profiles.remove(profile.id);
          busy = false;
          empty();
          return;
        }
        if (!readOnly) {
          result = await profiles.save(
            {
              ...config(),
              name: field("name").value.trim(),
              global: field("visibility").value === "Global"
            },
            profile?.id
          );
          if (!profile) options.select?.(result.id);
        }
        if (result && result.id === profiles.defaultId !== preferred)
          await profiles.setDefault(preferred ? result.id : null);
        busy = false;
        dirty = false;
        close();
      } catch (error) {
        if (result && result !== profile) {
          show(result);
          pane.querySelector('[role="status"]').textContent = "Server saved. Could not update the default. Please retry.";
        } else feedback(errorText(error), true);
      } finally {
        busy = false;
        form.inert = false;
        button("test").disabled = false;
      }
    }
    button("delete").onclick = () => {
      if (window.confirm("Delete this server? Workflows using it will need another server selected."))
        void submit(true);
    };
    form.onsubmit = (e) => {
      e.preventDefault();
      void submit();
    };
    pane.scrollTop = 0;
    if (!readOnly) field("name").focus({ preventScroll: true });
    else button("test").focus({ preventScroll: true });
  }
  add.onclick = () => {
    if (canDiscard()) show();
  };
  const unsubscribe = profiles.subscribe(() => {
    renderList();
    if (busy || dirty || !selected) return;
    const current = profiles.get(selected.id);
    if (!current) empty();
    else if (JSON.stringify(current) !== JSON.stringify(selected)) show(current);
    else pane.querySelector('[name="preferred"]').checked = current.id === profiles.defaultId;
  });
  (options.host ?? document.body).append(dialog);
  dialog.showModal();
  void initialize();
  async function initialize() {
    const start = edit;
    await profiles.refresh();
    if (!dialog.open || start !== edit) return;
    if (options.legacy) show(void 0, options.legacy);
    else if (profiles.state === "ready" && !profiles.all.length) show();
    else empty();
  }
}

// web/src/profileWidget.ts
function serverLabel(node, value) {
  if (profiles.state === "failed") return "Load failed";
  const id = profileId(value);
  if (!id) return "None";
  const profile = profiles.get(id);
  if (!profile) return profiles.state === "loading" ? "None" : "Unavailable";
  return connectionStatus.get(node) ?? profile.name;
}
function serverSettingsControl() {
  const host = document.createElement("div");
  const button = document.createElement("button");
  button.type = "button";
  button.className = "h-8 border-none rounded-lg focus-visible:ring-1 focus-visible:ring-ring bg-secondary px-3 text-xs font-medium text-foreground hover:bg-accent cursor-pointer";
  button.textContent = "Manage servers";
  button.onclick = () => manageServers({ host });
  host.append(button);
  return host;
}
function profileSelector(node, widget, context) {
  return (id) => {
    legacyServers.delete(node);
    if (!id && widget.value === "" && profiles.state === "loading") {
      node.onWidgetChanged?.(widget.name, id, widget.value, widget);
    } else {
      widget.setValue(id, { node, ...context });
    }
    node.setDirtyCanvas(true, true);
  };
}
function manageSamplerServers(node, select) {
  if (!select) {
    const widget = findWidgetByName(node, "profile_id");
    select = profileSelector(node, widget, { canvas: getApp().canvas, e: void 0 });
  }
  manageServers({ legacy: legacyServers.get(node), select });
}
var profileWidget = (comfyNode, name) => {
  const node = comfyNode;
  const label = (value) => serverLabel(node, value);
  const widget = node.addWidget(
    "combo",
    name,
    "",
    () => {
      if (profileId(widget.value)) legacyServers.delete(node);
      else if (widget.value !== "") widget.value = "";
    },
    { socketless: true, values: [], getOptionLabel: label }
  );
  widget.label = "server";
  Object.assign(widget, { serializeValue: () => profileId(widget.value) });
  Object.defineProperty(widget, "_displayValue", { configurable: true, get: () => label(widget.value) });
  widget.canIncrement = widget.canDecrement = () => false;
  widget.incrementValue = widget.decrementValue = () => {
  };
  widget.onClick = ({ e, canvas }) => {
    const select = profileSelector(node, widget, { canvas, e });
    const open = () => {
      const option = (id, name2) => ({
        // LiteGraph treats content as potential HTML and title as plain text.
        title: (id === widget.value ? "\u2713 " : "") + name2,
        callback: () => select(id)
      });
      const entries = [option("", "None")];
      for (const group of profiles.groups()) {
        for (const profile of group.entries) entries.push(option(profile.id, profiles.label(profile)));
      }
      entries.push(null);
      entries.push({
        content: "Manage servers",
        callback: () => manageSamplerServers(node, select)
      });
      const LiteGraph = getLiteGraph();
      return new LiteGraph.ContextMenu(entries, {
        event: e,
        scale: Math.max(1, canvas.ds.scale),
        className: "dark dt-server-menu"
      });
    };
    const before = profiles.all;
    const state = profiles.state;
    const menu = open();
    void profiles.refresh().then(() => {
      if (!menu.root?.isConnected || state === profiles.state && JSON.stringify(before) === JSON.stringify(profiles.all))
        return;
      menu.close();
      open();
    });
  };
  return { widget };
};
var dataPath = "./draw-things-comfyui/data.json";
async function checkVersion() {
  const announced = await getAnnounced();
  const latestAnnouncement = announcements[announcements.length - 1];
  if (!announced.includes(latestAnnouncement.version)) {
    await saveAnnounced(latestAnnouncement.version);
    app.extensionManager.toast.add({
      summary: latestAnnouncement.title,
      detail: latestAnnouncement.detail,
      severity: "success",
      life: 0
    });
  }
}
async function getAnnounced() {
  const data = await getUserData();
  return data?.announced ?? [];
}
async function saveAnnounced(version) {
  const data = await getUserData();
  if (!data?.announced || !Array.isArray(data?.announced)) data.announced = [];
  data.announced.push(version);
  await app.api.storeUserData(dataPath, data);
}
async function getUserData() {
  try {
    const response = await app.api.getUserData(dataPath);
    if (response.status === 200) {
      const data2 = await response.json();
      return data2;
    }
  } catch (error) {
    console.error(`Error getting user data: ${error}`);
  }
  const data = {
    announced: []
  };
  return data;
}
var announcements = [
  {
    version: "1.6.0",
    title: "DrawThings-gRPC 1.6.0",
    detail: [
      `The Draw Things Sampler has a new input and corresponding node: Hints!`,
      `Hints are Draw Thing's control images, used by ControlNets, Flux Kontext,`,
      `Hi-Dream E1 and a handful of LoRAs. Use this node to add references images,`,
      `like the "Moodboard" in the Draw Things App.`,
      `

For ControlNets, images can be added with either the ControlNet node,`,
      `or with the Hints node.  For LoRAs (like Flux Depth), use the Hints node with the`,
      `appropriate hint type. For Flux Kontext or Hi-Dream E1, use the Hints node with`,
      `"Shuffle (Moodboard)" as the hint type.`,
      `

Note: Currently pose or scribble images are not working correctly, but depth or`,
      `moodboard images should work as expected.`
    ].join(" ")
  },
  {
    version: "1.7.0",
    title: "DrawThings-gRPC 1.7.0",
    detail: [
      `\u2022 Response compression is now supported! It's no longer necessary to disable this option in Draw Things or the gRPC CLI.`,
      `\u2022 Added hi res fix support for hint images`,
      `\u2022 Add support for pose hint images`,
      `\u2022 Fix: Model widgets should no longer show[object Object] when loading a workflow while disconnected`,
      `\u2022 Fix: The Draw Things Sampler Node now shows the correct error when running a workflow while not connected.`,
      `\u2022 Fix: Hint images are provided in both sizes when HiResFix is enabled`,
      `\u2022 Fix: When loading a workflow while disconnected, the widgets for the last selected model version will be shown.`,
      `\u2022 Fix: Update notes messages should only appear once`
    ].join("\n")
  },
  {
    version: "1.8.0",
    title: "DrawThings-gRPC 1.8.0",
    detail: `- Bridge Mode support: For DT+ subscribers interested in using Bridge Mode, you can now list all official, community, and uncurated models available in Cloud Compute. Right click the sampler node, or go to the Draw Things tab in Settings, to enable. Make sure to enable Bridge Mode in the API settings of your Draw Things app (only available for DT+ subscribers). (User uploaded loras are currently unsupported.)
- Note: We have no way of knowing if bridge mode is enabled from ComfyUI. Enabling bridge mode in Comfy simply changes the list of models that are shown - it's up to your DT app or CLI how to handle the request.
- Draw Things config import has been improved. Configs that use additional nodes (LoRA, ControlNet, Upscaler, or Refiner) will apply their values to existing, connected nodes. If the node isn't available, a message will be displayed listing the missing nodes.`
  },
  {
    version: "1.9.0",
    title: "Draw Things for ComfyUI 1.9.0",
    detail: [
      "Thank you for installing the Official Draw Things extension for ComfyUI! If you are switching form the original DrawThings-gRPC extension, please make sure the old version is uninstalled.",
      "\n",
      "\u2022 There is now a separate option to enable/disable previews. You can find this in the ComfyUI settings or by right clicking the sampler node.",
      "\u2022 The list of models for bridge mode will now be updated when the extension is loaded. If the models list is empty, wait a few seconds and check again.",
      "\n",
      "Note: Nodes 2.0 is not yet supported at this time."
    ].join("\n")
  },
  {
    version: "1.13.0",
    title: "Draw Things for ComfyUI 1.13.0",
    detail: "Had to make a variety of fixes and changes to get the node working again with the latest version of Comfy. Model widgets now load the model list on demand. Added missing model versions. Next update will include the new/missing config properties as well as fixes to preview for newer models."
  },
  {
    version: "1.14.0",
    title: "Draw Things for ComfyUI 1.14.0",
    detail: [
      "\u2022 Added MOSS and FLUX.3 klein to the models lists\n",
      "\u2022 Added widgets for MiniMax props: shift_for_audio, uses_sol_attention, sol_attention_start and sol_attention_tau\n",
      "\u2022 Updated workflow loading so missing values are replaced with defaults"
    ].join("\n")
  },
  announcement("2.0.0-nightly.1", {
    changes: [
      "Replaced address, port, and tls widgets with a single server widget",
      'New UI to create and manage server profiles. You can reach this through the Draw Things section in the ComfyUI settings, by selecting "Manage servers" in the server widget, or from the button in the node toolbar when selecting a sampler node',
      "Workflows will save a server profile id instead of the server address/port",
      "Updated frame limits for MiniMax and fixed num_frames import",
      "Fixed conflicting range for mask_blur, mask_blur_outset, start_frame_guidance and tea_cache_start",
      "Config export now includes loras, controlnets, refiner, and upscaler config",
      "Fixed config import/export handling of seed mode and causal inference",
      "Fixed various config construction issues"
    ],
    post: "Please note: Workflows from a previous version will need to have a server profile selected before the will work!"
  })
];
function announcement(version, opts) {
  const changeList = opts.changes?.map((c) => `\u2022 ${c}`).join("\n");
  const message = [opts.message, changeList, opts.post].filter(Boolean).join("\n");
  return {
    version,
    title: opts?.title ?? `Draw Things for ComfyUI ${version}`,
    detail: message
  };
}

// web/src/ComfyUI-DrawThings-gRPC.ts
var nodePackVersion = "2.0.0";
var extension3 = {
  name: "core",
  getCustomWidgets() {
    return {
      DT_PROFILE: profileWidget,
      DT_MODEL: DtModelTypeHandler,
      DT_BUTTONS: DtButtonsTypeHandler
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
      const input = _nodeData.input?.required?.profile_id;
      if (input) Object.assign(input[1], { widgetType: "DT_PROFILE", display_name: "server" });
      const proto = nodeType.prototype;
      const configure = proto.configure;
      proto.configure = function(data) {
        prepareSampler(this, data);
        return configure.call(this, data);
      };
      updateProto(nodeType, samplerProto);
    }
  },
  async setup(app3) {
    await syncSettings();
    setCallback(app3.api, "interrupt", async (_e) => {
      if (app3.rootGraph?.nodes.some((n) => n.type === "DrawThingsSampler")) {
        await app3.api.fetchApi(`/dt_grpc/interrupt`, {
          method: "POST"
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
      type: serverSettingsControl
    },
    {
      id: "drawthings.node.show_preview",
      type: "boolean",
      name: "Show preview image while generating",
      defaultValue: true,
      category: ["Draw Things", "Nodes", "Preview"],
      onChange: async (value) => {
        await syncSettings({ show_preview: value });
      }
    },
    {
      id: "drawthings.node.blank_on_error",
      type: "boolean",
      name: "Return a blank image if the request fails",
      defaultValue: false,
      category: ["Draw Things", "Nodes", "Z Error handling"],
      tooltip: "This is a workaround to allow batch execution to continue even if a request fails.\nNot recommended for most uses cases, since errors will be replaced with blank images. Failed requests will be retried on the next run.",
      onChange: async (value) => {
        await syncSettings({ blank_on_error: value });
      }
    }
  ]
};
var ComfyUI_DrawThings_gRPC_default = extension3;
var samplerProto = {
  async onNodeCreated() {
    const app3 = getApp();
    const inputPos = this.inputs?.find((inputPos2) => inputPos2.name === "positive");
    const inputNeg = this.inputs?.find((inputNeg2) => inputNeg2.name === "negative");
    if (!app3.canvas || !inputPos || !inputNeg) return;
    inputPos.color_on = inputPos.color_off = inputNeg.color_on = inputNeg.color_off = app3.canvas.default_connection_color_byType.CONDITIONING;
    app3.canvas.default_connection_color_byType.DT_LORA = app3.canvas.default_connection_color_byType.MODEL;
    app3.canvas.default_connection_color_byType.DT_CNET = app3.canvas.default_connection_color_byType.CONTROL_NET;
    setTimeout(() => checkVersion(), 2e3);
  },
  onSerialize(serialised) {
    const ser = serialised;
    ser.nodePackVersion = nodePackVersion;
    ser.widget_values_keyed = plainWidgetValues(this);
    scrubSampler(ser);
  },
  onConfigure(serialised) {
    if ("widget_values_keyed" in serialised && serialised.widget_values_keyed && typeof serialised.widget_values_keyed === "object") {
      for (const [name, value] of Object.entries(serialised.widget_values_keyed)) {
        const widget = this.widgets?.find((w) => w.name === name);
        if (widget) widget.value = value;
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
    const corrections = [];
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
      const detail = `${message}

${list.join("\n")}`;
      getApp().extensionManager.toast.add({
        severity: "info",
        summary: "Draw Things gRPC",
        detail,
        life: 8e3
      });
    }
  },
  getConfigInputNodes() {
    const inputs = {
      DrawThingsLoRA: [],
      DrawThingsControlNet: [],
      DrawThingsUpscaler: [],
      DrawThingsRefiner: []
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
    inputs.DrawThingsControlNet.reverse();
    inputs.DrawThingsLoRA.reverse();
    return inputs;
  },
  getExtraMenuOptions(_canvas, options) {
    const app3 = getApp();
    const showPreview = app3.extensionManager.setting.get("drawthings.node.show_preview");
    const keepNodeShrunk = app3.extensionManager.setting.get("drawthings.node.keep_shrunk");
    const bridgeMode = app3.extensionManager.setting.get("drawthings.bridge_mode.enabled");
    const bridgeCommunity = app3.extensionManager.setting.get("drawthings.bridge_mode.community");
    const bridgeUncurated = app3.extensionManager.setting.get("drawthings.bridge_mode.uncurated");
    options.push(null);
    options.push({
      content: "Paste Draw Things config",
      callback: () => {
        void importConfig(this);
      }
    });
    options.push({
      content: "Copy Draw Things config",
      callback: () => {
        void copyConfig(this).catch((error) => {
          alert(`Failed to copy Draw Things config

${error}`);
        });
      }
    });
    options.push(null);
    options.push({
      content: `${showPreview ? "\u2713 " : ""}Show preview while generating`,
      callback: () => {
        app3.extensionManager.setting.set("drawthings.node.show_preview", !showPreview);
      }
    });
    options.push({
      content: `${keepNodeShrunk ? "\u2713 " : ""}Keep node shrunk when widgets change`,
      callback: () => {
        app3.extensionManager.setting.set("drawthings.node.keep_shrunk", !keepNodeShrunk);
      }
    });
    options.push(null);
    options.push({
      content: `${bridgeMode ? "\u2713 " : ""}Use bridge mode`,
      callback: () => {
        app3.extensionManager.setting.set("drawthings.bridge_mode.enabled", !bridgeMode);
      }
    });
    if (bridgeMode) {
      options.push({
        content: `${bridgeCommunity ? "\u2713 " : ""}Show community models`,
        callback: () => {
          app3.extensionManager.setting.set("drawthings.bridge_mode.community", !bridgeCommunity);
        }
      });
      options.push({
        content: `${bridgeUncurated ? "\u2713 " : ""}Show uncurated models`,
        callback: () => {
          app3.extensionManager.setting.set("drawthings.bridge_mode.uncurated", !bridgeUncurated);
        }
      });
    }
    options.push(null);
    return options;
  }
};
async function syncSettings(patch) {
  const api = getApi();
  const app3 = getApp();
  const showPreview = patch?.show_preview ?? app3.extensionManager.setting.get("drawthings.node.show_preview");
  const blankOnError = patch?.blank_on_error ?? app3.extensionManager.setting.get("drawthings.node.blank_on_error");
  const body = new FormData();
  body.append("show_preview", String(showPreview));
  body.append("blank_on_error", String(blankOnError));
  await api.fetchApi(`/dt_grpc/sync_settings`, {
    method: "POST",
    body
  });
}

// web/src/controlnet.ts
function updateControlWidgets(node) {
  const widget = findWidgetByName(node, "control_name");
  const val = widget?.value;
  const modelInfo = val?.value;
  const isModelSelected = !!modelInfo;
  const modifier = modelInfo?.modifier;
  const cnetType = modelInfo?.type;
  const inputTypeNode = findWidgetByName(node, "control_input_type");
  const showInputType = isModelSelected && (!modifier || cnetType === "controlnetunion");
  showWidget(node, "control_input_type", showInputType);
  const showGAP = modelInfo?.global_average_pooling;
  showWidget(node, "global_average_pooling", showGAP);
  const downSampleTypes = ["lowquality", "blur", "tile"];
  const inputTypeValue = inputTypeNode?.value;
  const showDownsample = downSampleTypes.includes(modifier) || (inputTypeValue ? downSampleTypes.includes(inputTypeValue.toLowerCase()) : false);
  showWidget(node, "down_sampling_rate", showDownsample);
  const targetBlocksTypes = ["ipadapterplus", "ipadapterfull", "ipadapterfaceidplus"];
  const showTargetBlocks = targetBlocksTypes.includes(cnetType) && (modelInfo?.version === "v1" || modelInfo?.version?.startsWith("sdxl"));
  showWidget(node, "target_blocks", showTargetBlocks);
}
var controlNetProto = {
  updateDynamicWidgets() {
    try {
      updateControlWidgets(this);
    } catch (error) {
      console.error(error);
    }
  },
  onNodeCreated() {
    this.updateDynamicWidgets();
  },
  onSerialize(serialised) {
    serialised.nodePackVersion = nodePackVersion;
    if (this.widgets) {
      serialised.widget_values_keyed = plainWidgetValues(this);
    }
  },
  onConfigure(data) {
    if (data.widget_values_keyed && this.widgets) {
      for (const [name, value] of Object.entries(data.widget_values_keyed)) {
        const widget = this.widgets.find((w) => w.name === name);
        if (widget) widget.value = value;
      }
    } else if (data.widgets_values && data.widgets_values.length === 8 && this.widgets) {
      const widgetNames = [
        "control_name",
        "control_input_type",
        "control_mode",
        "control_weight",
        "control_start",
        "control_end",
        "global_average_pooling",
        "invert_image"
      ];
      for (let i = 0; i < widgetNames.length; i++) {
        const widget = this.widgets.find((w) => w.name === widgetNames[i]);
        if (widget) widget.value = data.widgets_values[i];
      }
    }
    delete this.widget_values_keyed;
    restoreModelSelections(this);
    this.updateDynamicWidgets();
  },
  onWidgetChanged(name, value, _old_Value, _widget) {
    if (name === "control_name") {
      const modifier = value?.value?.modifier;
      const inputWidget = findWidgetByName(this, "control_input_type");
      if (modifier && inputWidget?.value !== capitalize(modifier)) {
        if (inputWidget) inputWidget.value = capitalize(modifier);
      }
    }
    this.updateDynamicWidgets();
  }
};
var extension4 = {
  name: "controlNetNode",
  beforeRegisterNodeDef(nodeType, _nodeData, _app) {
    if (nodeType.comfyClass === "DrawThingsControlNet") {
      updateProto(nodeType, controlNetProto);
    }
  }
};
var controlnet_default = extension4;
function capitalize(text) {
  return text.charAt(0).toUpperCase() + text.slice(1);
}

// web/src/dtModelNodes.ts
var dtModelNodeTypes = [
  "DrawThingsSampler",
  "DrawThingsControlNet",
  "DrawThingsLoRA",
  "DrawThingsUpscaler",
  "DrawThingsRefiner",
  "DrawThingsPrompt"
];
var dtServerNodeTypes = ["DrawThingsSampler"];
var extension5 = {
  name: "modelNodes",
  beforeRegisterNodeDef: (nodeType, _nodeData, _app) => {
    if (dtModelNodeTypes.includes(nodeType.comfyClass)) {
      updateProto(nodeType, dtModelNodeProto);
      if (dtServerNodeTypes.includes(nodeType.comfyClass)) {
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
      tooltip: "With bridge mode enabled, your local models will be hidden and the official models available to DT+ will be listed. Be sure to enable Bridge Mode in your Draw Things API settings (DT+ only)"
    },
    {
      id: "drawthings.bridge_mode.community",
      type: "boolean",
      name: "Show community models",
      defaultValue: true,
      category: ["Draw Things", "Bridge mode", "Community"],
      sortOrder: 1,
      tooltip: "When bridge mode is enabled, also list community models"
    },
    {
      id: "drawthings.bridge_mode.uncurated",
      type: "boolean",
      name: "Show uncurated models",
      defaultValue: false,
      category: ["Draw Things", "Bridge mode", "Uncurated"],
      sortOrder: 0,
      tooltip: "When bridge mode is enabled, also list uncurated models"
    }
  ]
};
var dtModelNodes_default = extension5;
var dtModelNodeProto = {
  saveSelectedModels() {
    const modelWidgets = this.widgets?.filter((w) => w.options?.modelType) || [];
    const selections = modelWidgets.reduce((acc, w) => {
      if (typeof w.value === "object" || w.value === "(None selected)") acc[w.name] = w.value;
      else acc[w.name] = this._lastSelectedModel?.[w.name];
      return acc;
    }, {});
    this._lastSelectedModel = selections;
  },
  lastSelectedModel: {
    get() {
      return this._lastSelectedModel;
    },
    enumerable: true
  },
  isDtServerNode: {
    get() {
      return dtServerNodeTypes.includes(this?.comfyClass);
    },
    enumerable: true
  },
  onSerialize(serialised) {
    serialised._lastSelectedModel = JSON.parse(JSON.stringify(this._lastSelectedModel ?? {}));
  },
  onConfigure(serialised) {
    this._lastSelectedModel = serialised._lastSelectedModel || {};
    restoreModelSelections(this);
  },
  getModelWidgets() {
    return this.widgets?.filter((w) => w.options?.modelType) || [];
  },
  findServerNodes() {
    return findServerNodes(this);
  }
};
var configured = /* @__PURE__ */ new WeakSet();
var subscriptions = /* @__PURE__ */ new WeakMap();
var scheduled = /* @__PURE__ */ new WeakSet();
var importing = false;
function loadingGraph(value) {
  importing = value;
}
function check(node) {
  if (scheduled.has(node)) return;
  scheduled.add(node);
  queueMicrotask(async () => {
    if (profiles.state === "loading") await profiles.ready();
    scheduled.delete(node);
    if (node.graph) void updateServerConnection(node).catch(() => {
    });
  });
}
var dtServerNodeProto = {
  onAdded() {
    const restored = importing || getApp().configuringGraph;
    subscriptions.get(this)?.();
    subscriptions.set(
      this,
      profiles.subscribe((changed) => {
        if (changed.has(this.getProfileId())) check(this);
        this.setDirtyCanvas?.(true, true);
      })
    );
    queueMicrotask(async () => {
      await profiles.ready();
      if (!this.graph) return;
      if (!restored && !configured.has(this) && !this.getProfileId() && profiles.defaultId && profiles.get(profiles.defaultId)) {
        const widget = this.widgets?.find((w) => w.name === "profile_id");
        if (widget) widget.value = profiles.defaultId;
      }
      configured.add(this);
      check(this);
    });
  },
  onRemoved() {
    subscriptions.get(this)?.();
    subscriptions.delete(this);
  },
  onConfigure() {
    configured.add(this);
    if (this.graph) check(this);
  },
  onWidgetChanged(name) {
    if (name === "profile_id") {
      configured.add(this);
      check(this);
    }
  },
  getProfileId() {
    return profileId(this.widgets?.find((w) => w.name === "profile_id")?.value);
  },
  getModelVersion() {
    const widget = this.widgets?.find((w) => w.options?.modelType === "models");
    const selection = widget && modelSelection(this, widget);
    return selection?.value?.version;
  }
};

// web/src/dtPromptNode.ts
var promptProto = {
  onWidgetChanged(name, value, _oldValue, widget) {
    if (name === "insert_textual_inversion") {
      const keyword = value?.value?.keyword;
      if (!keyword) return;
      const tag = `<${keyword}>`;
      const textWidget = this.widgets?.find((w) => w.name === "prompt");
      const text = textWidget?.value ?? "";
      if (typeof text === "string" && textWidget) {
        if (text.includes(tag)) {
          textWidget.value = text.split(tag).join("");
        } else {
          textWidget.value = `<${keyword}> ${text}`;
        }
      }
      widget.value = "...";
    }
  },
  onConnectionsChange(_type, _index, _isConnected, _link_info, _inputOrOutput) {
    if (getApp().extensionManager.setting.get("drawthings.node.color_prompts") === false) return;
    let isPositive = false;
    let isNegative = false;
    for (const linkId of this.outputs?.[0]?.links ?? []) {
      const link = this.graph?.getLink(linkId);
      if (!link) continue;
      const targetId = link.target_id;
      const targetNode = this.graph?.getNodeById(targetId);
      if (targetNode?.comfyClass === "DrawThingsSampler") {
        const input = targetNode?.inputs?.[link.target_slot];
        if (input?.name === "positive") isPositive = true;
        if (input?.name === "negative") isNegative = true;
      }
    }
    const LGraphCanvas = getLGraphCanvas();
    if (isPositive && isNegative) {
      this.color = LGraphCanvas.node_colors.purple.color;
      this.bgcolor = LGraphCanvas.node_colors.purple.bgcolor;
    } else if (isPositive) {
      this.color = LGraphCanvas.node_colors.green.color;
      this.bgcolor = LGraphCanvas.node_colors.green.bgcolor;
    } else if (isNegative) {
      this.color = LGraphCanvas.node_colors.red.color;
      this.bgcolor = LGraphCanvas.node_colors.red.bgcolor;
    } else {
      this.color = void 0;
      this.bgcolor = void 0;
    }
  },
  onNodeCreated() {
    const output = this.outputs?.find((output2) => output2.name === "PROMPT");
    if (output) {
      output.color_on = output.color_off = getApp().canvas.default_connection_color_byType.CONDITIONING;
    }
  },
  getExtraMenuOptions(_canvas, options) {
    const app3 = getApp();
    const promptColors = app3.extensionManager.setting.get("drawthings.node.color_prompts");
    options.push(
      ...[
        null,
        {
          content: `${promptColors ? "\u2713 " : ""}Change colors when connections change`,
          callback: async () => {
            try {
              app3.extensionManager.setting.set("drawthings.node.color_prompts", !promptColors);
            } catch (error) {
              console.error(`Error changing setting: ${error}`);
            }
          }
        },
        null
      ]
    );
  }
};
var extension6 = {
  name: "promptNode",
  beforeRegisterNodeDef(nodeType, _nodeData, _app) {
    if (nodeType.comfyClass === "DrawThingsPrompt") {
      updateProto(nodeType, promptProto);
    }
  },
  settings: [
    {
      id: "drawthings.node.color_prompts",
      type: "boolean",
      name: "Change prompt node colors when connections change",
      defaultValue: true,
      category: ["Draw Things", "Nodes", "Change prompt"],
      onChange: (newVal, oldVal) => {
        if (oldVal === false && newVal === true) {
          getApp().graph.nodes.filter((n) => n.type === "DrawThingsPrompt").forEach((n) => {
            setTimeout(() => n.onConnectionsChange(), 10);
          });
        }
      }
    }
  ]
};
var dtPromptNode_default = extension6;

// web/src/extension.ts
var modules = [
  ComfyUI_DrawThings_gRPC_default,
  dtPromptNode_default,
  dtModelNodes_default,
  /* dtDynamicInputs, */
  widgets_default,
  lora_default,
  controlnet_default
];
var manageServersId = "DrawThings.ManageServers";
function selectedSampler() {
  const items = getApp().canvas?.selectedItems;
  if (items?.size !== 1) return;
  const node = items.values().next().value;
  return node.isDtServerNode ? node : void 0;
}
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
      }
    }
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
  getCustomWidgets(...args) {
    return ComfyUI_DrawThings_gRPC_default.getCustomWidgets ? ComfyUI_DrawThings_gRPC_default.getCustomWidgets.apply(ComfyUI_DrawThings_gRPC_default, args) : {};
  },
  beforeConfigureGraph(...args) {
    for (const module of modules) {
      try {
        module.beforeConfigureGraph?.apply(module, args);
      } catch (e) {
        console.error(`Error in ${module.name} beforeConfigureGraph:`, e);
      }
    }
  },
  beforeRegisterNodeDef(...args) {
    for (const module of modules) {
      try {
        module.beforeRegisterNodeDef?.apply(module, args);
      } catch (e) {
        console.error(`Error in ${module.name} beforeConfigureGraph:`, e);
      }
    }
  },
  afterConfigureGraph(...args) {
    for (const module of modules) {
      try {
        module.afterConfigureGraph?.apply(module, args);
      } catch (e) {
        console.error(`Error in ${module.name} afterConfigureGraph:`, e);
      }
    }
  },
  setup(...args) {
    for (const module of modules) {
      try {
        module.setup?.apply(module, args);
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
      icon: "dt-grpc-logo dt-grpc-about-badge-logo"
    }
  ]
});
var ruleId = "dt-grpc-css-injected";
function injectStyle() {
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

export { injectStyle };
//# sourceMappingURL=extension.esm.js.map
//# sourceMappingURL=extension.esm.js.map