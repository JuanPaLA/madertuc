from typing import Dict, List
from xml.dom import minidom
import xml.etree.ElementTree as ElementTree
from opcut.common import Result, Used, Unused

from api.core.domain.Piece import Piece, EdgeBanding
from api.core.infrastructure.Emphasis import Emphasis

MM_TO_PT = 72 / 25.4
A4_WIDTH_PT = 210 * MM_TO_PT
A4_HEIGHT_PT = 297 * MM_TO_PT
DRAW_WIDTH = A4_WIDTH_PT * 1.0 #0.7
DRAW_HEIGHT = A4_HEIGHT_PT * 1.0 #0.7


class SVGGenerator:
    def __init__(self):
        self.scale = None

    def generate(self, pieces: List[Piece], result: Result, stroke: float, base_color: str) -> dict[str, str]:
        svg_collection = {}

        for panel in result.params.panels:
            panel_id = str(panel.id)
            panel_width = panel.width
            panel_height = panel.height

            piece_lookup: Dict[str, Piece] = {p.rowId: p for p in pieces}

            scale_x = DRAW_WIDTH / panel_width
            scale_y = DRAW_HEIGHT / panel_height
            scale = min(scale_x, scale_y)
            self.scale = scale
            
            svg = self.createSVGContainerFromPanel(panel_height, panel_width, scale)

            self._add_hatch_pattern(svg)

            self._render_board(svg, panel_width, panel_height, stroke)

            used_in_panel = [u for u in result.used if u.panel.id == panel.id]
            unused_in_panel = [u for u in result.unused if u.panel.id == panel.id]

            for used in used_in_panel:
                piece = piece_lookup.get(used.item.id)
                self._draw_used_item(svg, used, piece, stroke, base_color)

            for unused in unused_in_panel:
                self._draw_unused_area(svg, unused)

            svg_for_panel = self._prettify(svg)

            svg_collection[panel_id] = svg_for_panel

        return svg_collection

    def createSVGContainerFromPanel(self, panel_height, panel_width, scale):
        svg = ElementTree.Element('svg', {
            'xmlns': "http://www.w3.org/2000/svg",
            'width': f"{panel_width * scale}",
            'height': f"{panel_height * scale + 30}",  # Add margin for title
            'viewBox': f"0 -30 {panel_width} {panel_height + 30}",  # Shift viewBox
            'preserveAspectRatio': "xMidYMid meet"
        })
        return svg

    def _draw_panel_title(self, svg, panel_id: int, width: float, height: float,
                          x: float = 0, y: float = -20, font_size: int = 124,
                          label: str = "Placa Entera"):
        title_text = f"{panel_id} de {int(width)} x {int(height)}  {label}"
        ElementTree.SubElement(svg, 'text', {
            'x': str(x),
            'y': str(y),
            'fill': 'black',
            'font-size': str(font_size),
            'font-family': 'Arial',
            'font-weight': 'bold'
        }).text = title_text

    def _render_board(self, svg, width: float, height: float, board_border_stroke: float):
        ElementTree.SubElement(svg, 'rect', {
            'x': "0",
            'y': "0",
            'width': str(width),
            'height': str(height),
            'fill': 'none',
            'stroke': 'black',
            'stroke-width': str(board_border_stroke)
        })

    def _draw_used_item(self, svg, used: Used, piece: Piece, stroke: float, color: str):
        x = used.x
        y = used.y
        width = used.item.height if used.rotate else used.item.width
        height = used.item.width if used.rotate else used.item.height

        ElementTree.SubElement(svg, 'rect', {
            'x': str(x),
            'y': str(y),
            'width': str(width),
            'height': str(height),
            'fill': 'none',
            'stroke': color,
            'stroke-width': str(stroke),
            'data-piece-id': str(piece.rowId),
            'data-used-id': str(used.item.id),
            'data-rotated': str(used.rotate).lower(),
            'class': 'used'
        })

        self._label_used_item_id(svg, used, piece)

        self._label_used_item_dimensions(svg, used)

        if piece and piece.borders:
            for border in piece.borders:
                banding = border.edge_banding

                # Use physical thickness in mm
                BAND_THICKNESS_MM = {
                    EdgeBanding.FINO: 20.0,
                    EdgeBanding.GRUESO: 20.0,
                    EdgeBanding.NONE: 0.0
                }

                # Get scaled thickness
                thickness_mm = BAND_THICKNESS_MM.get(banding, 0.0)
                scaled_stroke = thickness_mm * self.scale  # << You need to store `self.scale`

                BANDING_COLOR_MAP: dict[EdgeBanding, str] = {
                    EdgeBanding.FINO: 'blue',
                    EdgeBanding.GRUESO: 'red',
                    EdgeBanding.NONE: 'gray'
                }

                stroke_color = BANDING_COLOR_MAP.get(banding, 'gray')

                style = {
                    'stroke': stroke_color,
                    'stroke-width': str(scaled_stroke),
                }

                half_stroke = scaled_stroke / 2  # offset inward, visually

                if border.edge == border.edge.TOP:
                    x1, y1, x2, y2 = x, y + half_stroke, x + width, y + half_stroke
                elif border.edge == border.edge.BOTTOM:
                    x1, y1, x2, y2 = x, y + height - half_stroke, x + width, y + height - half_stroke
                elif border.edge == border.edge.LEFT:
                    x1, y1, x2, y2 = x + half_stroke, y, x + half_stroke, y + height
                elif border.edge == border.edge.RIGHT:
                    x1, y1, x2, y2 = x + width - half_stroke, y, x + width - half_stroke, y + height
                else:
                    continue

                ElementTree.SubElement(svg, 'line', {
                    'x1': str(x1),
                    'y1': str(y1),
                    'x2': str(x2),
                    'y2': str(y2),
                    **style
                })

    def _label_used_item_id(self, svg, used: Used, piece: Piece):
        label_x = used.x + 1
        label_y = used.y + 5
        row_id = f"({piece.rowId})"

        font_size = self.get_font_scale(piece)

        ElementTree.SubElement(svg, 'text', {
            'x': str(label_x),
            'y': str(label_y),
            'fill': 'black',
            'font-size': str(font_size),
            'font-family': 'Arial',
            'text-anchor': 'start',
            'alignment-baseline': 'hanging',
            'class': 'used-label'
        }).text = row_id

    def _label_used_item_dimensions(self, svg, used: Used, padding: float = 4.0):
        width = used.item.height if used.rotate else used.item.width
        height = used.item.width if used.rotate else used.item.height
        x = used.x
        y = used.y

        font_size = max(40, int(min(width, height) / 10))

        ElementTree.SubElement(svg, 'text', {
            'x': str(x + width / 2),
            'y': str(y + height - padding),
            'fill': 'black',
            'font-size': str(font_size),
            'font-family': 'Arial',
            'font-weight': 'bold',
            'text-anchor': 'middle',
            'alignment-baseline': 'baseline',
            'class': 'dimension-label'
        }).text = f"{width:.2f}"

        # Height label — left center, rotated, with padding from left
        height_x_position = x + width - padding*5  # Position near the right edge with padding
        ElementTree.SubElement(svg, 'text', {
            'x': str(height_x_position),
            'y': str(y + height / 2),  # Vertical center of the rectangle
            'fill': 'black',
            'font-size': str(font_size),
            'font-family': 'Arial',
            'font-weight': 'bold',
            'text-anchor': 'middle',
            'alignment-baseline': 'middle',
            'transform': f"rotate(-90 {height_x_position},{y + height / 2})",  # Rotate around the right side position
            'class': 'dimension-label'
        }).text = f"{height:.2f}"

    def _draw_unused_area(self, svg, unused: Unused, stroke: float = 1.0):
        ElementTree.SubElement(svg, 'rect', {
            'x': str(unused.x),
            'y': str(unused.y),
            'width': str(unused.width),
            'height': str(unused.height),
            'fill': 'url(#diagonalHatch)',
            'stroke': 'black',
            'stroke-width': str(stroke),
        })

    def _add_hatch_pattern(self, svg):
        defs = ElementTree.SubElement(svg, 'defs')
        pattern = ElementTree.SubElement(defs, 'pattern', {
            'id': 'diagonalHatch',
            'patternUnits': 'userSpaceOnUse',
            'width': '12',  # spacing between lines
            'height': '12',
            'patternTransform': 'rotate(45)',
            'fill': 'black'
        })
        ElementTree.SubElement(pattern, 'line', {
            'x1': '0',
            'y1': '0',
            'x2': '0',
            'y2': '12',
            'stroke': 'black',
            'stroke-width': '0.7'
        })

    def _prettify(self, elem) -> str:
        rough_string = ElementTree.tostring(elem, 'utf-8')
        reparsed = minidom.parseString(rough_string)
        return reparsed.toprettyxml(indent="  ")

    def get_font_scale(self, piece: Piece, emphasis: Emphasis = Emphasis.NORMAL) -> float:
        EMPHASIS_MULTIPLIERS = {
            Emphasis.NORMAL: 1.0,
            Emphasis.BIGGER: 1.6,
        }

        min_side = min(piece.width, piece.height)

        # Clamp side range
        min_dim = 100
        max_dim = 2600
        clamped_side = max(min_dim, min(min_side, max_dim))

        # Map side length to font size (14pt to 42pt)
        min_font = 30
        max_font = 42
        font_size = min_font + (clamped_side - min_dim) * (max_font - min_font) / (max_dim - min_dim)

        return font_size * EMPHASIS_MULTIPLIERS[emphasis]





