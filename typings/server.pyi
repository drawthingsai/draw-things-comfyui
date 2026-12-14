from collections.abc import Callable
from typing import ClassVar

from aiohttp.web import Application, Request, RouteTableDef

class UserManager:
    users: dict[str, str]
    def get_request_user_id(self, request: Request) -> str: ...

class PromptServer:
    instance: ClassVar[PromptServer]
    routes: RouteTableDef
    user_manager: UserManager
    app: Application
    def add_on_prompt_handler(self, handler: Callable) -> None: ...
