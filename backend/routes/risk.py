from flask import Blueprint, jsonify, request
from services.risk_detector import (
    RiskDetectorValidationError,
    detect_risk,
    validate_message_input,
)

risk_bp = Blueprint("risk", __name__)


@risk_bp.post("/api/risk/evaluate")
def evaluate_risk():
    """
    POST /api/risk/evaluate endpoint.
    Validates payload and evaluates risk level using Gemini AI.

    HTTP Status Codes:
    - 200 OK: Successful risk classification.
    - 400 Bad Request: Missing payload, non-string, empty, or exceeds 4000 chars limit.
    - 500 Internal Server Error: Unhandled server failure.
    """
    payload = request.get_json(silent=True)
    if payload is None or not isinstance(payload, dict):
        return jsonify({
            "error": "Invalid request payload. Expected JSON object with 'message' field.",
            "risk": "LOW",
            "confidence": 0.0
        }), 400

    message = payload.get("message")

    try:
        # Validate message input
        validate_message_input(message)
    except RiskDetectorValidationError as val_err:
        return jsonify({
            "error": str(val_err),
            "risk": "LOW",
            "confidence": 0.0,
            "recommended_action": "Provide a non-empty message up to 4000 characters."
        }), 400

    try:
        result = detect_risk(message, raise_on_validation_error=True)
        return jsonify(result), 200
    except Exception as exc:
        return jsonify({
            "error": f"Risk evaluation encountered an error: {str(exc)}",
            "risk": "LOW",
            "confidence": 0.0,
            "recommended_action": "Retry request or contact support."
        }), 500
