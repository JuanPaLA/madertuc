from typing import Optional, Dict

from opcut.common import Result, result_to_json


class CalculateResponse:
    def __init__(self, optimization: Optional[Result], svgs: Dict[str, str]):
        self.optimization = optimization
        self.svgs = svgs  # Dictionary: panel_id -> SVG string

    def to_dict(self) -> Dict:
        """Return full serialized result with per-panel SVGs."""
        result = {'svg_by_panel': self.svgs}

        if self.optimization:
            result.update(result_to_json(self.optimization))

        return result

    def to_json_compatible(self) -> Dict:
        """Manually convert to JSON-compatible format (without using external deps)."""
        result = {'svg_by_panel': self.svgs}

        if not self.optimization:
            return result

        opt_dict = self.optimization._asdict()

        if opt_dict.get('params'):
            params = opt_dict['params']
            result['params'] = {
                'cut_width': params.cut_width,
                'min_initial_usage': params.min_initial_usage,
                'panels': [{
                    'id': panel.id,
                    'width': panel.width,
                    'height': panel.height
                } for panel in params.panels],
                'items': [{
                    'id': item.id,
                    'width': item.width,
                    'height': item.height,
                    'can_rotate': item.can_rotate
                } for item in params.items]
            }

        if opt_dict.get('used'):
            result['used'] = [{
                'panel': used.panel.id,
                'item': used.item.id,
                'x': used.x,
                'y': used.y,
                'rotate': used.rotate
            } for used in opt_dict['used']]

        if opt_dict.get('unused'):
            result['unused'] = [{
                'panel': unused.panel.id,
                'width': unused.width,
                'height': unused.height,
                'x': unused.x,
                'y': unused.y
            } for unused in opt_dict['unused']]

        if opt_dict.get('cuts') is not None:
            result['cuts'] = [cut.value for cut in opt_dict['cuts']] if opt_dict['cuts'] else None

        return result
