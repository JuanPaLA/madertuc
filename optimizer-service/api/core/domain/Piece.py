from enum import Enum
from typing import List, Optional, NamedTuple


class EdgeBanding(str, Enum):
    GRUESO = "grueso"
    FINO = "fino"
    NONE = "none"

    @classmethod
    def from_string(cls, value: Optional[str]) -> Optional['EdgeBanding']:
        if value is None:
            return cls.NONE
        value = value.lower()
        return {
            "grueso": cls.GRUESO,
            "fino": cls.FINO,
        }.get(value, cls.NONE)


class Edge(str, Enum):
    TOP = "top"
    BOTTOM = "bottom"
    LEFT = "left"
    RIGHT = "right"

    @classmethod
    def from_string(cls, value: str) -> Optional['Edge']:
        return {
            "top": cls.TOP,
            "bottom": cls.BOTTOM,
            "left": cls.LEFT,
            "right": cls.RIGHT,
        }.get(value.lower())


class Border(NamedTuple):
    edge: Edge
    edge_banding: EdgeBanding


class Grain(str, Enum):
    FIXED = "fixed"
    FREE = "free"

    @classmethod
    def from_string(cls, value: str) -> 'Grain':
        if value is None:
            return cls.FREE
        return {
            "fija": cls.FIXED,
            "fixed": cls.FIXED,
        }.get(value.lower(), cls.FREE)


class Piece(NamedTuple):
    id: str
    rowId: int
    width: float
    height: float
    can_rotate: bool
    borders: List[Border]

    def get_batch_id(self) -> str:
        parts = self.id.split('-')
        if len(parts) >= 3:
            return parts[1]  # middle segment

    @classmethod
    def from_dict(cls, item: dict) -> 'Piece':
        borders = [
            Border(
                edge=Edge.from_string(b["edge"]),
                edge_banding=EdgeBanding.from_string(b["edgeBanding"])
            )
            for b in item.get("borders", [])
        ]
        return cls(
            id=item["id"],
            rowId=item["rowId"],
            width=item["width"],
            height=item["height"],
            can_rotate=item["can_rotate"],
            borders=borders
        )
