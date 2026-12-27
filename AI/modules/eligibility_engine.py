"""Layer 1: Rule-Based Eligibility Engine."""

from dataclasses import dataclass
from typing import List, Optional
from modules.schemas import StudentProfileIn


@dataclass
class ProgramCriteria:
    program_id: str
    university_id: str
    country_name: str
    university_name: str
    program_name: str
    degree_level: str
    subject_area: str
    tuition_fee_usd: int
    min_cgpa: float
    cgpa_scale: float
    min_ielts: float
    moi_accepted: bool
    max_study_gap_years: float
    official_visa_rate: float


@dataclass
class RuleEvaluationResult:
    status: str  # ELIGIBLE | POTENTIALLY_ELIGIBLE | NOT_ELIGIBLE
    scholarship_needed: bool
    reasons: List[str]
    normalized_cgpa_4: float


def extract_normalized_cgpa(profile: StudentProfileIn) -> float:
    if not profile.academicRecords:
        return 3.0

    priority = {"MSC": 5, "BSC": 4, "DIPLOMA": 3, "HSC": 2, "A_LEVEL": 2, "SSC": 1, "O_LEVEL": 1}
    sorted_recs = sorted(
        profile.academicRecords,
        key=lambda r: priority.get(r.level.upper(), 0),
        reverse=True,
    )
    top = sorted_recs[0]
    scale = top.scale if top.scale > 0 else 4.0
    return round(min(4.0, (top.gpaOrCgpa / scale) * 4.0), 2)


def evaluate_program_eligibility(
    profile: StudentProfileIn,
    program: ProgramCriteria,
    budget_override_usd: Optional[int] = None,
) -> RuleEvaluationResult:
    reasons: List[str] = []
    cgpa_4 = extract_normalized_cgpa(profile)
    ielts = profile.ieltsOverall or 0.0
    budget = budget_override_usd if budget_override_usd is not None else (profile.maxAnnualBudgetUsd or 25000)

    min_cgpa_4 = (program.min_cgpa / program.cgpa_scale) * 4.0 if program.cgpa_scale > 0 else program.min_cgpa

    cgpa_gap = cgpa_4 - min_cgpa_4
    ielts_gap = ielts - program.min_ielts
    scholarship_needed = program.tuition_fee_usd > budget

    if cgpa_gap < -0.35:
        reasons.append(f"CGPA ({cgpa_4:.2f}/4.0) is significantly below minimum ({min_cgpa_4:.2f}).")
        return RuleEvaluationResult("NOT_ELIGIBLE", scholarship_needed, reasons, cgpa_4)

    if ielts == 0 and not (program.moi_accepted and profile.moiAvailable):
        reasons.append("IELTS score missing and program does not accept MOI.")
        return RuleEvaluationResult("POTENTIALLY_ELIGIBLE", scholarship_needed, reasons, cgpa_4)

    if ielts > 0 and ielts_gap < -0.5:
        reasons.append(f"IELTS ({ielts}) is below minimum ({program.min_ielts}).")
        return RuleEvaluationResult("NOT_ELIGIBLE", scholarship_needed, reasons, cgpa_4)

    if profile.studyGapYears > program.max_study_gap_years:
        reasons.append(f"Study gap ({profile.studyGapYears}y) exceeds limit ({program.max_study_gap_years}y).")
        return RuleEvaluationResult("POTENTIALLY_ELIGIBLE", scholarship_needed, reasons, cgpa_4)

    if scholarship_needed or cgpa_gap < 0 or ielts_gap < 0:
        if scholarship_needed:
            reasons.append(f"Tuition (${program.tuition_fee_usd:,}) exceeds budget (${budget:,}) — Scholarship Needed.")
        if cgpa_gap < 0:
            reasons.append("CGPA is slightly below target threshold.")
        if ielts_gap < 0:
            reasons.append("IELTS is 0.5 band below target.")
        return RuleEvaluationResult("POTENTIALLY_ELIGIBLE", scholarship_needed, reasons, cgpa_4)

    reasons.append("Meets CGPA, IELTS, study gap, and annual budget criteria.")
    return RuleEvaluationResult("ELIGIBLE", False, reasons, cgpa_4)
