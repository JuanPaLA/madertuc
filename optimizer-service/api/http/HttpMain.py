from flask import jsonify

from api.core.default_core import default_core
from api.http.HttpApp import create_app
from api.http.controllers.OptimizeController import OptimizeController

app = create_app()


@app.errorhandler(Exception)
def handle_exception(e):
    import traceback
    traceback.print_exc()

    return jsonify({
        "error": "Internal server error",
        "message": str(e),
        "type": str(type(e).__name__)
    }), 500


interval_controller = OptimizeController(app, default_core())

if __name__ == '__main__':
    app.run(debug=True, host='0.0.0.0', port=4000)
