from collections import defaultdict
from typing import Dict, List
from fastapi import FastAPI
from modules.config import settings
from modules.schemas import (
    AIRecommendationResponse,
    CompareUniversitiesRequest,
    EligibilityCheckRequest,
    RecommendationItemOut,
    RecommendCountriesRequest,
)
from modules.eligibility_engine import ProgramCriteria, evaluate_program_eligibility
from modules.ml_predictor import ml_predictor
from modules.ranking_shap import compute_shap_contributions, compute_weighted_score
from modules.llm_explainer import generate_grounded_summary

app = FastAPI(title=settings.APP_NAME, version="1.0.0")

REFERENCE_CATALOG: List[ProgramCriteria] = [
    ProgramCriteria(
        program_id="p-de-tum",
        university_id="u-de-tum",
        country_name="Germany",
        university_name="Technical University of Munich (TUM)",
        program_name="MSc Informatics",
        degree_level="MASTER",
        subject_area="Computer Science",
        tuition_fee_usd=4000,
        min_cgpa=3.2,
        cgpa_scale=4.0,
        min_ielts=6.5,
        moi_accepted=False,
        max_study_gap_years=3.0,
        official_visa_rate=82.0,
    ),
    ProgramCriteria(
        program_id="p-gb-gre",
        university_id="u-gb-gre",
        country_name="United Kingdom",
        university_name="University of Greenwich",
        program_name="MSc Data Science",
        degree_level="MASTER",
        subject_area="Computer Science & Data",
        tuition_fee_usd=21500,
        min_cgpa=2.8,
        cgpa_scale=4.0,
        min_ielts=6.5,
        moi_accepted=True,
        max_study_gap_years=5.0,
        official_visa_rate=87.0,
    ),
    ProgramCriteria(
        program_id="p-ca-win",
        university_id="u-ca-win",
        country_name="Canada",
        university_name="University of Windsor",
        program_name="Master of Applied Computing (MAC)",
        degree_level="MASTER",
        subject_area="Computer Science",
        tuition_fee_usd=24000,
        min_cgpa=3.0,
        cgpa_scale=4.0,
        min_ielts=6.5,
        moi_accepted=False,
        max_study_gap_years=4.0,
        official_visa_rate=65.0,
    ),
    ProgramCriteria(
        program_id="p-my-um",
        university_id="u-my-um",
        country_name="Malaysia",
        university_name="Universiti Malaya (UM)",
        program_name="Master of Computer Science",
        degree_level="MASTER",
        subject_area="Computer Science",
        tuition_fee_usd=5500,
        min_cgpa=2.9,
        cgpa_scale=4.0,
        min_ielts=6.0,
        moi_accepted=True,
        max_study_gap_years=5.0,
        official_visa_rate=85.0,
    ),
]


@app.get("/health")
def health_check():
    return {
        "status": "ok",
        "service": settings.APP_NAME,
        "modelVersion": ml_predictor.model_version,
        "modelsLoaded": ml_predictor.reg_model is not None,
    }


@app.post("/api/v1/eligibility-check", response_model=AIRecommendationResponse)
def eligibility_check(req: EligibilityCheckRequest):
    results: List[RecommendationItemOut] = []
    budget = req.filters.maxAnnualBudgetUsd

    for prog in REFERENCE_CATALOG:
        if req.filters.targetDegree and prog.degree_level != req.filters.targetDegree:
            continue

        rule_res = evaluate_program_eligibility(req.studentProfile, prog, budget)
        reg_score, _ = ml_predictor.predict(req.studentProfile, prog)
        weighted = compute_weighted_score(
            req.studentProfile, prog, req.filters.preferredSubjects, budget
        )
        shap_vals = compute_shap_contributions(req.studentProfile, prog, budget)

        blended_score = round(0.6 * weighted + 0.4 * (reg_score * 100), 1)
        results.append(
            RecommendationItemOut(
                countryName=prog.country_name,
                universityName=prog.university_name,
                programName=prog.program_name,
                eligibilityScore=blended_score,
                matchCategory=rule_res.status,
                shapExplanations=shap_vals,
                llmReasoning=" ".join(rule_res.reasons),
                estimatedTuition=prog.tuition_fee_usd,
            )
        )

    results.sort(key=lambda r: r.eligibilityScore, reverse=True)
    return AIRecommendationResponse(
        summary=generate_grounded_summary(results),
        modelVersion=ml_predictor.model_version,
        recommendations=results,
    )


