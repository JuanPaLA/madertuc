from flask import Flask, jsonify
import traceback

app = Flask(__name__)

@app.errorhandler(Exception)
def handle_exception(e):
    # You can log the traceback or error here
    traceback_str = traceback.format_exc()
    print(traceback_str)  # Consider logging to a file or monitoring system

    # Respond with a JSON message or whatever format is suitable
    response = {
        "error": "Internal server error",
        "message": str(e)
    }
    return jsonify(response), 500
