import type { Page } from "@playwright/test";

export const onlineId = "bf05b95b-e552-4337-8462-716b4521c888";
export const offlineId = "20640cf6-72a4-4394-9081-e2e63b1f0730";
export const online = {
    id: onlineId,
    revision: onlineId,
    name: "Test server",
    server: "test.invalid",
    port: 7859,
    use_tls: true,
    owned: true,
    global: false,
};
export const offline = { ...online, id: offlineId, name: "Offline server" };
const model = (name: string, version = "v1", file = `${name}.ckpt`) => ({ name, version, file });
const xl = "sdxl_base_v0.9";
const cnets = [
    {
        ...model("Inpainting (SD v1.x, ControlNet 1.1)", "v1", "controlnet_inpaint_1.x_v1.1_f16.ckpt"),
        modifier: "inpaint",
    },
    {
        ...model("Xinsir Union ProMax", xl, "controlnet_xinsir_union_promax_sdxl_1.0_f16.ckpt"),
        type: "controlnetunion",
    },
    { ...model("Shuffle (SD v1.x, ControlNet 1.1)"), modifier: "shuffle", global_average_pooling: true },
    { ...model("IP Adapter Plus (SD v1.x)"), type: "ipadapterplus", modifier: "shuffle" },
    { ...model("Tile (SD v1.x, ControlNet 1.1)"), modifier: "tile" },
];
const flux = model("FLUX.1 [dev] (5-bit)", "flux1", "flux_1_dev_q5p.ckpt");
const combined = {
    officialModels: [
        model("HiDream E1-1", "hidream_i1"),
        model("Kandinsky v2.1", "kandinsky2.1"),
        model("Stable Diffusion"),
        flux,
        model("Qwen", "qwen_image"),
    ],
    officialLoras: [
        model("Foreground to Blending", xl),
        model("DMD2 SDXL 4-Step", xl, "dmd2_sdxl_4_step_lora_f16.ckpt"),
        model("Hyper SDXL 4-Step", xl, "hyper_sdxl_4_step_lora_f16.ckpt"),
    ],
    officialCnets: [model("QR Code (SD v1.x, ControlNet Monster 2.0)"), ...cnets],
    communityModels: [model("Chroma1 HD", "flux1"), model("RayFLUX v3.0", "flux1")],
    communityCnets: [model("Depth Map (Kwai Kolors 1.0)", xl)],
    communityLoras: [model("Arcane Style")],
    communityEmbeddings: [model("Action Helper", "v2")],
    uncuratedModels: [model("Photonic-Fusion-SDXL", xl)],
};
export const localCatalog = {
    models: [
        model("animyo"),
        flux,
        model("foxaiPONYFantastic_v2", xl, "foxaiponyfantastic_v2_f16.ckpt"),
        model("Wan", "wan_v2.1_14b"),
    ],
    loras: [model("LoRA-001 (2000)")],
    controlNets: [...cnets, model("control-lora-openposeXL2-rank256", xl)],
    textualInversions: [model("LoRA-001 (2000)")],
    upscalers: [],
};
export async function mockServers(page: Page) {
    await page.route("**/dt_grpc/profiles", (route) =>
        route.fulfill({ json: { profiles: [online, offline], default_profile: onlineId } }),
    );
    await page.route("**/dt_grpc/files_info", (route) =>
        route.fulfill(
            route.request().postDataJSON().profile_id === onlineId ? { json: localCatalog } : { status: 502 },
        ),
    );
    await page.route("**/dt_grpc/combined_models", (route) => route.fulfill({ json: combined }));
    await page.route("**/dt_grpc/bridge_models", (route) =>
        route.fulfill({
            json: Object.values(combined)
                .flat()
                .map((m) => m.file),
        }),
    );
}
