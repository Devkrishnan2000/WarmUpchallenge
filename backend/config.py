import os

from dotenv import load_dotenv
from pathlib import Path

BACKEND_DIR = Path(__file__).resolve().parent
load_dotenv(BACKEND_DIR / ".env")
load_dotenv()


class Config:
    FLASK_HOST = os.getenv("FLASK_HOST", "0.0.0.0")
    FLASK_PORT = int(os.getenv("FLASK_PORT", "5000"))
    FLASK_DEBUG = os.getenv("FLASK_DEBUG", "true").lower() == "true"

    CORS_ORIGINS = [
        origin.strip()
        for origin in os.getenv(
            "CORS_ORIGINS",
            "http://localhost:5173,http://127.0.0.1:5173",
        ).split(",")
        if origin.strip()
    ]

    GEMINI_API_KEY = os.getenv("GEMINI_API_KEY", "")
    # Defaulting to active free-tier supported model gemini-flash-latest
    GEMINI_MODEL = os.getenv("GEMINI_MODEL", "gemini-flash-latest")

    # Risk Detection Configuration
    RISK_DETECTION_ENABLED = os.getenv("RISK_DETECTION_ENABLED", "true").lower() == "true"
    RISK_CLASSIFIER_MODEL = os.getenv("RISK_CLASSIFIER_MODEL", "gemini-flash-latest")

    # Priority fallback model list for free tier compatibility
    FREE_TIER_FALLBACK_MODELS = [
        os.getenv("GEMINI_MODEL", "gemini-flash-latest"),
        "gemini-flash-lite-latest",
        "gemini-2.0-flash-lite",
        "gemini-2.0-flash",
    ]
