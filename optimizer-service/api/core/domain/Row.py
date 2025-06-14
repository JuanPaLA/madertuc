from dataclasses import dataclass
from typing import List, Optional, Dict

from api.core.domain.Piece import Border, Grain, EdgeBanding, Edge


@dataclass(frozen=True)
class Row:
    id: int
    row_id: int
    order_id: int
    base: int
    height: int
    quantity: int
    borders: List[Border]
    grain: Grain
    comments: str

    @property
    def can_rotate(self) -> bool:
        return self.grain == Grain.FREE

    @staticmethod
    def from_dict(data: Dict) -> 'Row':
        # Parse borders from edgeBandings map
        edge_bandings = data.get("edgeBandings", {})
        borders = []
        for edge_str, banding_str in edge_bandings.items():
            edge = Edge.from_string(edge_str)
            if edge is None:
                continue
            banding = EdgeBanding.from_string(banding_str)
            borders.append(Border(edge=edge, edge_banding=banding))

        return Row(
            id=data["id"],
            row_id=data["rowId"],
            order_id=data["orderId"],
            base=data.get("base", 0),
            height=data.get("height", 0),
            quantity=data["quantity"],
            borders=borders,
            grain=Grain.from_string(data["grain"]),
            comments=data.get("comments", "")
        )
