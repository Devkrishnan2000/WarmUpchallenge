from flask import Blueprint, jsonify, request
from services.gemini_service import GeminiServiceError, generate_emergency_plan

emergency_bp = Blueprint("emergency", __name__)


@emergency_bp.post("/api/emergency")
def emergency_assistance():
    """
    POST /api/emergency endpoint.
    Generates a personalized emergency coping plan using Gemini AI.

    Request JSON Payload:
        {"message": "latest user message"}

    Response JSON:
        {
            "success": true,
            "plan": "...",
            "risk": "HIGH"
        }
    """
    payload = request.get_json(silent=True)
    if payload is None or not isinstance(payload, dict):
        return jsonify({
            "success": False,
            "error": "Invalid request payload. JSON object expected."
        }), 400

    message = payload.get("message")
    if not isinstance(message, str) or not message.strip():
        return jsonify({
            "success": False,
            "error": "A non-empty message string is required."
        }), 400

    try:
        coping_plan = generate_emergency_plan(message.strip())
        return jsonify({
            "success": True,
            "plan": coping_plan,
            "risk": "HIGH"
        }), 200
    except GeminiServiceError as exc:
        return jsonify({
            "success": False,
            "error": str(exc)
        }), 502
    except Exception as exc:
        return jsonify({
            "success": False,
            "error": f"Failed to generate emergency coping plan: {str(exc)}"
        }), 500