@app.post("/api/v1/recommend-countries", response_model=AIRecommendationResponse)
def recommend_countries(req: RecommendCountriesRequest):
    country_scores: Dict[str, List[float]] = defaultdict(list)
    country_tuitions: Dict[str, List[int]] = defaultdict(list)
    country_statuses: Dict[str, List[str]] = defaultdict(list)
    budget = req.preferences.maxAnnualBudgetUsd

    for prog in REFERENCE_CATALOG:
        rule_res = evaluate_program_eligibility(req.studentProfile, prog, budget)
        if rule_res.status == "NOT_ELIGIBLE":
            continue
        score = compute_weighted_score(req.studentProfile, prog, None, budget)
        country_scores[prog.country_name].append(score)
        country_tuitions[prog.country_name].append(prog.tuition_fee_usd)
        country_statuses[prog.country_name].append(rule_res.status)

    items: List[RecommendationItemOut] = []
    for country, scores in country_scores.items():
        avg_score = round(sum(scores) / len(scores), 1)
        avg_tuition = int(sum(country_tuitions[country]) / len(country_tuitions[country]))
        status = "ELIGIBLE" if "ELIGIBLE" in country_statuses[country] else "POTENTIALLY_ELIGIBLE"
        items.append(
            RecommendationItemOut(
                countryName=country,
                eligibilityScore=avg_score,
                matchCategory=status,
                estimatedTuition=avg_tuition,
                llmReasoning=(
                    f"{len(scores)} matching program(s) with average tuition "
                    f"~${avg_tuition:,}/year."
                ),
            )
        )

    items.sort(key=lambda x: x.eligibilityScore, reverse=True)
    return AIRecommendationResponse(
        summary=generate_grounded_summary(items),
        modelVersion=ml_predictor.model_version,
        recommendations=items,
    )


@app.post("/api/v1/compare-universities", response_model=AIRecommendationResponse)
def compare_universities(req: CompareUniversitiesRequest):
    items: List[RecommendationItemOut] = []

    for uni in req.universities:
        country_obj = uni.get("country") or {}
        country_name = country_obj.get("name", "Unknown")
        programs = uni.get("programs") or []
        first_prog = programs[0] if programs else {}
        req_obj = first_prog.get("admissionRequirement") or {}

        criteria = ProgramCriteria(
            program_id=first_prog.get("id", ""),
            university_id=uni.get("id", ""),
            country_name=country_name,
            university_name=uni.get("name", "University"),
            program_name=first_prog.get("name", "General Program"),
            degree_level=first_prog.get("degreeLevel", "MASTER"),
            subject_area=first_prog.get("subjectArea", "General"),
            tuition_fee_usd=first_prog.get("tuitionFeeUsd") or uni.get("tuitionMinUsd") or 15000,
            min_cgpa=req_obj.get("minCgpa") or 3.0,
            cgpa_scale=req_obj.get("cgpaScale") or 4.0,
            min_ielts=req_obj.get("minIeltsOverall") or 6.0,
            moi_accepted=req_obj.get("moiAccepted") or False,
            max_study_gap_years=req_obj.get("maxStudyGapYears") or 5.0,
            official_visa_rate=80.0,
        )

        rule_res = evaluate_program_eligibility(req.studentProfile, criteria)
        score = compute_weighted_score(req.studentProfile, criteria)
        items.append(
            RecommendationItemOut(
                universityId=uni.get("id"),
                programId=first_prog.get("id"),
                countryName=country_name,
                universityName=uni.get("name"),
                programName=first_prog.get("name"),
                eligibilityScore=score,
                matchCategory=rule_res.status,
                llmReasoning=" ".join(rule_res.reasons),
                estimatedTuition=criteria.tuition_fee_usd,
            )
        )

    items.sort(key=lambda x: x.eligibilityScore, reverse=True)
    return AIRecommendationResponse(
        summary=generate_grounded_summary(items),
        modelVersion=ml_predictor.model_version,
        recommendations=items,
    )
