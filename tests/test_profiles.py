"""Run with .venv/bin/python -m unittest discover -s tests -p 'test_*.py'."""

import asyncio
import importlib.util
import json
import os
import sys
import tempfile
import types
import unittest
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
from unittest.mock import AsyncMock, MagicMock, Mock, patch
from uuid import UUID, uuid4

import grpc
import grpc.aio
import torch
from aiohttp import web
from aiohttp.test_utils import TestClient, TestServer

ROOT = Path(__file__).resolve().parents[1]
SECRET = "  credential-π\n"
CONFIG = {"server": "mac.local", "port": 7859, "use_tls": True}
PROFILE = {"name": "Studio", **CONFIG}
AUTH_MESSAGE = "This server requires a shared secret. Shared secret authentication is not currently supported."


def load_extension():
    # Import the real extension entrypoint against just the startup APIs it needs.
    server = types.SimpleNamespace(
        routes=web.RouteTableDef(), app=web.Application(), add_on_prompt_handler=Mock()
    )
    folder = Mock(return_value="/unused/__draw_things")
    comfy = types.SimpleNamespace(utils=Mock())
    stubs = {
        "folder_paths": types.SimpleNamespace(get_system_user_directory=folder),
        "server": types.SimpleNamespace(
            PromptServer=types.SimpleNamespace(instance=server)
        ),
        "comfy": comfy,
        "comfy.utils": comfy.utils,
        "comfy.cli_args": types.SimpleNamespace(
            args=types.SimpleNamespace(preview_size=512)
        ),
    }
    with patch.dict(sys.modules, stubs), patch.object(sys, "path", sys.path.copy()):
        spec = importlib.util.spec_from_file_location("_dt_tests", ROOT / "__init__.py")
        assert spec and spec.loader
        package = importlib.util.module_from_spec(spec)
        sys.modules[spec.name] = package
        spec.loader.exec_module(package)
        folder.assert_called_once_with("draw_things")
        return [
            importlib.import_module("_dt_tests.src." + name)
            for name in (
                "profiles",
                "prompt_identity",
                "routes",
                "nodes",
                "draw_things",
                "generated.config_generated",
            )
        ]


storage, identity, routes, nodes, network, generated = load_extension()
Error = storage.ProfileError
pb = network.imageService_pb2


class RequestTests(unittest.IsolatedAsyncioTestCase):
    def test_refiner_override_uses_model_metadata(self):
        model: dict[str, object] = {"file": "ref.ckpt", "name": "Refiner"}
        inputs = {
            "model_info": {"official": True},
            "refiner": {"refiner_model": {"value": model}},
        }
        self.assertEqual(json.loads(network.build_override(inputs).models), [model])
        model["official"] = True
        self.assertEqual(network.build_override(inputs).models, b"")

    async def test_chained_controls_and_reused_hints(self):
        node = nodes.DrawThingsControlNet()
        options = dict(
            control_input_type="Canny",
            control_mode="Balanced",
            control_weight=0.5,
            control_start=0,
            control_end=1,
            global_average_pooling=False,
            down_sampling_rate=1,
            target_blocks="All",
            invert_image=False,
        )
        (first,) = node.add_to_pipeline(
            control_name={"value": {"file": "a"}}, **options
        )
        (stack,) = node.add_to_pipeline(
            control_name={"value": {"file": "b"}},
            control_net=first,
            image=torch.zeros(1, 1, 1, 3),
            **options,
        )
        self.assertEqual(len(first), 1)
        hints = []
        inputs = {
            "unique_id": "1",
            "version": "v1",
            "model_info": {},
            "control_net": stack,
            "hints": hints,
            "negative": None,
        }
        with (
            patch.object(network, "get_aio_channel", return_value=MagicMock()),
            patch.object(network, "convert_image_for_request", return_value=b"hint"),
            patch.object(
                network.imageService_pb2_grpc, "ImageGenerationServiceStub"
            ) as stub,
        ):
            send = stub.return_value.GenerateImage
            send.side_effect = RuntimeError("captured request")
            for _ in range(2):
                with self.assertRaisesRegex(RuntimeError, "captured request"):
                    await network.dt_sampler(inputs, Mock())
                request = send.call_args.args[0]
                self.assertEqual((request.prompt, request.negativePrompt), ("", ""))
                self.assertEqual(len(request.hints[0].tensors), 1)
                self.assertEqual(hints, [])
                config = generated.GenerationConfiguration.GetRootAs(
                    request.configuration, 0
                )
                controls = [config.Controls(i) for i in range(config.ControlsLength())]
                self.assertEqual([c.File() for c in controls], [b"a", b"b"])
                self.assertEqual([c.Weight() for c in controls], [0.5, 0.5])
                self.assertEqual(
                    json.loads(request.override.controlNets),
                    [{"file": "a"}, {"file": "b"}],
                )


