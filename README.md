## Draw Things for ComfyUI

**Draw Things for ComfyUI** is a bridge between [ComfyUI](https://www.comfy.org/) and [Draw Things](https://drawthings.ai/) via gRPC. It allows ComfyUI to build and send image generation requests to Draw Things - giving you more control over inputs and settings than Draw Things alone offers, and bringing the Draw Things sampler into your ComfyUI workflows.

---

### Setup

**Requirements**

- [ComfyUI](https://www.comfy.org/)
- [Draw Things](https://drawthings.ai/) (with gRPC server enabled) **or** [gRPCServerCLI](https://github.com/drawthingsai/draw-things-community/tree/main?tab=readme-ov-file#self-host-grpcservercli-from-packaged-binaries)


**Via ComfyUI-Manager (Recommended)**
- Search for `Draw Things` in the ComfyUI-Manager and install.

**Manual Installation**
- Clone this repository into your `ComfyUI/custom_nodes` directory:
  ```sh
  git clone https://github.com/drawthingsai/draw-things-comfyui.git
  ```

**Restart ComfyUI**

---

### Configuring Draw Things gRPC Server

#### Draw Things App

Ensure the following settings are enabled:
- **API Server:** Enabled
- **Protocol:** gRPC
- **Transport Layer Security:** Enabled (Recommended)
- **Enable Model Browser:** Enabled (Required for local models)
- **Bridge Mode:** Optional (Required for Bridge Mode - DT+ only)


#### gRPCServerCLI

Start the server with:
```sh
gRPCServerCLI-macOS [path to models] --no-response-compression --model-browser
```

---

### Connect a sampler

1. Click **server** on a Draw Things sampler to choose a saved server or **Manage servers**. You can also select just that sampler and click the Draw Things logo in its toolbar. If there are no saved servers, the new server form opens. Otherwise, choose a server to edit or click **Add server**.
2. Give the server a name. Enter the hostname or IP address as seen by the ComfyUI backend, the gRPC port (usually 7859), and the TLS setting used by Draw Things.
3. **Test connection** checks the settings without saving. You can save even when the server is offline. Adding a server from the sampler selects it on that node. Use the **server** dropdown to switch profiles or choose **None** to clear the selection without deleting the saved server.
4. Check **Default server** to use this profile on newly created samplers. Each user has a personal default. Changing it leaves existing nodes untouched, including unconfigured ones.

To manage profiles independently of the selected node, open **Settings → Draw Things → Servers → Manage servers**. You can also assign a keyboard shortcut to **Manage servers** in **Settings → Keybinding**. The shortcut uses the selected sampler when it’s the only selected item.

Editing a server updates every workflow that references its ID.

If the widget shows **Secret required**, choose a different server. **Test connection** reports “This server requires a shared secret. Shared secret authentication is not currently supported.”

#### Sharing and security

Servers start **Private**. **Global** servers are visible to all users on this ComfyUI installation. Other users can see the connection details, test and use the server, choose it as their default or duplicate it privately. Only the owner can edit or delete it.

Use TLS for the Draw Things connection and HTTPS when accessing ComfyUI remotely. ComfyUI’s built-in user selection relies on the `Comfy-User` header. Clients able to impersonate a user can act as that user. Restrict access to the ComfyUI service.

#### Older workflows, examples and missing servers

A workflow stores only the profile UUID. Copying a workflow or image to another installation does not transfer its server settings. If you see **Unavailable**, select an accessible server or add one. The node keeps the missing ID so it can work again if access returns. Deletion and loss of access never redirect a workflow to another server. Choose a server when opening a bundled example.

Older workflows open without a server selection. Choose a known server, or choose **Manage servers** and verify the imported address, port and TLS before explicitly testing or saving it. Saving an unresolved workflow discards those old connection settings. The extension does not contact a server based on the imported address.

#### API prompts

Fetch `GET /dt_grpc/profiles` as the submitting ComfyUI user. Set `DrawThingsSampler.inputs.profile_id` to an accessible profile’s `id` and remove `server`, `port` and `use_tls`. Submit through `POST /prompt` or `POST /api/prompt` as that same user. For model discovery send `{"profile_id":"<uuid>"}` to `POST /dt_grpc/files_info`. The backend never substitutes a default. See the [profile API and storage details](src/server_profiles.md) for request schemas and errors.

### Development

Install JavaScript/TypeScript development dependencies with `npm ci`.

Run `npx tsc --noEmit`, `npx tsx --test tests/unit/*.unit.ts` and `npm run build`. Set `TEST_COMFYUI_DIR` to the test installation directory. With the built extension installed on that running ComfyUI instance, run `PLAYWRIGHT_TEST_URL=http://127.0.0.1:8188 npx playwright test`. The normal browser suite mocks profiles and catalogs. Live generation requires both `RUN_GEN_TESTS=1` and `DT_TEST_PROFILE_ID` set to an accessible profile UUID and will submit real jobs. See the [backend checks](src/server_profiles.md#verification) for Python tests.

This project uses [Biome](https://biomejs.dev/) for linting and formatting:

- `npm run lint` — check lint rules.
- `npm run lint:fix` — apply safe lint fixes.
- `npm run format:check` — check formatting without changing files.
- `npm run format` — format files in place.
- `npm run check` — check lint rules, formatting, and import organization.
- `npm run check:fix` — apply safe fixes, formatting, and import organization.

Biome respects `.gitignore` and excludes generated files, bundled frontend output,
static assets, and test fixtures. Python code is not handled by Biome.

---

### Discussion

Join the conversation and get support on [Discord](https://discord.com/channels/1038516303666876436/1357377020299837464).

---

### Acknowledgements

- [draw-things-community](https://github.com/drawthingsai/draw-things-community)
- [ComfyUI-DrawThingsWrapper](https://github.com/JosephThomasParker/ComfyUI-DrawThingsWrapper)
- [dt-grpc-ts](https://github.com/kcjerrell/dt-grpc-ts)
- [ComfyUI_tinyterraNodes](https://github.com/TinyTerra/ComfyUI_tinyterraNodes)

> **Note:**
> This project was created with the [cookiecutter-comfy-extension](https://github.com/Comfy-Org/cookiecutter-comfy-extension) template to simplify custom node development for ComfyUI.
