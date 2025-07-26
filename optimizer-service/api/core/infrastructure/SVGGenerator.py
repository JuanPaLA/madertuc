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
        self.stroke = None
        self.margin = 200
        self.scale = None

    def generate(self, pieces: List[Piece], result: Result, stroke: float, base_color: str, filled_margin: int) -> dict[str, str]:
        svg_collection = {}
        self.stroke = 1
        for panel in result.params.panels:
            panel_id = str(panel.id)
            panel_width = panel.width
            panel_height = panel.height

            piece_lookup: Dict[str, Piece] = {p.id: p for p in pieces}

            scale_x = DRAW_WIDTH / panel_width
            scale_y = DRAW_HEIGHT / panel_height
            scale = min(scale_x, scale_y)
            self.scale = scale
            
            svg = self.create_panel_container(panel_height, panel_width, scale)

            original_height = panel_height + filled_margin * 2
            self._draw_panel_height_dimension(
                svg,
                panel_height,
                filled_margin,
                original_height,
                panel_width
            )

            original_width = panel_width + filled_margin * 2
            self._draw_panel_width_dimension(
                svg,
                panel_width,
                filled_margin,
                original_width,
                panel_height
            )

            self._draw_corner_margin_guides(svg, panel_width, panel_height, filled_margin)

            self._draw_margin_zones(svg, panel_width, panel_height, filled_margin)

            self._draw_original_board_outline(svg, panel_width, panel_height, filled_margin)

            self._add_hatch_pattern(svg)

            self.render_panel(svg, panel_width, panel_height, self.stroke)

            # self._draw_panel_title( svg=svg,panel_id=panel.id,width=panel_width,height=panel_height,x=self.margin,  # left marginy=self.margin - 60,  # move header 60 units above panel, adjust as neededfont_size=140,  # big & visiblelabel="Placa Entera")

            used_in_panel = [u for u in result.used if u.panel.id == panel.id]
            unused_in_panel = [u for u in result.unused if u.panel.id == panel.id]

            for used in used_in_panel:
                piece = piece_lookup.get(used.item.id)
                pass
                self._draw_used_item(svg, used, piece, stroke, base_color)

            for idx, unused in enumerate(unused_in_panel, start=1):
                self._draw_unused_area(svg, unused, stroke, idx)

            svg_for_panel = self._prettify(svg)

            svg_collection[panel_id] = svg_for_panel

        return svg_collection

    def create_panel_container(self, panel_height, panel_width, scale):
        margin = self.margin
        svg = ElementTree.Element('svg', {
            'xmlns': "http://www.w3.org/2000/svg",
            'width': f"{(panel_width + 2 * margin) * scale}",
            'height': f"{(panel_height + 2 * margin) * scale}",
            'viewBox': f"0 0 {panel_width + 2 * margin} {panel_height + 2 * margin}",
            'preserveAspectRatio': "xMidYMid meet"
        })

        ElementTree.SubElement(svg, 'rect', {
            'x': "0",
            'y': "0",
            'width': str(panel_width + 2 * margin),
            'height': str(panel_height + 2 * margin),
            'fill': "none",
            'stroke': "none",
            'stroke-width': "4"
        })

        return svg

    def _draw_panel_title(
            self,
            svg,
            panel_id: str,
            width: float,
            height: float,
            x: float,
            y=int,  # 40 units above the panel
            font_size=50,  # adjust as needed for scale
            label="Placa Entera"  # or a custom label per panel
    ):
        title_text = f"{panel_id} de {int(width)} x {int(height)}  {label}"
        ElementTree.SubElement(svg, 'text', {
            'x': str(x),
            'y': str(y),
            'fill': 'black',
            'font-size': str(font_size),
            'font-family': 'Arial',
            'font-weight': 'bold'
        }).text = title_text

    def _draw_corner_margin_guides(self, svg, panel_width, panel_height, filled_margin):
        margin = self.margin
        dash_length = 100

        corners = [
            (margin, margin),  # Top-left
            (margin + panel_width, margin),  # Top-right
            (margin, margin + panel_height),  # Bottom-left
            (margin + panel_width, margin + panel_height)  # Bottom-right
        ]

        for (x, y) in corners:
            if x == margin:
                x2 = x - dash_length
            else:
                x2 = x + dash_length

            if y == margin:
                y2 = y - dash_length
            else:
                y2 = y + dash_length

            # Horizontal dashed line
            ElementTree.SubElement(svg, 'line', {
                'x1': str(x),
                'y1': str(y),
                'x2': str(x2),
                'y2': str(y),
                'stroke': 'tomato',
                'stroke-width': '4',
                'stroke-dasharray': '8,6'
            })

            # Vertical dashed line
            ElementTree.SubElement(svg, 'line', {
                'x1': str(x),
                'y1': str(y),
                'x2': str(x),
                'y2': str(y2),
                'stroke': 'tomato',
                'stroke-width': '4',
                'stroke-dasharray': '8,6'
            })

            # --- Draw "5" inside the angle ---
            offset = 30  # Try different values for your use-case
            if x == margin and y == margin:
                label_x = x - offset
                label_y = y - offset
                anchor = "end"
            elif x == margin + panel_width and y == margin:
                label_x = x + offset
                label_y = y - offset
                anchor = "start"
            elif x == margin and y == margin + panel_height:
                label_x = x - offset
                label_y = y + offset
                anchor = "end"
            elif x == margin + panel_width and y == margin + panel_height:
                label_x = x + offset
                label_y = y + offset
                anchor = "start"
            else:
                label_x, label_y = x, y
                anchor = "middle"

            ElementTree.SubElement(svg, 'text', {
                'x': str(label_x),
                'y': str(label_y),
                'fill': 'tomato',
                'font-size': '50',
                'font-family': 'Arial',
                'font-weight': 'bold',
                'text-anchor': anchor,
                'alignment-baseline': 'middle'
            }).text = "5"

    def render_panel(self, svg, width: float, height: float, board_border_stroke: float):
        margin = self.margin
        ElementTree.SubElement(svg, 'rect', {
            'x': str(margin),
            'y': str(margin),
            'width': str(width),
            'height': str(height),
            'fill': 'none',
            'stroke': 'black',
            'stroke-width': str(board_border_stroke)
        })

    def _draw_original_board_outline(self, svg, panel_width, panel_height, filled_margin):
        margin = self.margin
        x = margin - filled_margin
        y = margin - filled_margin
        width = panel_width + 2 * filled_margin
        height = panel_height + 2 * filled_margin
        ElementTree.SubElement(svg, 'rect', {
            'x': str(x),
            'y': str(y),
            'width': str(width),
            'height': str(height),
            'fill': 'none',
            'stroke': 'black',
            'stroke-width': '2',
        })


    def _draw_margin_zones(self, svg, panel_width, panel_height, filled_margin):
        margin = self.margin
        # Top margin
        ElementTree.SubElement(svg, 'rect', {
            'x': str(margin),
            'y': str(margin - filled_margin),
            'width': str(panel_width),
            'height': str(filled_margin),
            'fill': 'bisque',
            'stroke': 'none'
        })
        # Bottom margin
        ElementTree.SubElement(svg, 'rect', {
            'x': str(margin),
            'y': str(margin + panel_height),
            'width': str(panel_width),
            'height': str(filled_margin),
            'fill': 'bisque',
            'stroke': 'none'
        })
        # Left margin
        ElementTree.SubElement(svg, 'rect', {
            'x': str(margin - filled_margin),
            'y': str(margin),
            'width': str(filled_margin),
            'height': str(panel_height),
            'fill': 'bisque',
            'stroke': 'none'
        })
        # Right margin
        ElementTree.SubElement(svg, 'rect', {
            'x': str(margin + panel_width),
            'y': str(margin),
            'width': str(filled_margin),
            'height': str(panel_height),
            'fill': 'bisque',
            'stroke': 'none'
        })

    def _draw_panel_height_dimension(self, svg, panel_height, filled_margin, original_height, panel_width, font_size=90):
        margin = self.margin
        tail_length = 40  # Length of the horizontal ticks
        offset = 60  # How far outside the panel the dimension goes

        # x position: just outside the right edge
        x = margin + panel_width + offset
        y_top = margin
        y_bottom = margin + panel_height

        # Draw main vertical dimension line
        ElementTree.SubElement(svg, 'line', {
            'x1': str(x),
            'y1': str(y_top),
            'x2': str(x),
            'y2': str(y_bottom),
            'stroke': 'black',
            'stroke-width': '4'
        })

        # Draw tails at both ends
        ElementTree.SubElement(svg, 'line', {
            'x1': str(x - tail_length / 2),
            'y1': str(y_top),
            'x2': str(x + tail_length / 2),
            'y2': str(y_top),
            'stroke': 'black',
            'stroke-width': '4'
        })
        ElementTree.SubElement(svg, 'line', {
            'x1': str(x - tail_length / 2),
            'y1': str(y_bottom),
            'x2': str(x + tail_length / 2),
            'y2': str(y_bottom),
            'stroke': 'black',
            'stroke-width': '4'
        })

        # Rotated dimension text, positioned to the right
        cota_text = f" {int(original_height)} - {int(filled_margin * 2)} = {int(panel_height)}"
        text_gap = 65  # Space to the right of the vertical line
        text_x = x + text_gap
        text_y = y_top + panel_height / 2
        ElementTree.SubElement(svg, 'text', {
            'x': str(text_x),
            'y': str(text_y),
            'fill': 'black',
            'font-size': str(font_size),
            'font-family': 'Arial',
            'text-anchor': 'middle',
            'alignment-baseline': 'middle',
            'transform': f'rotate(+90 {text_x},{text_y})'
        }).text = cota_text

    def _draw_panel_width_dimension(self, svg, panel_width, filled_margin, original_width, panel_height, font_size=90):
        margin = self.margin
        tail_length = 40  # Length of the vertical ticks
        offset = 60  # How far outside the panel the dimension goes

        # y position: just outside the bottom edge
        y = margin + panel_height + offset
        x_left = margin
        x_right = margin + panel_width

        # Draw main horizontal dimension line
        ElementTree.SubElement(svg, 'line', {
            'x1': str(x_left),
            'y1': str(y),
            'x2': str(x_right),
            'y2': str(y),
            'stroke': 'black',
            'stroke-width': '4'
        })

        # Draw tails ("|") at both ends
        ElementTree.SubElement(svg, 'line', {
            'x1': str(x_left),
            'y1': str(y - tail_length / 2),
            'x2': str(x_left),
            'y2': str(y + tail_length / 2),
            'stroke': 'black',
            'stroke-width': '4'
        })
        ElementTree.SubElement(svg, 'line', {
            'x1': str(x_right),
            'y1': str(y - tail_length / 2),
            'x2': str(x_right),
            'y2': str(y + tail_length / 2),
            'stroke': 'black',
            'stroke-width': '4'
        })

        # Dimension text (centered below the line)
        cota_text = f"{int(panel_width)} + {int(filled_margin * 2)} = {int(original_width)}"
        text_x = x_left + panel_width / 2
        text_y = y + font_size + 10  # space below the line
        ElementTree.SubElement(svg, 'text', {
            'x': str(text_x),
            'y': str(text_y),
            'fill': 'black',
            'font-size': str(font_size),
            'font-family': 'Arial',
            'text-anchor': 'middle',
            'alignment-baseline': 'middle'
        }).text = cota_text

    def _draw_used_item(self, svg, used: Used, piece: Piece, stroke: float, color: str):
        x = used.x + self.margin
        y = used.y + self.margin
        width = used.item.height if used.rotate else used.item.width
        height = used.item.width if used.rotate else used.item.height

        ElementTree.SubElement(svg, 'rect', {
            'x': str(x),
            'y': str(y),
            'width': str(width),
            'height': str(height),
            'fill': 'transparent',
            'stroke': color,
            'stroke-width': str(self.stroke),
            'data-piece-id': str(piece.id),
            'data-used-id': str(used.item.id),
            'data-row-id': str(piece.rowId),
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
        label_x = used.x + 1 + self.margin
        label_y = used.y + 5 + self.margin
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
        x = used.x + self.margin
        y = used.y + self.margin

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

        # Height label — right center, rotated -90deg, with padding from right
        height_x_position = x + width - padding * 5  # Position near the right edge with padding
        ElementTree.SubElement(svg, 'text', {
            'x': str(height_x_position),
            'y': str(y + height / 2),  # Vertical center of the rectangle
            'fill': 'black',
            'font-size': str(font_size),
            'font-family': 'Arial',
            'font-weight': 'bold',
            'text-anchor': 'middle',
            'alignment-baseline': 'middle',
            'transform': f"rotate(-90 {height_x_position},{y + height / 2})",
            'class': 'dimension-label'
        }).text = f"{height:.2f}"

    def _draw_unused_area(self, svg, unused: Unused, stroke: float = 1.0, idx: int = None):
        x = unused.x + self.margin
        y = unused.y + self.margin
        stroke = self.stroke
        ElementTree.SubElement(svg, 'rect', {
            'x': str(x),
            'y': str(y),
            'width': str(unused.width),
            'height': str(unused.height),
            'fill': 'url(#diagonalHatch)',
            'stroke': 'black',
            'stroke-width': str(stroke),
            'data-unused-key': f"{str(unused.panel.id)}_{int(unused.x)}_{int(unused.y)}",
            'class': 'unused'
        })

        if idx is not None and unused.height > 30 and unused.width > 30:
            font_size = 30
            label_text = f"(s{idx})"
            padding = 6  # pixels of margin from the border

            # Bottom-right inside the rectangle
            label_x = x + unused.width - padding
            label_y = y + unused.height - padding

            ElementTree.SubElement(svg, 'text', {
                'x': str(label_x),
                'y': str(label_y),
                'fill': 'black',
                'font-size': str(font_size),
                'font-family': 'Arial',
                'font-weight': 'bold',
                'class': 'unused-label',
                'text-anchor': 'end',  # right-justify to x
                'alignment-baseline': 'baseline'  # baseline at y
                # You could use 'bottom' if you are sure of SVG 2 support
            }).text = label_text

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





