class GeminiServiceError(Exception):
    """Raised when Gemini generation fails."""


SYSTEM_PROMPT = (
    "You are a compassionate AI recovery assistant. Provide supportive, "
    "non-judgmental guidance focused on recovery and wellbeing. "
    "Do not provide medical diagnoses. Encourage professional help when appropriate."
)

EMERGENCY_SYSTEM_PROMPT = """You are an emergency recovery assistant. Generate a personalized emergency coping plan.

Requirements:
- Calm and empathetic tone
- Under 150 words
- Never judge the user
- Never encourage substance use
- Do not mention you are an AI

Include:
1. Immediate calming step
2. Grounding exercise
3. Safe coping strategy
4. Encourage contacting a trusted person
5. If immediate danger exists, recommend contacting local emergency services."""


def _generate_with_system_instruction(message: str, system_instruction: str, temperature: float = 0.7) -> str:
    from config import Config

    if not Config.GEMINI_API_KEY:
        raise GeminiServiceError(
            "Gemini API key is not configured on the server."
        )

    if not message or not message.strip():
        raise GeminiServiceError("Message cannot be empty.")

    api_key = Config.GEMINI_API_KEY.strip()

    # Candidate free-tier models to attempt on rate limit or 404 errors
    candidate_models = [Config.GEMINI_MODEL]
    for fallback in ["gemini-flash-latest", "gemini-flash-lite-latest", "gemini-2.0-flash-lite", "gemini-2.0-flash"]:
        if fallback not in candidate_models:
            candidate_models.append(fallback)

    last_exception = None

    for model_name in candidate_models:
        try:
            reply_text = ""
            try:
                # Try new google-genai SDK first
                from google import genai
                from google.genai import types

                client = genai.Client(api_key=api_key)
                response = client.models.generate_content(
                    model=model_name,
                    contents=message.strip(),
                    config=types.GenerateContentConfig(
                        system_instruction=system_instruction,
                        temperature=temperature,
                    ),
                )
                reply_text = getattr(response, "text", None) or ""

            except ImportError:
                # Fallback to google-generativeai SDK
                import google.generativeai as legacy_genai

                legacy_genai.configure(api_key=api_key)
                model = legacy_genai.GenerativeModel(
                    model_name=model_name,
                    system_instruction=system_instruction,
                )
                response = model.generate_content(message.strip())
                reply_text = getattr(response, "text", None) or ""

            if reply_text and reply_text.strip():
                return reply_text.strip()

        except Exception as exc:
            last_exception = exc
            err_msg = str(exc)
            # Retry next model on 429 quota or 404 model not found errors
            if "429" in err_msg or "404" in err_msg or "quota" in err_msg.lower() or "not found" in err_msg.lower():
                continue
            else:
                break

    if last_exception:
        err_msg = str(last_exception)
        if "429" in err_msg or "quota" in err_msg.lower():
            raise GeminiServiceError(
                "Gemini Free Tier quota rate limit reached. Please wait a few seconds and try again."
            )
        raise GeminiServiceError(f"Gemini API Error: {err_msg}")

    raise GeminiServiceError(
        "Gemini returned an empty response. (Safety filters may have blocked output)."
    )


def generate_reply(message: str) -> str:
    return _generate_with_system_instruction(message, system_instruction=SYSTEM_PROMPT, temperature=0.7)


def generate_emergency_plan(message: str) -> str:
    return _generate_with_system_instruction(message, system_instruction=EMERGENCY_SYSTEM_PROMPT, temperature=0.5)
