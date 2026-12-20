"""Standalone integration check. Run from the ComfyUI root using its Python environment."""

import asyncio
import json
import sys
import tempfile
from importlib import import_module
from pathlib import Path
from unittest.mock import AsyncMock, patch
from uuid import uuid4

from aiohttp.test_utils import TestClient, TestServer


class ImageSink:
    OUTPUT_NODE = True
    RETURN_TYPES = ()
    FUNCTION = "consume"
    calls = 0

    @classmethod
    def INPUT_TYPES(cls):
        return {"required": {"image": ("IMAGE",)}}

    def consume(self, image):
        ImageSink.calls += 1
        return ()


ROOT = Path(__file__).resolve().parents[1]


async def check(directory):
    sys.path[:0] = [str(Path.cwd()), str(ROOT.parent)]
    args = import_module("comfy.cli_args").args
    args.cpu = True
    args.multi_user = True
    args.disable_assets = True
    folders = import_module("folder_paths")
    folders.set_user_directory(directory)
    nodes = import_module("nodes")
    execution = import_module("execution")
    server = import_module("server").PromptServer(
        asyncio.get_running_loop(),
        import_module("app.assets.manager").default_asset_manager(),
    )
    server.user_manager.users = {"alice": "A", "bob": "B"}
    extension = import_module(ROOT.name)
    module = import_module(ROOT.name + ".src.nodes")
    nodes.NODE_CLASS_MAPPINGS.update(extension.NODE_CLASS_MAPPINGS, TestSink=ImageSink)
    server.add_routes()
    executor = execution.PromptExecutor(
        server, cache_args={"ram": 0, "ram_inactive": 0}
    )
    with (
        patch.object(module, "get_files", AsyncMock()),
        patch.object(
            module, "dt_sampler", AsyncMock(return_value=("image", None))
        ) as generate,
    ):
        await exercise(server, executor, module, generate, directory)


async def exercise(server, executor, module, generate, directory):
    async with TestClient(TestServer(server.app)) as client:
        saved = module.profiles.create(
            "alice",
            dict(
                name="private",
                server="test.local",
                port=7859,
                use_tls=True,
            ),
        )
        uid = saved["id"]
        assert (
            module.profiles.path == Path(directory) / "__draw_things" / "profiles.json"
        )
        for user, filename in [
            ("__draw_things", "profiles.json"),
            ("alice", "..%2F__draw_things%2Fprofiles.json"),
        ]:
            response = await client.get(
                "/userdata/" + filename, headers={"Comfy-User": user}
            )
            # ComfyUI raises KeyError for system users (HTTP 500 on this version).
            assert response.status >= 400, response.status

        inputs = {
            key: spec[1].get("default")
            for key, spec in module.DrawThingsSampler.INPUT_TYPES()["required"].items()
        }
        inputs.update(
            profile_id=uid, model={"value": {"file": "test", "version": "v1"}}
        )
        job = {
            "prompt_id": str(uuid4()),
            "prompt": {
                "1": {
                    "class_type": "DrawThingsSampler",
                    "inputs": inputs,
                    "is_changed": False,
                },
                "2": {"class_type": "TestSink", "inputs": {"image": ["1", 0]}},
            },
        }

        async def submit(user, path="/prompt"):
            response = await client.post(path, headers={"Comfy-User": user}, json=job)
            assert response.status == 200, await response.text()

        async def run():
            item, _ = server.prompt_queue.get(timeout=1)
            prompt = item[2]
            assert prompt.user_id not in json.dumps(prompt)
            assert "is_changed" not in prompt["1"]
            await executor.execute_async(prompt, item[1], item[3], item[4])
            # The executor mutates this object before SaveImage embeds it.
            serialized = json.dumps(prompt, allow_nan=False)
            assert uid in serialized
            for value in (
                "test.local",
                "private",
                "use_tls",
                prompt.user_id,
            ):
                assert value not in serialized
            return prompt.user_id, executor.success

        await asyncio.gather(submit("alice"), submit("bob", "/api/prompt"))
        results = dict([await run(), await run()])
        assert results == {"alice": True, "bob": False}, results
        assert generate.await_count == ImageSink.calls == 1
        module.profiles.update("alice", uid, {"port": 7860})
        await submit("alice")
        assert await run() == ("alice", True)
        assert generate.await_args.args[1].port == 7860
        module.profiles.delete("alice", uid)
        await submit("alice")
        assert await run() == ("alice", False)
        assert generate.await_count == ImageSink.calls == 2
        del inputs["profile_id"]
        inputs.update(server="untrusted", port="7859", use_tls=True)
        response = await client.post(
            "/prompt", headers={"Comfy-User": "alice"}, json=job
        )
        assert response.status == 400 and "migrated" in await response.text()
        print(
            "ComfyUI profile checks passed (two expected unavailable-profile errors)."
        )


if __name__ == "__main__":
    with tempfile.TemporaryDirectory() as tmp:
        asyncio.run(check(tmp))
