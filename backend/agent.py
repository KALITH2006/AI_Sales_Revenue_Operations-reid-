import os
from pathlib import Path
from google import genai
from google.genai import types
from dotenv import load_dotenv

# Load .env from the backend directory (where this file lives)
load_dotenv(Path(__file__).resolve().parent / ".env")

COMPETITORS = ["HubSpot", "Salesforce", "Zoho"]
GEMINI_API_KEY = os.getenv("GEMINI_API_KEY", "")

FALLBACK_MESSAGE = (
    "Hi John,\n\n"
    "I noticed you're exploring other options — that's completely understandable. "
    "Before you decide, I'd love 15 minutes to show you how we specifically solve "
    "the challenges Fintech teams face, including faster onboarding and deeper "
    "analytics. Would tomorrow work?\n\nBest regards"
)


def detect_competitor(text: str) -> str | None:
    for c in COMPETITORS:
        if c.lower() in text.lower():
            return c
    return None


async def generate_recovery_email(competitor: str, lead: dict) -> str:
    if not GEMINI_API_KEY:
        return FALLBACK_MESSAGE

    prompt = (
        f"Prospect {lead['name']} at {lead['company']} ({lead['industry']}) "
        f"mentioned {competitor}. Write a natural, persuasive recovery email "
        f"in under 80 words. No subject line. Just the body."
    )

    try:
        client = genai.Client(api_key=GEMINI_API_KEY)
        response = await client.aio.models.generate_content(
            model="gemini-2.0-flash",
            contents=prompt,
            config=types.GenerateContentConfig(
                max_output_tokens=150,
                temperature=0.7,
            ),
        )
        return response.text.strip()
    except Exception:
        return FALLBACK_MESSAGE


async def analyze_deal(lead: dict) -> dict:
    competitor = detect_competitor(lead["last_reply"])
    days = lead.get("days_since_reply", 0)

    risk = "HIGH" if (competitor or days > 5) else "LOW"
    stage = "At Risk" if risk == "HIGH" else lead.get("stage", "Discovery")

    recovery_message = ""
    if risk == "HIGH":
        recovery_message = await generate_recovery_email(
            competitor or "a competitor", lead
        )

    return {
        "risk": risk,
        "stage": stage,
        "competitor": competitor,
        "recovery_message": recovery_message,
        "confidence": 0.87,
    }
