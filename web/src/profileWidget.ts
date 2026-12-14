import type { ComfyApp } from "@comfyorg/comfyui-frontend-types";
import type { ComboWidget, LGraphNode } from "@comfyorg/litegraph";
import { connectionStatus } from "./models";
import { manageServers } from "./profileDialog";
import { legacyServers } from "./profileMigration";
import { profileId, profiles } from "./profiles";
import { getLiteGraph } from "./util";

export function serverLabel(node: LGraphNode, value: unknown) {
    if (profiles.state === "failed") return "Load failed";
    const id = profileId(value);
    if (!id) return "None";
    const profile = profiles.get(id);
    if (!profile) return profiles.state === "loading" ? "None" : "Unavailable";
    return connectionStatus.get(node) ?? profile.name;
}

type Constructor = ComfyApp["widgets"][string];
export const profileWidget: Constructor = (comfyNode, name) => {
    const node = comfyNode as unknown as LGraphNode;
    const label = (value: unknown) => serverLabel(node, value);
    const widget = node.addWidget(
        "combo",
        name,
        "",
        () => {
            // API imports can assign a widget directly without calling configure.
            if (profileId(widget.value)) legacyServers.delete(node);
            else if (widget.value !== "") widget.value = "";
        },
        { socketless: true, values: [], getOptionLabel: label } as any,
    ) as ComboWidget;
    widget.label = "server";
    Object.assign(widget, { serializeValue: () => profileId(widget.value) });
    // Older LiteGraph combos predate getOptionLabel.
    Object.defineProperty(widget, "_displayValue", { configurable: true, get: () => label(widget.value) });
    widget.canIncrement = widget.canDecrement = () => false;
    widget.incrementValue = widget.decrementValue = () => {};
    widget.onClick = ({ e, canvas }) => {
        const select = (id: string) => {
            legacyServers.delete(node);
            widget.setValue(id, { node, canvas, e });
            node.setDirtyCanvas(true, true);
        };
        const open = () => {
            const entries: any[] = [];
            for (const group of profiles.groups()) {
                for (const profile of group.entries) {
                    entries.push({
                        // LiteGraph treats content as potential HTML and title as plain text.
                        title: (profile.id === widget.value ? "✓ " : "") + profiles.label(profile),
                        callback: () => select(profile.id),
                    });
                }
            }
            if (entries.length) entries.push(null);
            entries.push({
                content: "Manage servers",
                callback: () => manageServers({ legacy: legacyServers.get(node), select }),
            });
            const LiteGraph = getLiteGraph();
            return new LiteGraph.ContextMenu(entries, {
                event: e,
                scale: Math.max(1, canvas.ds.scale),
                className: "dark dt-server-menu",
            });
        };
        const before = profiles.all;
        const state = profiles.state;
        const menu = open();
        void profiles.refresh().then(() => {
            if (
                !menu.root?.isConnected ||
                (state === profiles.state && JSON.stringify(before) === JSON.stringify(profiles.all))
            )
                return;
            menu.close();
            open();
        });
    };
    return { widget: widget as unknown as ReturnType<Constructor>["widget"] };
};
