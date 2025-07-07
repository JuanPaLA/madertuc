from typing import Optional, List
from opcut import common
from opcut.calculate import calculate
from opcut.common import Panel, Params, Method, Result
from api.core.domain import OptimizationSettings, Piece
from api.core.domain.Optimizer import Optimizer
from api.core.infrastructure.ItemFactory import make_items_from_pieces


class OpCutOptimizer(Optimizer):

    def calculate(self, settings: OptimizationSettings, pieces: List[Piece]) -> Optional[Result]:
        items = make_items_from_pieces(pieces)
        for attempt in range(1, 11):  # Try from 1 up to 10 panels
            panels = [Panel(str(i + 1), width=settings.width, height=settings.height) for i in range(attempt)]
            params = Params(cut_width=0.3, items=items, min_initial_usage=True, panels=panels)

            try:
                result = calculate(Method.FORWARD_GREEDY_NATIVE, params=params)
                return result
            except common.UnresolvableError:
                # Continue to next attempt with more panels
                continue
            except Exception as e:
                print(f"Unexpected error during calculation: {str(e)}")
                raise

        raise common.UnresolvableError("Could not resolve with up to 10 panels.")