class StorageTests(unittest.TestCase):
    def setUp(self):
        tmp = tempfile.TemporaryDirectory()
        self.addCleanup(tmp.cleanup)
        self.directory = Path(tmp.name) / "__draw_things"
        self.store = storage.ProfileStore(self.directory)

    def test_persistence_permissions_and_public_projection(self):
        self.assertEqual(
            self.store.list("a"), {"profiles": [], "default_profile": None}
        )
        self.assertFalse(self.directory.exists())
        profile = self.store.create("a", PROFILE)
        uid = profile["id"]
        self.assertEqual(UUID(uid).version, 4)
        self.assertFalse(profile["global"])
        self.assertTrue(profile["owned"])
        self.assertNotIn("has_shared_secret", profile)
        self.assertNotIn("owner", profile)
        self.assertNotIn("shared_secret", profile)
        self.store.set_default("a", uid)
        other = storage.ProfileStore(self.directory)
        self.assertEqual(other.list("a")["default_profile"], uid)
        self.assertEqual(other.resolve("a", uid), storage.Connection(**CONFIG))
        if os.name == "posix":
            self.assertEqual(other.path.stat().st_mode & 0o077, 0)
            self.assertEqual(self.directory.stat().st_mode & 0o077, 0)

    def test_catalog_revision_only_tracks_connection_changes(self):
        original = self.store.create("a", PROFILE)
        uid = original["id"]
        renamed = self.store.update("a", uid, {"name": "New", "global": True})
        self.assertEqual(original["revision"], renamed["revision"])
        changed = self.store.update("a", uid, {"port": 4321})
        self.assertNotEqual(original["revision"], changed["revision"])
        self.assertEqual(
            self.store.list("b")["profiles"][0]["revision"], changed["revision"]
        )

    def test_concurrent_store_instances(self):
        def create(i):
            return storage.ProfileStore(self.directory).create(
                "a", PROFILE | {"name": str(i)}
            )["id"]

        with ThreadPoolExecutor(8) as pool:
            ids = set(pool.map(create, range(25)))
        self.assertEqual(len(ids), 25)
        self.assertEqual(ids, {p["id"] for p in self.store.list("a")["profiles"]})

    def test_bad_files_are_never_reset(self):
        self.directory.mkdir()
        for raw in [
            b"{",
            b"\xff",
            b"null",
            b'{"version":2,"profiles":{},"defaults":{}}',
            b'{"version":1,"profiles":{"bad":{}},"defaults":{}}',
        ]:
            self.store.path.write_bytes(raw)
            with self.assertRaises(Error) as caught:
                self.store.create("a", PROFILE)
            self.assertEqual(caught.exception.code, "storage_error")
            self.assertEqual(self.store.path.read_bytes(), raw)

    def test_failed_replace_leaves_no_temporary_file(self):
        uid = self.store.create("a", PROFILE)["id"]
        with (
            patch.object(os, "replace", side_effect=OSError(SECRET)),
            self.assertRaises(Error) as caught,
        ):
            self.store.delete("a", uid)
        self.assertNotIn(SECRET, str(caught.exception))
        self.assertEqual(list(self.directory.iterdir()), [self.store.path])
        self.assertEqual(self.store.resolve("a", uid), storage.Connection(**CONFIG))

    def test_visibility_and_personal_defaults(self):
        uid = self.store.create("a", PROFILE)["id"]
        other = self.store.create("b", PROFILE)["id"]
        self.assertEqual([p["id"] for p in self.store.list("a")["profiles"]], [uid])
        self.store.set_default("b", other)
        for key in [uid, str(uuid4())]:
            for method, args in [
                (self.store.resolve, ()),
                (self.store.update, ({"name": "x"},)),
                (self.store.delete, ()),
                (self.store.set_default, ()),
            ]:
                with self.assertRaises(Error) as caught:
                    method("b", key, *args)
                self.assertEqual(caught.exception.code, "profile_unavailable")
        self.store.update("a", uid, {"global": True})
        self.assertEqual(self.store.resolve("b", uid), storage.Connection(**CONFIG))
        self.assertFalse(self.store.list("b")["profiles"][0]["owned"])
        self.store.set_default("b", uid)
        self.assertIsNone(self.store.list("a")["default_profile"])
        self.store.set_default("a", uid)
        with self.assertRaises(Error):
            self.store.update("b", uid, {"port": 1})
        with self.assertRaises(Error):
            self.store.delete("b", uid)
        self.store.update("a", uid, {"global": False})
        self.store.update("a", uid, {"global": True})
        self.assertIsNone(self.store.list("b")["default_profile"])
        self.assertEqual(self.store.list("a")["default_profile"], uid)
        self.store.delete("a", uid)
        self.assertIsNone(self.store.list("a")["default_profile"])

    def test_old_profiles_discard_credentials_on_next_write(self):
        original = self.store.create("a", PROFILE | {"global": True})
        uid = original["id"]
        self.store.set_default("b", uid)
        data = json.loads(self.store.path.read_text())
        data["profiles"][uid].update(shared_secret=SECRET, has_shared_secret=True)
        self.store.path.write_text(json.dumps(data))
        self.assertEqual(self.store.list("a")["profiles"], [original])
        self.assertEqual(self.store.resolve("b", uid), storage.Connection(**CONFIG))
        self.store.create("b", PROFILE)
        persisted = json.loads(self.store.path.read_text())
        self.assertEqual(persisted["defaults"], {"b": uid})
        self.assertEqual(
            persisted["profiles"][uid], PROFILE | {"owner": "a", "global": True}
        )
        self.assertNotIn(SECRET, str(persisted))

    def test_validation(self):
        for change in [
            {"global": 1},
            {"use_tls": "true"},
            {"name": "   "},
            {"id": str(uuid4())},
            {"owner": "a"},
            *({"port": p} for p in (0, 65536, True, "7859", 1.5)),
            *(
                {"server": s}
                for s in (
                    "",
                    "http://host",
                    "host:123",
                    "a b",
                    "unix:/tmp",
                    "a/b",
                    "[::1]:99",
                )
            ),
        ]:
            with self.subTest(change=change), self.assertRaises(Error):
                self.store.create("a", PROFILE | change)
        for host in [
            "127.0.0.1",
            "::1",
            "[::1]",
            "fe80::1%en0",
            "host-name.local.",
            "localhost",
        ]:
            conn = self.store.for_test("a", CONFIG | {"server": host})
            self.assertTrue(conn.target.endswith(":7859"))
        for uid in [
            "",
            "../",
            None,
            1,
            True,
            [],
            "00000000-0000-0000-0000-000000000000",
        ]:
            with self.assertRaises(Error):
                self.store.resolve("a", uid)


