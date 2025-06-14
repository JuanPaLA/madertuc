from svglib.svglib import svg2rlg
from reportlab.graphics import renderPDF
from reportlab.pdfgen import canvas
from io import BytesIO
from api.core.domain.OptimizationSettings import OptimizationSettings
from api.core.domain.PDFGenerator import PDFGenerator, OrderData, OptimizationData
import datetime as dt

class ReportLabPDFGenerator(PDFGenerator):
    A4_WIDTH = 595.28
    A4_HEIGHT = 841.89

    def generate(self, settings: OptimizationSettings, order: OrderData, optimization: OptimizationData) -> bytes:
        buffer = BytesIO()
        pdf = canvas.Canvas(buffer, pagesize=(self.A4_WIDTH, self.A4_HEIGHT))

        panel_ids = list(optimization.renders.keys())
        total_pages = len(panel_ids)

        for index, panel_id in enumerate(panel_ids):
            if index > 0:
                pdf.showPage()

            self._render_header(pdf, order, index + 1, total_pages, panel_id)
            self._render_panel(pdf, optimization, panel_id)

        pdf.save()
        return buffer.getvalue()

    def _render_header(self, pdf: canvas.Canvas, order: OrderData, page: int, total_pages: int, panel_id: str):
        pdf.setFont("Helvetica-Bold", 10)
        pdf.drawString(20, self.A4_HEIGHT - 30, "Lepton Sistemas")
        pdf.setFont("Helvetica", 8)
        pdf.drawString(20, self.A4_HEIGHT - 45, "Av. Cabildo 4447 Piso 2 Bs. As. Argentina - 5411-4702-6879")
        pdf.drawString(20, self.A4_HEIGHT - 60, "E-mail: comercial@lepton.com.ar")
        pdf.drawString(20, self.A4_HEIGHT - 75, f"{order.customer_name}")

        updated = order.updated_at if isinstance(order.updated_at, dt.datetime) else dt.datetime.now()
        date_str = updated.strftime("%d/%m/%Y")
        time_str = updated.strftime("%H:%M:%S")

        pdf.drawString(420, self.A4_HEIGHT - 30, f"Fecha: {date_str}")
        pdf.drawString(420, self.A4_HEIGHT - 45, panel_id[:32])
        pdf.drawString(420, self.A4_HEIGHT - 60, f"Hoja: {page} / {total_pages}    {time_str}")
        pdf.drawString(420, self.A4_HEIGHT - 75, f"Nro.: {order.id}")

    def _render_panel(self, pdf: canvas.Canvas, optimization: OptimizationData, panel_id: str):
        svg_str = optimization.renders.get(panel_id, "")
        if not svg_str:
            pdf.setFont("Helvetica", 10)
            pdf.drawString(100, 100, "No render available for this panel.")
            return

        try:
            temp_svg = BytesIO(svg_str.encode("utf-8"))
            drawing = svg2rlg(temp_svg)
            renderPDF.draw(drawing, pdf, 10, 150)  # adjust position
        except Exception as e:
            pdf.setFont("Helvetica", 10)
            pdf.drawString(100, 100, f"Error rendering SVG: {str(e)}")
