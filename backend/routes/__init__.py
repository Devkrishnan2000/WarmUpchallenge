from routes.chat import chat_bp
from routes.emergency import emergency_bp
from routes.risk import risk_bp


def register_routes(app):
    app.register_blueprint(chat_bp)
    app.register_blueprint(risk_bp)
    app.register_blueprint(emergency_bp)
