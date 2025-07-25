from dataclasses import dataclass
from typing import List, Set

from api.core.app.Calculate.CalculateResponse import CalculateResponse
from api.core.domain import Optimizer
from api.core.domain.OptimizationSettings import OptimizationSettings
from api.core.domain.Piece import Piece
from opcut.common import Unused
from opcut.common import Result, Unused, Panel
from typing import List, Set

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

        optimization = self.add_panel_margins_to_result(optimization, request.settings.filled_margin)

        images = self.generator.generate(
            pieces=request.pieces,
            result=optimization,
            stroke=request.settings.cut_width,
            base_color="black",
            filled_margin=request.settings.filled_margin
        )

        return CalculateResponse(optimization, images)

    @staticmethod
    def add_panel_margins_to_result(result: Result, filled_margin: float) -> Result:
        # Identify used panels
        used_panels: Set[str] = set()
        for used in result.used:
            used_panels.add(used.panel.id)
        for unused in result.unused:
            used_panels.add(unused.panel.id)

        extra_unused: List[Unused] = []

        for panel in result.params.panels:
            if panel.id not in used_panels:
                continue

            full_width = panel.width + 2 * filled_margin
            full_height = panel.height + 2 * filled_margin

            # Add top margin
            extra_unused.append(Unused(
                panel=panel,
                width=full_width,
                height=filled_margin,
                x=-filled_margin,
                y=-filled_margin
            ))

            # Add bottom margin
            extra_unused.append(Unused(
                panel=panel,
                width=full_width,
                height=filled_margin,
                x=-filled_margin,
                y=panel.height
            ))

            # Add left margin
            extra_unused.append(Unused(
                panel=panel,
                width=filled_margin,
                height=panel.height,
                x=-filled_margin,
                y=0
            ))

            # Add right margin
            extra_unused.append(Unused(
                panel=panel,
                width=filled_margin,
                height=panel.height,
                x=panel.width,
                y=0
            ))

        # Append the calculated margins to the existing unused list
        return result._replace(unused=result.unused + extra_unused)

