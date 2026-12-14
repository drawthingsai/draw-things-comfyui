"""Top-level package for Draw Things for ComfyUI."""

__author__ = """kcjerrell"""
__version__ = "1.15.3"

from .src.util import CancelRequest, Settings

cancel_request = CancelRequest()
settings = Settings()

# Route registration and node imports depend on the instances above.
from .src import routes as routes  # noqa: E402
from .src.nodes import NODE_CLASS_MAPPINGS, NODE_DISPLAY_NAME_MAPPINGS  # noqa: E402

WEB_DIRECTORY = "./web/js"

__all__ = [
    "NODE_CLASS_MAPPINGS",
    "NODE_DISPLAY_NAME_MAPPINGS",
    "WEB_DIRECTORY",
]
