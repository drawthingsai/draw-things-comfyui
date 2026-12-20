import type { ComfyApp } from "@comfyorg/comfyui-frontend-types";
import type { ComboWidget, LGraphNode } from "@comfyorg/litegraph";
import { connectionStatus } from "./models";
import { manageServers } from "./profileDialog";
import { legacyServers } from "./profileMigration";
import { profileId, profiles } from "./profiles";
import { findWidgetByName, getApp, getLiteGraph } from "./util";

export function serverLabel(node: LGraphNode, value: unknown) {
    if (profiles.state === "failed") return "Load failed";
    const id = profileId(value);
    if (!id) return "None";
    const profile = profiles.get(id);
    if (!profile) return profiles.state === "loading" ? "None" : "Unavailable";
    return connectionStatus.get(node) ?? profile.name;
}

export function serverSettingsControl() {
    const host = document.createElement("div");
    const button = document.createElement("button");
    button.type = "button";
    button.className =
        "h-8 border-none rounded-lg focus-visible:ring-1 focus-visible:ring-ring bg-secondary px-3 text-xs font-medium text-foreground hover:bg-accent cursor-pointer";
    button.textContent = "Manage servers";
    button.onclick = () => manageServers({ host });
    host.append(button);
    return host;
}

type WidgetContext = Omit<Parameters<ComboWidget["setValue"]>[1], "node">;

function profileSelector(node: LGraphNode, widget: ComboWidget, context: WidgetContext) {
    return (id: string) => {
        legacyServers.delete(node);
        // LiteGraph skips unchanged values. An explicit None must still override a pending default.
        if (!id && widget.value === "" && profiles.state === "loading") {
            node.onWidgetChanged?.(widget.name, id, widget.value, widget);
        } else {
            widget.setValue(id, { node, ...context });
        }
        node.setDirtyCanvas(true, true);
    };
}

export function manageSamplerServers(node: LGraphNode, select?: (id: string) => void) {
    if (!select) {
        const widget = findWidgetByName(node, "profile_id") as ComboWidget;
        // Commands have no canvas pointer event, just like programmatic model changes.
        select = profileSelector(node, widget, { canvas: getApp().canvas, e: undefined } as unknown as WidgetContext);
    }
    manageServers({ legacy: legacyServers.get(node), select });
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
        const select = profileSelector(node, widget, { canvas, e });
        const open = () => {
            const option = (id: string, name: string) => ({
                // LiteGraph treats content as potential HTML and title as plain text.
                title: (id === widget.value ? "✓ " : "") + name,
                callback: () => select(id),
            });
            const entries: any[] = [option("", "None")];
            for (const group of profiles.groups()) {
                for (const profile of group.entries) entries.push(option(profile.id, profiles.label(profile)));
            }
            entries.push(null);
            entries.push({
                content: "Manage servers",
                callback: () => manageSamplerServers(node, select),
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