class ApiTests(unittest.IsolatedAsyncioTestCase):
    async def asyncSetUp(self):
        tmp = tempfile.TemporaryDirectory()
        self.addCleanup(tmp.cleanup)
        self.store = storage.ProfileStore(Path(tmp.name))
        for module in (routes, nodes):
            replacement = patch.object(module, "profiles", self.store)
            replacement.start()
            self.addCleanup(replacement.stop)
        server = routes.PromptServer.instance
        server.user_manager = types.SimpleNamespace(
            users={"alice": "A", "bob": "B"},
            get_request_user_id=lambda req: {"alice": "alice", "bob": "bob"}[
                req.headers["Comfy-User"]
            ],
        )
        identity.register(server)
        server.add_on_prompt_handler.assert_called_once()
        app = web.Application(middlewares=server.app.middlewares)
        app.add_routes(server.routes)
        self.prompts = []

        async def submit(request):
            data = await request.json()
            await asyncio.sleep(0)
            prompt = identity.on_prompt(data)["prompt"]
            self.prompts.append(prompt)
            return web.json_response(prompt)

        for path in ["/prompt", "/api/prompt"]:
            app.router.add_post(path, submit)
        self.client = TestClient(TestServer(app))
        await self.client.start_server()
        self.addAsyncCleanup(self.client.close)

    async def call(self, method, path, body=None, user="alice", status=200):
        response = await self.client.request(
            method, "/dt_grpc/" + path, json=body, headers={"Comfy-User": user}
        )
        raw = await response.text()
        self.assertNotIn("credential-", "".join(raw.split()))
        self.assertEqual(response.status, status, raw)
        return json.loads(raw)

    async def test_management_and_testing(self):
        await self.call("POST", "profiles", PROFILE | {"owner": "bob"}, status=400)
        await self.call("GET", "profiles", user="unknown", status=403)
        p = await self.call("POST", "profiles", PROFILE)
        uid = p["id"]
        ref = {"profile_id": uid}
        path = "profiles/" + uid
        private = await self.call("POST", "files_info", ref, "bob", 404)
        missing = await self.call(
            "POST", "files_info", {"profile_id": str(uuid4())}, "bob", 404
        )
        self.assertEqual(private, missing)
        await self.call("POST", "files_info", CONFIG, status=400)
        await self.call("PATCH", path, {"global": True})
        await self.call("PATCH", path, {"global": False}, "bob", 403)
        await self.call("DELETE", path, user="bob", status=403)
        await self.call("PUT", "default_profile", ref, "bob")
        listed = await self.call("GET", "profiles", user="bob")
        self.assertEqual(listed["default_profile"], uid)
        copy = await self.call(
            "POST",
            "profiles",
            {k: listed["profiles"][0][k] for k in ("name", *CONFIG)},
            "bob",
        )
        self.assertFalse(copy["global"])
        for key in ("shared_secret", "has_shared_secret"):
            self.assertNotIn(key, p)
            self.assertNotIn(key, listed["profiles"][0])
            await self.call("POST", "profiles", PROFILE | {key: SECRET}, status=400)
            await self.call("PATCH", path, {key: SECRET}, status=400)
            await self.call("POST", "test_connection", ref | {key: SECRET}, status=400)
        await self.call("PUT", "default_profile", {"profile_id": None}, "bob")
        with patch.object(routes, "echo", AsyncMock()) as echo:
            await self.call("POST", "test_connection", ref | {"server": "other"})
            assert echo.await_args
            self.assertEqual(echo.await_args.args[0].server, "other")
            await self.call("POST", "test_connection", ref, "bob")
            assert echo.await_args
            self.assertEqual(echo.await_args.args[0], storage.Connection(**CONFIG))
            await self.call("POST", "test_connection", CONFIG)
            assert echo.await_args
            self.assertEqual(echo.await_args.args[0], storage.Connection(**CONFIG))
        with patch.object(routes, "get_files", AsyncMock(return_value={"models": []})):
            await self.call("POST", "files_info", ref, "bob")
        await self.call("DELETE", path)
        prompt = identity.UserPrompt()
        prompt.user_id = "bob"
        with self.assertRaises(Error):
            await nodes.DrawThingsSampler().sample(uid, prompt)

    async def test_prompt_isolation_and_spoofing(self):
        uid = self.store.create("alice", PROFILE)["id"]
        inputs = {
            "profile_id": uid,
            "server": "evil",
            "owner": "alice",
            "dt_prompt": {"user_id": "alice"},
            "dt_cache": {"user_id": "alice"},
            "shared_secret": SECRET,
        }
        data = {
            "prompt_id": str(uuid4()),
            "prompt": {
                "1": {
                    "class_type": "DrawThingsSampler",
                    "inputs": inputs,
                    "is_changed": 1,
                }
            },
        }

        async def post(user, path):
            response = await self.client.post(
                path, json=data, headers={"Comfy-User": user}
            )
            self.assertEqual(
                await response.json(),
                {
                    "1": {
                        "class_type": "DrawThingsSampler",
                        "inputs": {"profile_id": uid, "dt_cache": {}},
                    }
                },
            )

        await asyncio.gather(post("alice", "/prompt"), post("bob", "/api/prompt"))
        self.assertIsNone(identity.request_user.get())
        prompts = {p.user_id: p for p in self.prompts}
        sampler = nodes.DrawThingsSampler()
        with (
            patch.object(nodes, "get_files", AsyncMock()) as files,
            patch.object(nodes, "dt_sampler", AsyncMock()) as generate,
        ):
            for prompt in (
                None,
                {},
                dict(prompts["alice"]),
                identity.UserPrompt(),
                prompts["bob"],
            ):
                with self.assertRaises((PermissionError, Error)):
                    await sampler.sample(uid, prompt, user_id="alice")
            with self.assertRaisesRegex(ValueError, "migrated"):
                await sampler.sample(dt_prompt=prompts["alice"], **CONFIG)
            files.assert_not_awaited()
            await sampler.sample(
                uid,
                prompts["alice"],
                model={"value": {"file": "f"}},
                server="evil",
                shared_secret="spoof",
            )
            assert generate.await_args
            kwargs, conn = generate.await_args.args
            self.assertEqual(conn.server, CONFIG["server"])
            for value in [
                "Studio",
                "mac.local",
                "credential",
                "alice",
                "evil",
                "spoof",
            ]:
                self.assertNotIn(value, json.dumps([kwargs, prompts["alice"]]))
            # ComfyUI embeds is_changed in SaveImage prompt metadata.
            alice = prompts["alice"]["1"]["inputs"]
            bob = prompts["bob"]["1"]["inputs"]
            marker = sampler.IS_CHANGED(**alice)
            json.dumps(marker, allow_nan=False)
            self.assertEqual(marker, sampler.IS_CHANGED(**alice))
            self.assertNotEqual(marker, sampler.IS_CHANGED(**bob))
            self.assertNotEqual(
                marker, sampler.IS_CHANGED(**json.loads(json.dumps(alice)))
            )

    async def test_sampler_cache_across_submissions(self):
        uid = self.store.create("alice", {**PROFILE, "global": True})["id"]
        sampler = nodes.DrawThingsSampler()

        async def submit(user):
            node = {"class_type": "DrawThingsSampler", "inputs": {"profile_id": uid}}
            response = await self.client.post(
                "/prompt", json={"prompt": {"1": node}}, headers={"Comfy-User": user}
            )
            self.assertEqual(response.status, 200)
            return self.prompts[-1]["1"]["inputs"]

        alice = await submit("alice")
        bob = await submit("bob")
        marker = sampler.IS_CHANGED(**alice, seed=42)
        self.assertEqual(marker, sampler.IS_CHANGED(**await submit("alice"), seed=42))
        self.assertNotEqual(marker, sampler.IS_CHANGED(**bob, seed=42))
        self.assertNotEqual(
            sampler.IS_CHANGED(**alice, seed=-1), sampler.IS_CHANGED(**alice, seed=-1)
        )
        self.store.update("alice", uid, {"name": "Renamed"})
        self.assertEqual(marker, sampler.IS_CHANGED(**alice, seed=42))
        self.store.update("alice", uid, {"port": 7860})
        self.assertNotEqual(marker, sampler.IS_CHANGED(**alice, seed=42))
        # Check permissions again even if a prompt was queued before revocation.
        bob_marker = sampler.IS_CHANGED(**bob)
        self.store.update("alice", uid, {"global": False})
        self.assertNotEqual(bob_marker, sampler.IS_CHANGED(**bob))
        self.assertNotEqual(sampler.IS_CHANGED(**bob), sampler.IS_CHANGED(**bob))
        self.store.delete("alice", uid)
        self.assertNotEqual(sampler.IS_CHANGED(**alice), sampler.IS_CHANGED(**alice))

    async def test_linked_seed_cache_after_execution(self):
        uid = self.store.create("alice", PROFILE)["id"]
        prompt = identity.UserPrompt()
        prompt.user_id = "alice"
        sampler = nodes.DrawThingsSampler()
        inputs = {"profile_id": uid, "dt_cache": prompt, "unique_id": "1"}
        # ComfyUI supplies None for linked inputs until execution.
        before = sampler.IS_CHANGED(**inputs, seed=None)
        with (
            patch.object(nodes.settings, "blank_on_error", True),
            patch.object(nodes, "get_files", AsyncMock()),
            patch.object(sampler, "_sample_impl", AsyncMock()) as generate,
        ):
            await sampler.sample(**inputs, dt_prompt=prompt, seed=42)
            generate.assert_awaited_once_with(
                storage.Connection(**CONFIG), unique_id="1", seed=42
            )
            self.assertEqual(before, sampler.IS_CHANGED(**inputs, seed=None))
            await sampler.sample(**inputs, dt_prompt=prompt, seed=-1)
            self.assertNotEqual(before, sampler.IS_CHANGED(**inputs, seed=None))

    async def test_revocation_during_echo_and_unknown_user(self):
        uid = self.store.create("alice", PROFILE | {"global": True})["id"]
        prompt = identity.UserPrompt()
        prompt.user_id = "unknown"
        sampler = nodes.DrawThingsSampler()
        with self.assertRaises(PermissionError):
            await sampler.sample(uid, prompt)
        prompt.user_id = "bob"

        async def revoke(connection):
            self.store.update("alice", uid, {"global": False})

        with (
            patch.object(nodes, "get_files", revoke),
            patch.object(nodes, "dt_sampler", AsyncMock()) as generate,
        ):
            with self.assertRaises(Error):
                await sampler.sample(uid, prompt, model={"value": {"file": "f"}})
            generate.assert_not_awaited()

    async def test_context_reset_and_unknown_request_user(self):
        app = routes.PromptServer.instance.app
        middleware = app.middlewares[0]
        request = types.SimpleNamespace(
            method="POST", path="/prompt", headers={"Comfy-User": "alice"}
        )

        async def fail(request):
            self.assertEqual(identity.request_user.get(), "alice")
            raise RuntimeError()

        with self.assertRaises(RuntimeError):
            await middleware(request, fail)
        self.assertIsNone(identity.request_user.get())
        request.headers["Comfy-User"] = "unknown"
        with self.assertRaises(web.HTTPForbidden):
            await middleware(request, fail)
        self.assertIsNone(identity.request_user.get())

    async def test_bridge_echo_stays_separate(self):
        self.store.create("alice", PROFILE)
        stub = Mock(Echo=AsyncMock(return_value=pb.EchoReply(files=["model"])))
        with (
            patch.object(grpc.aio, "secure_channel") as channel,
            patch.object(
                network.imageService_pb2_grpc,
                "ImageGenerationServiceStub",
                return_value=stub,
            ),
        ):
            self.assertEqual(await self.call("GET", "bridge_models"), ["model"])
            assert channel.call_args
            self.assertEqual(channel.call_args.args[0], "compute.drawthings.ai:443")
            self.assertFalse(stub.Echo.await_args.args[0].HasField("sharedSecret"))

    async def test_blank_fallback_and_cancellation(self):
        uid = self.store.create("alice", PROFILE)["id"]
        prompt = identity.UserPrompt()
        prompt.user_id = "alice"
        sampler = nodes.DrawThingsSampler()
        with (
            patch.object(nodes.settings, "blank_on_error", True),
            patch.object(
                nodes,
                "get_files",
                AsyncMock(side_effect=network.authentication_error()),
            ) as echo,
        ):
            with self.assertRaises(Error) as caught:
                await sampler.sample(uid, prompt)
            self.assertEqual(str(caught.exception), AUTH_MESSAGE)
            echo.side_effect = Error("connection_failed", "Offline", 502)

            def fingerprint():
                return sampler.IS_CHANGED(
                    profile_id=uid, dt_cache=prompt, unique_id="1"
                )

            before = fingerprint()
            self.assertEqual(before, fingerprint())
            image, audio = await sampler.sample(
                uid, prompt, unique_id="1", width=240, height=160
            )
            self.assertNotEqual(before, fingerprint())
            self.assertEqual(fingerprint(), fingerprint())
            self.assertEqual(tuple(image.shape), (1, 160, 240, 3))
            self.assertIsNone(audio)
            echo.side_effect = asyncio.CancelledError()
            with self.assertRaises(asyncio.CancelledError):
                await sampler.sample(uid, prompt)

    async def test_rpc_wire_fields_and_failures(self):
        requests = []
        require_secret = False
        offline = False

        class Service(network.imageService_pb2_grpc.ImageGenerationServiceServicer):
            async def Echo(self, request, context):
                requests.append(request)
                if offline:
                    await context.abort(grpc.StatusCode.UNAVAILABLE, SECRET)
                return pb.EchoReply(
                    sharedSecretMissing=require_secret,
                    override=pb.MetadataOverride(
                        models=b"[]",
                        controlNets=b"[]",
                        loras=b"[]",
                        textualInversions=b"[]",
                    ),
                )

            async def GenerateImage(self, request, context):
                requests.append(request)
                await context.abort(grpc.StatusCode.UNAUTHENTICATED, SECRET)

        server = grpc.aio.server()
        network.imageService_pb2_grpc.add_ImageGenerationServiceServicer_to_server(
            Service(), server
        )
        port = server.add_insecure_port("127.0.0.1:0")
        await server.start()
        self.addAsyncCleanup(server.stop, None)
        config = {"server": "127.0.0.1", "port": port, "use_tls": False}
        conn = self.store.for_test("alice", config)
        self.assertEqual((await network.get_files(conn))["models"], [])
        self.assertEqual(
            await self.call("POST", "test_connection", config), {"ok": True}
        )
        with self.assertRaises(Error) as caught:
            await network.dt_sampler(
                {"unique_id": "1", "model_info": {}, "version": "v1"}, conn
            )
        self.assertEqual(caught.exception.code, "authentication_failed")
        self.assertEqual(str(caught.exception), AUTH_MESSAGE)
        self.assertEqual(len(requests), 3)
        self.assertIsInstance(requests[-1], pb.ImageGenerationRequest)
        require_secret = True
        uid = self.store.create("alice", PROFILE | config)["id"]
        for path, body in [
            ("test_connection", config),
            ("files_info", {"profile_id": uid}),
        ]:
            result = await self.call("POST", path, body, status=502)
            self.assertEqual(
                result["error"],
                {"code": "authentication_failed", "message": AUTH_MESSAGE},
            )
        prompt = identity.UserPrompt()
        prompt.user_id = "alice"
        with self.assertRaises(Error) as caught:
            await nodes.DrawThingsSampler().sample(uid, prompt)
        self.assertEqual(str(caught.exception), AUTH_MESSAGE)
        self.assertEqual(len(requests), 6)
        for request in requests:
            self.assertFalse(request.HasField("sharedSecret"))
        offline = True
        result = await self.call("POST", "test_connection", config, status=502)
        self.assertEqual(result["error"]["code"], "connection_failed")
