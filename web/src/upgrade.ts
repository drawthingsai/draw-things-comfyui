// @ts-expect-error
import { app } from "../../scripts/app.js";

const dataPath = "./draw-things-comfyui/data.json";

export async function checkVersion() {
    // instead of doing it like this, we're going to...
    // - only consider the latest version
    // - record the version numbers that have been announced
    // - if the latest announcement isn't in the list of versions, show it and record
    const announced = await getAnnounced();
    const latestAnnouncement = announcements[announcements.length - 1];
    if (!announced.includes(latestAnnouncement.version)) {
        await saveAnnounced(latestAnnouncement.version);

        app.extensionManager.toast.add({
            summary: latestAnnouncement.title,
            detail: latestAnnouncement.detail,
            severity: "success",
            life: 0,
        });
    }
}

async function getAnnounced(): Promise<string[]> {
    const data = await getUserData();
    return data?.announced ?? [];
}

async function saveAnnounced(version: string) {
    const data = await getUserData();
    if (!data?.announced || !Array.isArray(data?.announced)) data.announced = [];
    data.announced.push(version);
    await app.api.storeUserData(dataPath, data);
}

async function getUserData(): Promise<{ announced: string[] }> {
    try {
        const response = await app.api.getUserData(dataPath);
        if (response.status === 200) {
            const data = await response.json();
            return data;
        }
    } catch (error) {
        console.error(`Error getting user data: ${error}`);
    }

    const data = {
        announced: [],
    };

    return data;
}

const announcements = [
    {
        version: "1.6.0",
        title: "DrawThings-gRPC 1.6.0",
        detail: [
            `The Draw Things Sampler has a new input and corresponding node: Hints!`,
            `Hints are Draw Thing's control images, used by ControlNets, Flux Kontext,`,
            `Hi-Dream E1 and a handful of LoRAs. Use this node to add references images,`,
            `like the "Moodboard" in the Draw Things App.`,
            `\n\nFor ControlNets, images can be added with either the ControlNet node,`,
            `or with the Hints node.  For LoRAs (like Flux Depth), use the Hints node with the`,
            `appropriate hint type. For Flux Kontext or Hi-Dream E1, use the Hints node with`,
            `"Shuffle (Moodboard)" as the hint type.`,
            `\n\nNote: Currently pose or scribble images are not working correctly, but depth or`,
            `moodboard images should work as expected.`,
        ].join(" "),
    },
    {
        version: "1.7.0",
        title: "DrawThings-gRPC 1.7.0",
        detail: [
            `• Response compression is now supported! It's no longer necessary to disable this option in Draw Things or the gRPC CLI.`,
            `• Added hi res fix support for hint images`,
            `• Add support for pose hint images`,
            `• Fix: Model widgets should no longer show[object Object] when loading a workflow while disconnected`,
            `• Fix: The Draw Things Sampler Node now shows the correct error when running a workflow while not connected.`,
            `• Fix: Hint images are provided in both sizes when HiResFix is enabled`,
            `• Fix: When loading a workflow while disconnected, the widgets for the last selected model version will be shown.`,
            `• Fix: Update notes messages should only appear once`,
        ].join("\n"),
    },
    {
        version: "1.8.0",
        title: "DrawThings-gRPC 1.8.0",
        detail: `- Bridge Mode support: For DT+ subscribers interested in using Bridge Mode, you can now list all official, community, and uncurated models available in Cloud Compute. Right click the sampler node, or go to the Draw Things tab in Settings, to enable. Make sure to enable Bridge Mode in the API settings of your Draw Things app (only available for DT+ subscribers). (User uploaded loras are currently unsupported.)
- Note: We have no way of knowing if bridge mode is enabled from ComfyUI. Enabling bridge mode in Comfy simply changes the list of models that are shown - it's up to your DT app or CLI how to handle the request.
- Draw Things config import has been improved. Configs that use additional nodes (LoRA, ControlNet, Upscaler, or Refiner) will apply their values to existing, connected nodes. If the node isn't available, a message will be displayed listing the missing nodes.`,
    },
    {
        version: "1.9.0",
        title: "Draw Things for ComfyUI 1.9.0",
        detail: [
            "Thank you for installing the Official Draw Things extension for ComfyUI! If you are switching form the original DrawThings-gRPC extension, please make sure the old version is uninstalled.",
            "\n",
            "• There is now a separate option to enable/disable previews. You can find this in the ComfyUI settings or by right clicking the sampler node.",
            "• The list of models for bridge mode will now be updated when the extension is loaded. If the models list is empty, wait a few seconds and check again.",
            "\n",
            "Note: Nodes 2.0 is not yet supported at this time.",
        ].join("\n"),
    },
    {
        version: "1.13.0",
        title: "Draw Things for ComfyUI 1.13.0",
        detail: "Had to make a variety of fixes and changes to get the node working again with the latest version of Comfy. Model widgets now load the model list on demand. Added missing model versions. Next update will include the new/missing config properties as well as fixes to preview for newer models.",
    },
    {
        version: "1.14.0",
        title: "Draw Things for ComfyUI 1.14.0",
        detail: [
            "• Added MOSS and FLUX.3 klein to the models lists\n",
            "• Added widgets for MiniMax props: shift_for_audio, uses_sol_attention, sol_attention_start and sol_attention_tau\n",
            "• Updated workflow loading so missing values are replaced with defaults",
        ].join("\n"),
    },
    announcement("2.0.0-nightly.1", {
        changes: [
            "Replaced address, port, and tls widgets with a single server widget",
            "New UI to create and manage server profiles. You can reach this through the Draw Things section in the ComfyUI settings, by selecting \"Manage servers\" in the server widget, or from the button in the node toolbar when selecting a sampler node",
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

type AnnouncementOptions = {
    title?: string;
    message?: string;
    changes?: string[];
    post?: string;
};

function announcement(version: string, opts: AnnouncementOptions) {
    const changeList = opts.changes?.map(c => `• ${c}`).join("\n")
    const message = [opts.message, changeList, opts.post].filter(Boolean).join("\n")

    return {
        version,
        title: opts?.title ?? `Draw Things for ComfyUI ${version}`,
        detail: message
    }
}
