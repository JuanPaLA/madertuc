from functools import wraps
from flask import Response
import json
from dataclasses import asdict, is_dataclass

from api.http.controllers.BaseController import serialize


def serialize_response(fn):
    @wraps(fn)
    def wrapper(*args, **kwargs):
        result = fn(*args, **kwargs)
        try:
            if is_dataclass(result):
                serialized = json.dumps(asdict(result), default=serialize)
            elif isinstance(result, dict):
                serialized = json.dumps(result, default=serialize)
            else:
                serialized = json.dumps(result, default=serialize)

            return Response(serialized, mimetype='application/json')
        except Exception as e:
            return Response(f'{{"error": "Serialization failed", "details": "{str(e)}"}}',
                            status=500, mimetype='application/json')
    return wrapper
