import { getApi } from "./util";

export type Endpoint = { server: string; port: number; use_tls: boolean };
export type ProfileInput = Endpoint & { name: string; global: boolean };
export type Profile = Endpoint & {
    id: string;
    revision: string;
    name: string;
    global: boolean;
    owned: boolean;
};
type ProfileList = { profiles: Profile[]; default_profile: string | null };
type TestInput = Endpoint | ({ profile_id: string } & Partial<Endpoint>);

export function profileId(value: unknown): string {
    return typeof value === "string" &&
        /^[a-f0-9]{8}-[a-f0-9]{4}-4[a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12}$/.test(value)
        ? value
        : "";
}

const messages: Record<string, string> = {
    invalid_configuration: "Invalid configuration. Check the server settings.",
    invalid_user: "Unable to identify your ComfyUI user.",
    profile_unavailable: "Profile unavailable",
    forbidden: "Only the owner can edit this server.",
    authentication_failed:
        "This server requires a shared secret. Shared secret authentication is not currently supported.",
    connection_failed: "Connection failed. Check the address, port and TLS.",
    storage_error: "ComfyUI could not read or save server profiles.",
};
export class ProfileError extends Error {
    constructor(public code: string) {
        super(messages[code] ?? "Server request failed. Please retry.");
    }
}
export async function profileRequest<T>(path: string, method = "GET", body?: object): Promise<T> {
    try {
        const response = await getApi().fetchApi(`/dt_grpc/${path}`, {
            method,
            cache: "no-store",
            ...(body && { headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) }),
        });
        const data = await response.json();
        if (!response.ok) throw new ProfileError(data?.error?.code ?? "request_failed");
        return data;
    } catch (error) {
        if (error instanceof ProfileError) throw error;
        throw new ProfileError("request_failed");
    }
}

export class ProfileService {
    private byId = new Map<string, Profile>();
    private listeners = new Set<(changed: Set<string>) => void>();
    private pending?: Promise<void>;
    private epoch = 0;
    state: "loading" | "ready" | "failed" = "loading";
    defaultId: string | null = null;

    get all() {
        return [...this.byId.values()];
    }
    get(id: string) {
        return this.byId.get(id);
    }
    groups() {
        return ["My servers", "Global servers"]
            .map((label, index) => ({
                label,
                entries: this.all
                    .filter((p) => p.global === Boolean(index))
                    .sort((a, b) => a.name.localeCompare(b.name)),
            }))
            .filter((g) => g.entries.length);
    }
    label(profile: Profile) {
        const duplicates = this.all.filter((p) => p.name === profile.name);
        if (duplicates.length === 1) return profile.name;
        const same = duplicates.filter((p) => p.server === profile.server && p.port === profile.port);
        return `${profile.name} · ${profile.server}:${profile.port}${same.length > 1 ? ` · ${same.indexOf(profile) + 1}` : ""}`;
    }
    subscribe(listener: (changed: Set<string>) => void) {
        this.listeners.add(listener);
        return () => this.listeners.delete(listener);
    }
    private publish(list: ProfileList, failed = false) {
        const next = new Map(list.profiles.map((p) => [p.id, p]));
        const changed = new Set(
            [...this.byId.keys(), ...next.keys()].filter((id) => {
                const a = this.get(id),
                    b = next.get(id);
                return (
                    !a ||
                    !b ||
                    a.revision !== b.revision ||
                    a.server !== b.server ||
                    a.port !== b.port ||
                    a.use_tls !== b.use_tls
                );
            }),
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
        this.pending = profileRequest<ProfileList>("profiles")
            .then((data) => {
                if (token === this.epoch) this.publish(data);
            })
            .catch(() => {
                if (token === this.epoch) this.publish({ profiles: [], default_profile: null }, true);
            })
            .finally(() => {
                if (token === this.epoch) this.pending = undefined;
            });
        return this.pending;
    }
    ready() {
        return this.state === "loading" ? this.refresh() : Promise.resolve();
    }
    private commit(profiles: Profile[], defaultId = this.defaultId) {
        // A list request started before this write cannot undo it.
        this.epoch++;
        this.pending = undefined;
        this.publish({ profiles, default_profile: defaultId });
    }
    async save(values: ProfileInput, id?: string) {
        const saved = await profileRequest<Profile>(id ? `profiles/${id}` : "profiles", id ? "PATCH" : "POST", values);
        this.commit([...this.all.filter((p) => p.id !== saved.id), saved]);
        return saved;
    }
    async remove(id: string) {
        await profileRequest(`profiles/${id}`, "DELETE");
        this.commit(
            this.all.filter((p) => p.id !== id),
            this.defaultId === id ? null : this.defaultId,
        );
    }
    async setDefault(id: string | null) {
        const result = await profileRequest<Pick<ProfileList, "default_profile">>("default_profile", "PUT", {
            profile_id: id,
        });
        this.commit(this.all, result.default_profile);
    }
    test(input: TestInput) {
        return profileRequest<{ ok: true }>("test_connection", "POST", input);
    }
}
export const profiles = new ProfileService();
