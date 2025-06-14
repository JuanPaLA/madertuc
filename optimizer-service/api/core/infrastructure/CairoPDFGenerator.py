import io
import cairo
from datetime import datetime

import cairosvg

from api.core.domain.OptimizationSettings import OptimizationSettings
from api.core.domain.PDFGenerator import PDFGenerator, OrderData, OptimizationData


class CairoPDFGenerator(PDFGenerator):
    A4_WIDTH = 595.28
    A4_HEIGHT = 841.89

    def generate(self, settings: OptimizationSettings, order: OrderData, optimization: OptimizationData) -> bytes:
        buffer = io.BytesIO()
        surface = cairo.PDFSurface(buffer, self.A4_WIDTH, self.A4_HEIGHT)
        context = cairo.Context(surface)

        self._render_pages(context, surface, order, settings, optimization)

        surface.finish()
        return buffer.getvalue()

    def _render_pages(self, ctx: cairo.Context, surface: cairo.PDFSurface, order: OrderData, settings: OptimizationSettings, optimization: OptimizationData) -> None:
        panel_ids = list(optimization.renders.keys())
        total_pages = len(panel_ids)

        for index, panel_id in enumerate(panel_ids):
            if index > 0:
                surface.show_page()

            page_number = index + 1
            self._render_header(ctx, order, page_number, total_pages, panel_id)
            self._render_panel(ctx, order, optimization, page_number, total_pages, panel_id)

    def _render_header(self, ctx: cairo.Context, order: OrderData, page: int, total_pages: int, panel_id: str):
        ctx.save()

        margin = 10
        left_width = self.A4_WIDTH * 0.69

        # Font setup
        ctx.set_source_rgb(0, 0, 0)
        ctx.select_font_face("Helvetica", cairo.FONT_SLANT_NORMAL, cairo.FONT_WEIGHT_NORMAL)
        ctx.set_font_size(9)

        company_lines = [
            "Lepton Sistemas",
            "Av. Cabildo 4447 Piso 2 Bs. As. Argentina - 5411-4702-6879",
            "E-mail: comercial@lepton.com.ar",
            f"{order.customer_name}"
        ]

        x = margin
        y = margin
        line_height = 12

        for i, line in enumerate(company_lines):
            if i == len(company_lines) - 1:
                ctx.set_font_size(11)
                ctx.select_font_face("Helvetica", cairo.FONT_SLANT_NORMAL, cairo.FONT_WEIGHT_BOLD)
            ctx.move_to(x, y + line_height * i)
            ctx.show_text(line)

        # Right block
        ctx.set_font_size(9)
        ctx.select_font_face("Helvetica", cairo.FONT_SLANT_NORMAL, cairo.FONT_WEIGHT_NORMAL)

        updated = order.updated_at if isinstance(order.updated_at, datetime) else datetime.now()
        date_str = "un dia" #""updated.strftime("%-d/%-m/%Y")
        time_str = "otro dia" #updated.strftime("%H:%M:%S")

        info_lines = [
            f"Fecha: {date_str}",
            panel_id[:32],
            f"Hoja: {page} / {total_pages}    {time_str}",
            f"Nro.: {order.id}"
        ]

        x_right = left_width + margin
        for i, line in enumerate(info_lines):
            ctx.move_to(x_right, y + line_height * i)
            ctx.show_text(line)

        ctx.restore()

    def _render_panel(self, ctx: cairo.Context, order: OrderData, optimization: OptimizationData, page: int, total_pages: int, panel_id: str):
        ctx.save()

        # Title
        ctx.set_font_size(12)
        ctx.select_font_face("Helvetica", cairo.FONT_SLANT_NORMAL, cairo.FONT_WEIGHT_BOLD)
        ctx.move_to(100, 80)
        panel_title = f"{page} de 2600 x 1830   Placa Entera"
        ctx.show_text(panel_title)

        # Render SVG (simplified: assumes it's inline SVG string)
        svg = optimization.renders.get(panel_id, "")
        if svg:
            try:
                #ctx.translate(10, 100)  # adjust as needed
                #cairo.ImageSurface.create_from_png(io.BytesIO(svg.encode("utf-8")))  # placeholder
                # Proper SVG rendering would require rsvg or librsvg bindings
                svg_bytes = svg.encode("utf-8")
                svg_pdf_bytes = cairosvg.svg2pdf(bytestring=svg_bytes)
            except Exception:
                ctx.move_to(100, 100)
                ctx.show_text("Error rendering SVG.")
        else:
            ctx.set_font_size(10)
            ctx.select_font_face("Helvetica", cairo.FONT_SLANT_NORMAL, cairo.FONT_WEIGHT_NORMAL)
            ctx.move_to(100, 100)
            ctx.show_text("No render available for this panel.")

        ctx.restore()
