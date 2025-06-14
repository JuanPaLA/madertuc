from typing import List

from opcut.common import Item

from api.core.domain.Piece import Piece


def make_items_from_pieces(pieces: List[Piece]) -> List[Item]:
    return [Item(id=p.rowId, width=p.width, height=p.height, can_rotate=p.can_rotate) for p in pieces]
