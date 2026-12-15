import { type Endpoint, type Profile, ProfileError, profiles } from "./profiles";

type Options = { host?: HTMLElement; legacy?: Endpoint; select?: (id: string) => void };
const defaults: Endpoint = { server: "localhost", port: 7859, use_tls: true };
const errorText = (err: unknown) => (err instanceof ProfileError ? err.message : "Request failed. Please try again.");

export function manageServers(options: Options = {}) {
    if (document.querySelector("dialog.dt-servers")) return;
    const opener = document.activeElement;
    const dialog = document.createElement("dialog");
    dialog.className = "dt-servers";
    dialog.setAttribute("aria-labelledby", "dt-server-heading");
    // Static markup only. All user and workflow strings go through textContent or value.
    dialog.innerHTML = `
        <header><h2 id="dt-server-heading">Manage servers</h2><button type="button" aria-label="Close">×</button></header>
        <div class="dt-panes">
            <nav aria-label="Servers"><button type="button" class="dt-add">+ Add server</button><div class="dt-list"></div></nav>
            <section><p role="status">Loading servers</p></section>
        </div>`;
    const pane = dialog.querySelector("section")!;
    const list = dialog.querySelector<HTMLElement>(".dt-list")!;
    const add = dialog.querySelector<HTMLButtonElement>(".dt-add")!;
    let dirty = false;
    let busy = false;
    let edit = 0;
    let selected: Profile | undefined;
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
    dialog.querySelector("header button")!.addEventListener("click", close);
    // Backdrop clicks target the dialog itself. Ignore drags that started inside it.
    const onBackdrop = (event: MouseEvent) => {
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
                    star.textContent = "★";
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
            retry.textContent = "Couldn’t load servers · Retry";
            retry.onclick = () => void (pane.querySelector("form") ? profiles.refresh() : initialize());
            list.append(retry);
        }
    }
    function empty() {
        clear();
        selected = undefined;
        renderList();
        pane.innerHTML =
            '<div class="dt-empty"><h3>No server selected</h3><p>Choose a server or add one to connect to Draw Things.</p><button type="button">Add server</button></div>';
        pane.querySelector("button")!.onclick = () => show();
    }
    function show(profile?: Profile, seed?: Endpoint, copyName?: string) {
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
        const form = pane.querySelector("form")!;
        const field = (name: string) => form.elements.namedItem(name) as HTMLInputElement;
        const button = (action: string) => form.querySelector<HTMLButtonElement>(`[data-action="${action}"]`)!;
        const status = form.querySelector<HTMLElement>('[role="status"]')!;
        const warning = form.querySelector<HTMLElement>("p.dt-warning[hidden]")!;
        field("name").value = profile?.name ?? copyName ?? "";
        field("server").value = endpoint.server;
        field("port").value = String(endpoint.port);
        field("tls").checked = endpoint.use_tls;
        field("visibility").value = profile?.global ? "Global" : "Private";
        field("preferred").checked = !!profile && profile.id === profiles.defaultId;
        form.querySelector("fieldset")!.disabled = !!readOnly;
        if (readOnly) {
            form.querySelector("fieldset")!.hidden = true;
            const details = document.createElement("dl");
            for (const [key, value] of Object.entries({
                Name: profile.name,
                Address: profile.server,
                Port: String(profile.port),
                "Use TLS": profile.use_tls ? "Yes" : "No",
            })) {
                const term = document.createElement("dt");
                term.textContent = key;
                const description = document.createElement("dd");
                description.textContent = value;
                details.append(term, description);
            }
            form.querySelector("fieldset")!.before(details);
        }
        const config = () => ({
            server: field("server").value.trim(),
            port: Number(field("port").value),
            use_tls: field("tls").checked,
        });
        function validate() {
            const dest = config();
            field("name").setCustomValidity(field("name").value.trim() ? "" : "Enter a name.");
            field("server").setCustomValidity(
                !dest.server ||
                    /[\s/?#@\\]/.test(dest.server) ||
                    (dest.server.includes(":") && !dest.server.match(/:.*:/))
                    ? "Enter a hostname or IP address without a scheme or port."
                    : "",
            );
            warning.hidden = !!readOnly || field("visibility").value !== "Global";
        }
        function feedback(message: string, failed = false) {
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
                await profiles.test(profile ? { profile_id: profile.id, ...(!readOnly && config()) } : config());
                if (snapshot === edit) feedback("Connection successful");
            } catch (error) {
                if (snapshot === edit) feedback(errorText(error), true);
            } finally {
                if (snapshot === edit) button("test").disabled = false;
            }
        };
        button("copy").onclick = () => {
            if (canDiscard()) show(undefined, config(), `${profile?.name} copy`);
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
                            global: field("visibility").value === "Global",
                        },
                        profile?.id,
                    );
                    if (!profile) options.select?.(result.id);
                }
                if (result && (result.id === profiles.defaultId) !== preferred)
                    await profiles.setDefault(preferred ? result.id : null);
                busy = false;
                dirty = false;
                close();
            } catch (error) {
                if (result && result !== profile) {
                    show(result);
                    pane.querySelector('[role="status"]')!.textContent =
                        "Server saved. Could not update the default. Please retry.";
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
        else pane.querySelector<HTMLInputElement>('[name="preferred"]')!.checked = current.id === profiles.defaultId;
    });
    // Keep the native top-layer dialog inside the Settings focus and pointer scope.
    (options.host ?? document.body).append(dialog);
    dialog.showModal();
    void initialize();

    async function initialize() {
        const start = edit;
        await profiles.refresh();
        if (!dialog.open || start !== edit) return;
        if (options.legacy) show(undefined, options.legacy);
        else if (profiles.state === "ready" && !profiles.all.length) show();
        else empty();
    }
}
