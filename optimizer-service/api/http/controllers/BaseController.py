import json
from dataclasses import asdict
from datetime import datetime
from enum import Enum
from typing import Callable

from flask import Flask

from api.core.Core import Core


def serialize(obj):
    if isinstance(obj, Enum):
        return obj.value
    elif isinstance(obj, datetime):
        return obj.isoformat()
    return str(obj)


class BaseController:
    def __init__(self, app: Flask, core: Core, resource: str):
        self.app = app
        self.core = core
        self.resource = resource
        self.setup_routes()

    def setup_routes(self):
        raise NotImplementedError("Derived classes must implement setup_routes method")

    def add_route(self, endpoint: str, view_func: Callable, methods: list):
        route = f"/{self.resource}/{endpoint}"
        self.app.add_url_rule(route, view_func=view_func, methods=methods)

    def serialize_response(self, response_obj):
        response_dict = asdict(response_obj)
        return json.dumps(response_dict, default=serialize)