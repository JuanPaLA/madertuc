import json
from typing import Optional, List
from opcut import common
from opcut.calculate import calculate
from opcut.common import Panel, Params, Method, Result, params_to_json
from api.core.domain import OptimizationSettings, Piece
from api.core.domain.Optimizer import Optimizer
from api.core.infrastructure.ItemFactory import make_items_from_pieces

import logging

logging.basicConfig(level=logging.INFO)  # Or DEBUG, WARNING, etc.



class OpCutOptimizer(Optimizer):

    def calculate(self, settings: OptimizationSettings, pieces: List[Piece]) -> Optional[Result]:
        items = make_items_from_pieces(pieces)
        result = None
        max_panels = 100
        for attempt in range(1, max_panels):
            panel_width = settings.usable_width
            panel_height = settings.usable_height
            panels = [Panel(str(i + 1), width=panel_width, height=panel_height) for i in range(attempt)]
            params = Params(cut_width=settings.cut_width, items=items, min_initial_usage=False, panels=panels)
            try:
                result = calculate(method=Method.FORWARD_GREEDY, params=params)
                return result
            except common.UnresolvableError:
                logging.info(f"Attempt {attempt}: UnresolvableError, trying with more panels.")
                continue
            except Exception as e:
                logging.error(f"Error during calculation on attempt {attempt}: {type(e).__name__}: {e}", exc_info=True)
                if str(e) == "result is done":
                    logging.info(f"Attempt {attempt}: result is done, trying with more panels.")
                    logging.info(result)
                    continue
                logging.info(f"Unexpected error during calculation: {str(e)}")
                raise
        if result is None:
            raise common.UnresolvableError(f"Could not resolve with up to {max_panels} panels.")
        return result