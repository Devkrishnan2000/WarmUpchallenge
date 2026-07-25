from flask import Blueprint, jsonify, request

from services.chat_service import (
    GeminiServiceError,
    RiskDetectorValidationError,
    process_chat_pipeline,
)

chat_bp = Blueprint("chat", __name__)


@chat_bp.post("/api/chat")
def chat():
    """
    POST /api/chat endpoint handling the User -> Risk Detector -> Gemini Chat pipeline.

    HTTP Status Codes:
    - 200 OK: Successful chat pipeline execution.
    - 400 Bad Request: Missing payload, non-string, empty message, or exceeds 4000 chars.
    - 502 Bad Gateway: Downstream Gemini API service error.
    """
    payload = request.get_json(silent=True)
    if payload is None or not isinstance(payload, dict):
        return jsonify({"error": "Invalid request payload. JSON object expected."}), 400

    message = payload.get("message")

    try:
        response_data = process_chat_pipeline(message)
        return jsonify(response_data), 200
    except RiskDetectorValidationError as val_err:
        return jsonify({"error": str(val_err)}), 400
    except GeminiServiceError as exc:
        return jsonify({"error": f"Chatbot service unavailable: {str(exc)}"}), 502
