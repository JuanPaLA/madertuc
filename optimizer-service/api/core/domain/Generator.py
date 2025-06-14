from abc import ABC, abstractmethod
from typing import List

from opcut.common import Result

from api.core.domain.Piece import Piece


class Generator(ABC):
    @abstractmethod
    def generate(self, pieces: List[Piece], result: Result, cut_stroke: float = 1.0, cut_color: str = "red") -> dict[
        str, str]:
        pass
