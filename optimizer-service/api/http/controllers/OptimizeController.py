from api.core import Core
from api.core.app.Calculate.Calculate import CalculateRequest
from api.core.domain.OptimizationSettings import OptimizationSettings
from api.core.domain.Piece import Piece
from api.http.controllers.BaseController import BaseController
from flask import Flask, request, jsonify


class OptimizeController(BaseController):
    def __init__(self, app: Flask, core: Core):
        super().__init__(app, core, resource="api/v1/optimize/madertuc")

    def setup_routes(self):
        self.add_route('/calculate', self.handle_optimize_calculate, ['POST'])
        self.add_route('/ping', self.handle_ping, ['GET'])

    def handle_ping(self):
        return jsonify({"message": "pong"})

    def handle_optimize_calculate(self):
        payload = request.get_json()

        settings_data = payload.get("settings", {})
        items_data = payload.get("items", {})
        pieces = [Piece.from_dict(item) for item in items_data]

        width = settings_data.get("width", 0)
        height = settings_data.get("height", 0)
        cut_width = settings_data.get("cut_width", 0.5)
        margin = settings_data.get("filled_margin", 5)

        settings = OptimizationSettings(width=width, height=height, cut_width=cut_width, filled_margin=margin)
        request_ = CalculateRequest(settings, pieces)

        response = self.core.calculate().execute(request_)  # Expected to be a CalculateResponse instance

        # Use the method that includes render
        result_dict = response.to_dict()  # or response.to_json_compatible()

        return jsonify(result_dict)

