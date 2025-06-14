from dataclasses import is_dataclass, asdict
from enum import Enum
from json import JSONEncoder
from typing import NamedTuple


class CustomJSONEncoder(JSONEncoder):
    def default(self, obj):
        # Handle dataclasses
        if is_dataclass(obj):
            return asdict(obj)

        # Handle NamedTuples
        elif isinstance(obj, NamedTuple):
            return {key: self.default(value) for key, value in obj._asdict().items()}

        # Handle Enums
        elif isinstance(obj, Enum):
            return obj.value

        # Try to convert object to dict if it has __dict__
        elif hasattr(obj, "__dict__"):
            return obj.__dict__

        # Handle any other non-built-in types that have __dict__
        elif hasattr(obj, "__dict__"):
            return obj.__dict__

        # Let the base class default method raise the TypeError
        return super().default(obj)