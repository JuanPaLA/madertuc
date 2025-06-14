from flask import Flask, request, jsonify, Response

from api.core import Core
from api.core.app.Calculate.Calculate import CalculateRequest
from api.core.domain.OptimizationSettings import OptimizationSettings
from api.core.domain.PDFGenerator import OrderData, OptimizationData
from api.core.domain.Piece import Piece
from api.http.controllers.BaseController import BaseController


class OptimizeController(BaseController):
    def __init__(self, app: Flask, core: Core):
        super().__init__(app, core, resource="api/v1/optimize/madertuc")

    def setup_routes(self):
        self.add_route('/calculate', self.handle_optimize_calculate, ['POST'])
        self.add_route('/generate', self.handle_generate_pdf, ['POST'])
        self.add_route('/ping', self.handle_ping, ['GET'])

    def handle_ping(self):
        return jsonify({"message": "pong"})

    def handle_generate_pdf(self):
        payload = request.get_json()
        print("Received payload for /calculate:")

        settings_data = payload.get("settings", {})
        width = settings_data.get("width", 0)
        height = settings_data.get("height", 0)
        cut_width = settings_data.get("cut_width", 2)
        settings = OptimizationSettings(width=width, height=height, cutting_edge=cut_width)

        order_data = payload.get("order_data", {})
        order = OrderData.from_dict(order_data)

        optimization_data = payload.get("optimization_data", {})
        optimization = OptimizationData.from_dict(optimization_data)

        pdf_bytes = self.core.pdf_generator().generate(settings, order, optimization)

        return Response(
            pdf_bytes,
            content_type='application/pdf',
            headers={"Content-Disposition": "attachment; filename   =order.pdf"}
        )

    def handle_optimize_calculate(self):
        payload = request.get_json()

        settings_data = payload.get("settings", {})
        items_data = payload.get("items", {})
        pieces = [Piece.from_dict(item) for item in items_data]

        width = settings_data.get("width", 0)
        height = settings_data.get("height", 0)
        cut_width = settings_data.get("cut_width", 2)

        settings = OptimizationSettings(width=width, height=height, cutting_edge=cut_width)
        request_ = CalculateRequest(settings, pieces)

        response = self.core.calculate().execute(request_)  # Expected to be a CalculateResponse instance

        # Use the method that includes render
        result_dict = response.to_dict()  # or response.to_json_compatible()

        return jsonify(result_dict)

