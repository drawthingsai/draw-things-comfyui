from typing import ClassVar

from aiohttp.web import RouteTableDef

class PromptServer:
    instance: ClassVar[PromptServer]
    routes: RouteTableDef
