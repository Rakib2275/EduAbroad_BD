"""Layer 4: Grounded LLM Explanation Layer."""

from typing import List
from modules.config import settings
from modules.schemas import RecommendationItemOut

DISCLAIMER = (
    "Preliminary assessment based on published criteria and ML estimates — "
    "final admission and visa decisions are made by the respective university and embassy."
)


def generate_grounded_summary(items: List[RecommendationItemOut]) -> str:
    if not items:
        return (
            "No programs matched your current thresholds. Consider adjusting your "
            f"annual budget or target degree filter. ({DISCLAIMER})"
        )

    top = items[0]
    countries = ", ".join(dict.fromkeys(i.countryName for i in items[:3]))

    if settings.OPENAI_API_KEY:
        try:
            from openai import OpenAI

            client = OpenAI(api_key=settings.OPENAI_API_KEY)
            context_lines = [
                f"- {i.countryName}: {i.universityName or 'Country Match'} "
                f"({i.programName or 'Program'}), Score={i.eligibilityScore}/100, "
                f"Status={i.matchCategory}, Tuition=${i.estimatedTuition or 0}"
                for i in items[:5]
            ]
            prompt = (
                "Summarize these strictly verified university/country matches in 2-3 "
                "concise sentences for a Bangladeshi student. Do NOT invent any fees "
                "or guarantee admission.\n\n" + "\n".join(context_lines)
            )
            resp = client.chat.completions.create(
                model=settings.LLM_MODEL,
                messages=[{"role": "user", "content": prompt}],
                temperature=0.2,
                max_tokens=180,
            )
            text = resp.choices[0].message.content or ""
            if text.strip():
                return f"{text.strip()} ({DISCLAIMER})"
        except Exception:
            pass

    return (
        f"Top recommended destinations based on your academic profile and budget are {countries}. "
        f"Your highest compatibility match is {top.universityName or top.countryName} "
        f"({top.eligibilityScore}/100 — {top.matchCategory.replace('_', ' ').title()}). "
        f"{DISCLAIMER}"
    )
