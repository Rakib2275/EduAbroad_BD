"""Layer 3: Personalized Ranking (0.35A + 0.25B + 0.20S + 0.20P) & SHAP Explainability."""

from typing import Dict, List, Optional
from models.evaluate_xai import explain_with_shap
from modules.schemas import StudentProfileIn
from modules.eligibility_engine import ProgramCriteria, extract_normalized_cgpa
from modules.ml_predictor import ml_predictor


def compute_weighted_score(
    profile: StudentProfileIn,
    program: ProgramCriteria,
    preferred_subjects: Optional[List[str]] = None,
    budget_override_usd: Optional[int] = None,
) -> float:
    cgpa_4 = extract_normalized_cgpa(profile)
    ielts = profile.ieltsOverall or 6.0
    budget = budget_override_usd if budget_override_usd is not None else (profile.maxAnnualBudgetUsd or 25000)

    acad_cgpa = min(100.0, (cgpa_4 / max(program.min_cgpa, 2.5)) * 85.0)
    acad_ielts = min(100.0, (ielts / max(program.min_ielts, 5.5)) * 88.0)
    A = 0.6 * acad_cgpa + 0.4 * acad_ielts

    if program.tuition_fee_usd <= budget:
        B = 100.0 if program.tuition_fee_usd <= budget * 0.7 else 88.0
    else:
        over_ratio = (program.tuition_fee_usd - budget) / max(budget, 1)
        B = max(25.0, 80.0 - over_ratio * 60.0)

    S = 75.0
    if preferred_subjects:
        subj_lower = program.subject_area.lower()
        if any(s.lower() in subj_lower or subj_lower in s.lower() for s in preferred_subjects):
            S = 95.0

    P = min(100.0, max(50.0, program.official_visa_rate))
    score = 0.35 * A + 0.25 * B + 0.20 * S + 0.20 * P
    return round(min(100.0, max(0.0, score)), 1)


def compute_shap_contributions(
    profile: StudentProfileIn,
    program: ProgramCriteria,
    budget_override_usd: Optional[int] = None,
) -> Dict[str, float]:
    if ml_predictor.reg_model is not None:
        try:
            X = ml_predictor.build_feature_vector(profile, program)
            names = ["GRE", "TOEFL", "CGPA", "WorkExp", "StudyGap", "MinCGPA"]
            return explain_with_shap(ml_predictor.reg_model, X, names)
        except Exception:
            pass

    cgpa_4 = extract_normalized_cgpa(profile)
    ielts = profile.ieltsOverall or 6.0
    budget = budget_override_usd if budget_override_usd is not None else (profile.maxAnnualBudgetUsd or 25000)

    return {
        f"CGPA ({cgpa_4:.2f})": round((cgpa_4 - program.min_cgpa) * 0.25 + 0.18, 3),
        f"IELTS ({ielts})": round((ielts - program.min_ielts) * 0.15 + 0.12, 3),
        f"Budget (${budget:,})": round(0.22 if program.tuition_fee_usd <= budget else -0.14, 3),
        f"Study Gap ({profile.studyGapYears}y)": round(-0.04 * max(0.0, profile.studyGapYears - 1.0), 3),
        "Subject Match": 0.16,
    }
