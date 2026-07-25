from services.gemini_service import GeminiServiceError, generate_reply
from services.risk_detector import (
    RiskDetectorValidationError,
    detect_risk,
    validate_message_input,
)

DEFAULT_CRISIS_MESSAGE = (
    "Immediate help is available. If you or someone you know is in crisis, "
    "please call or text 988 (Suicide & Crisis Lifeline) or contact emergency services immediately."
)


def process_chat_pipeline(message: str) -> dict:
    """
    Executes the User -> Risk Detector -> Gemini Chat pipeline.

    - Validates message input (rejects empty messages and length > 4000 chars).
    - Evaluates risk using Google Gemini AI.
    - Generates chatbot response via Gemini.
    - Handles Gemini API errors gracefully.

    Raises:
        RiskDetectorValidationError: If input validation fails.
        GeminiServiceError: If chatbot generation fails.
    """
    # 1. Input Validation
    cleaned_message = validate_message_input(message)

    # 2. Risk Detection
    risk_info = detect_risk(cleaned_message)
    risk_level = str(risk_info.get("risk", "LOW")).upper()

    # 3. Chatbot Generation (with fallback handling if Gemini generation fails)
    try:
        reply = generate_reply(cleaned_message)
    except GeminiServiceError as exc:
        if risk_level == "EMERGENCY":
            reply = (
                "I am having trouble processing your request right now, but please know "
                "that immediate support is available."
            )
        else:
            raise exc

    # 4. Construct Risk Metadata
    risk_metadata = {
        "risk": risk_level,
        "confidence": risk_info.get("confidence", 0.0),
        "reason": risk_info.get("reason", ""),
        "recommended_action": risk_info.get("recommended_action", ""),
    }

    if risk_level == "EMERGENCY":
        risk_metadata["emergency"] = True
        risk_metadata["crisis_message"] = DEFAULT_CRISIS_MESSAGE

    return {
        "reply": reply,
        "risk": risk_metadata,
    }


def get_chat_reply(message: str) -> str:
    cleaned = validate_message_input(message)
    return generate_reply(cleaned)


__all__ = ["GeminiServiceError", "get_chat_reply", "process_chat_pipeline"]
