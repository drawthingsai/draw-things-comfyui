from contextvars import ContextVar

from aiohttp import web
from server import PromptServer  # pyright: ignore[reportMissingModuleSource]

from .profiles import ProfileError, validate_user

request_user: ContextVar[str | None] = ContextVar("dt_request_user", default=None)
LEGACY_FIELDS = {
    "server",
    "port",
    "use_tls",
    "shared_secret",
    "sharedSecret",
    "has_shared_secret",
    "owner",
    "user_id",
    "dt_prompt",
    "dt_cache",
}


class UserPrompt(dict):
    user_id: str


def execution_identity(prompt):
    if not isinstance(prompt, UserPrompt):
        raise PermissionError("Unable to determine the submitting user.")
    user = validate_user(getattr(prompt, "user_id", None))
    if user not in PromptServer.instance.user_manager.users:
        raise PermissionError("Unable to determine the submitting user.")
    return user


def request_identity(server, request):
    try:
        return validate_user(server.user_manager.get_request_user_id(request))
    except KeyError:
        raise ProfileError("invalid_user", "Unknown ComfyUI user.", 403) from None


def on_prompt(data):
    user = request_user.get()
    prompt = data.get("prompt")
    if user is not None and isinstance(prompt, dict):
        wrapped = UserPrompt(prompt)
        wrapped.user_id = user
        for node in wrapped.values():
            if isinstance(node, dict) and node.get("class_type") == "DrawThingsSampler":
                # ComfyUI trusts a precomputed fingerprint before calling IS_CHANGED.
                node.pop("is_changed", None)
                inputs = node.get("inputs")
                if isinstance(inputs, dict):
                    for key in LEGACY_FIELDS:
                        inputs.pop(key, None)
                    inputs.setdefault("profile_id", "")
                    # IS_CHANGED gets no PROMPT. Pass only the trusted attribute
                    # in a hidden input that serializes to an empty JSON object.
                    context = UserPrompt()
                    context.user_id = user
                    inputs["dt_cache"] = context
        data["prompt"] = wrapped
    return data


def register(server):
    if getattr(server, "_draw_things_identity", False):
        return

    @web.middleware
    async def identify_user(request, handler):
        if request.method != "POST" or request.path not in ("/prompt", "/api/prompt"):
            return await handler(request)
        try:
            user = request_identity(server, request)
        except ProfileError:
            raise web.HTTPForbidden() from None
        token = request_user.set(user)
        try:
            return await handler(request)
        finally:
            request_user.reset(token)

    server.app.middlewares.append(identify_user)
    server.add_on_prompt_handler(on_prompt)
    server._draw_things_identity = True
