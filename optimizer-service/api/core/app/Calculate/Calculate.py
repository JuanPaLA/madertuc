from dataclasses import dataclass
from typing import List

from api.core.app.Calculate.CalculateResponse import CalculateResponse
from api.core.domain import Optimizer
from api.core.domain.OptimizationSettings import OptimizationSettings
from api.core.domain.Piece import Piece


@dataclass
class CalculateRequest:
    def __init__(self, settings: OptimizationSettings, pieces: List[Piece]):
        self.settings = settings
        self.pieces = pieces


class Calculate:
    def __init__(self, optimizer: Optimizer, generator):
        self.optimizer = optimizer
        self.generator = generator

    def execute(self, request: CalculateRequest) -> CalculateResponse:
        optimization = self.optimizer.calculate(request.settings, request.pieces)

        images = self.generator.generate(
            pieces=request.pieces,
            result=optimization,
            stroke=request.settings.cut_width,
            base_color="black",
            filled_margin=request.settings.margin
        )

        return CalculateResponse(optimization, images)
