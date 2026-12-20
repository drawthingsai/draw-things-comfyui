import type { LGraphNode } from "@comfyorg/litegraph";
import { type Endpoint, profileId } from "./profiles";

export const legacyServers = new WeakMap<LGraphNode, Endpoint>();
const obsolete = new Set(["server", "port", "use_tls", "shared_secret", "sharedSecret", "has_shared_secret"]);
const connectionSlot = (input: any) => obsolete.has(input.name) || input.name === "profile_id";
const maps = ["widgets_values_named", "widgets_values_keyed", "widget_values_named", "widget_values_keyed"];

// Before keyed serialization, these three layouts differed by insertions in the middle.
const historical =
    `settings server port use_tls model strength seed control_after_generate seed_mode width height steps num_frames cfg cfg_zero_star cfg_zero_star_init_steps speed_up guidance_embed sampler_name stochastic_sampling_gamma res_dpt_shift shift batch_size fps motion_scale guiding_frame_noise start_frame_guidance causal_inference causal_inference_pad clip_skip sharpness mask_blur mask_blur_outset preserve_original high_res_fix high_res_fix_start_width high_res_fix_start_height high_res_fix_strength tiled_decoding decoding_tile_width decoding_tile_height decoding_tile_overlap tiled_diffusion diffusion_tile_width diffusion_tile_height diffusion_tile_overlap tea_cache tea_cache_start tea_cache_end tea_cache_threshold tea_cache_max_skip_steps separate_clip_l clip_l_text separate_open_clip_g open_clip_g_text`.split(
        " ",
    );

function clean(record: Record<string, unknown> | undefined) {
    if (!record || typeof record !== "object") return;
    for (const name of obsolete) delete record[name];
}

export function prepareSampler(node: LGraphNode, data: any) {
    const values = Array.isArray(data.widgets_values) ? data.widgets_values : [];
    const keyed = Object.assign(Object.create(null), ...maps.map((k) => data[k]));
    const legacy =
        ["server", "port", "use_tls"].some((k) => k in keyed) ||
        data.inputs?.some((slot: any) => obsolete.has(slot.name)) ||
        typeof values[3] === "boolean" ||
        (values[1] && !profileId(values[1]) && typeof values[2] !== "object" && values.length >= 5);
    const widgets = (node.widgets ?? []).filter((w) => w.serialize !== false);
    legacyServers.delete(node);
    if (legacy) {
        // removeServerLinks can supply just the endpoint for an otherwise positional workflow.
        // Once widget keys exist, missing keys must stay absent for onConfigure's defaults.
        if (Object.keys(keyed).every((name) => obsolete.has(name))) {
            const names = [51, 53, 55].includes(values.length)
                ? historical.filter((name) => {
                      if (values.length < 55 && name.startsWith("cfg_zero_star")) return false;
                      return (
                          values.length !== 51 || !["stochastic_sampling_gamma", "causal_inference_pad"].includes(name)
                      );
                  })
                : widgets.flatMap((w) => (w.name === "profile_id" ? ["server", "port", "use_tls"] : [w.name]));
            for (const [i, name] of names.slice(0, values.length).entries()) {
                if (!(name in keyed)) keyed[name] = values[i];
            }
        }
        legacyServers.set(node, {
            server: typeof keyed.server === "string" ? keyed.server : "",
            port: typeof keyed.port === "number" || typeof keyed.port === "string" ? Number(keyed.port) : 0,
            use_tls: keyed.use_tls !== false && keyed.use_tls !== "false",
        });
        keyed.profile_id = "";
    } else keyed.profile_id = profileId(keyed.profile_id ?? values[1]);
    clean(keyed);
    clean(data.properties);
    clean(data._lastSelectedModel);
    clean(data);
    for (const key of maps) delete data[key];
    if (data.inputs) data.inputs = data.inputs.filter((input: any) => !connectionSlot(input));
    // Normalize before LiteGraph and its named-value store see positional values.
    data.widgets_values = widgets.map((w, i) =>
        w.name in keyed ? keyed[w.name] : legacy ? w.value : (values[i] ?? w.value),
    );
    if (Object.keys(keyed).length > 1) {
        data.widget_values_keyed = keyed;
        data.widgets_values_named = { ...keyed };
    }
}

export function removeServerLinks(graph: any) {
    for (const subgraph of graph.definitions?.subgraphs ?? []) removeServerLinks(subgraph);
    const removed = new Set();
    const primitives = new Set<any>();
    const origin = (link: any) => String(Array.isArray(link) ? link[1] : link.origin_id);
    for (const node of graph.nodes ?? []) {
        if (node.type !== "DrawThingsSampler" || !node.inputs?.some(connectionSlot)) continue;
        for (const link of graph.links ?? []) {
            const array = Array.isArray(link);
            if (String(array ? link[3] : link.target_id) !== String(node.id)) continue;
            const index = array ? link[4] : link.target_slot;
            const input = node.inputs[index];
            if (!input) continue;
            if (connectionSlot(input)) {
                const source = graph.nodes.find((n: any) => String(n.id) === origin(link));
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
    graph.links = graph.links.filter((link: any) => !removed.has(Array.isArray(link) ? link[0] : link.id));
    // A converted widget may leave a raw endpoint on a now-disconnected Primitive.
    // Retain any value that also feeds an unrelated input.
    for (const source of primitives) {
        if (graph.links.some((link: any) => origin(link) === String(source.id))) continue;
        source.widgets_values = [];
        for (const key of maps) delete source[key];
    }
    for (const n of graph.nodes)
        for (const output of n.outputs ?? []) {
            if (output.links) output.links = output.links.filter((id: unknown) => !removed.has(id));
        }
}

export function scrubSampler(data: any) {
    clean(data.properties);
    clean(data._lastSelectedModel);
    clean(data);
    for (const key of maps) clean(data[key]);
    if (data.widgets_values) data.widgets_values[1] = profileId(data.widgets_values[1]);
    for (const key of maps) if (data[key]) data[key].profile_id = profileId(data[key].profile_id);
}
