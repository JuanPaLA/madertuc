from flask import Flask, jsonify

from api.http.decorators.json_enconder import CustomJSONEncoder


def create_app():
    app = Flask(__name__)
    app.json_encoder = CustomJSONEncoder

    return app
