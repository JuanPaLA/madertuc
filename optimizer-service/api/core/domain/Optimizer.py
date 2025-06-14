from abc import ABC, abstractmethod
from typing import Optional, List

from opcut.common import Result

from api.core.domain import OptimizationSettings, Piece


class Optimizer(ABC):
    @abstractmethod
    def calculate(self, settings: OptimizationSettings, pieces: List[Piece]) -> Optional[Result]:
        pass
