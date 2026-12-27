"""Layer 2: ML Admission Chance Prediction (loads from AI/saved_models/)."""

import os
from typing import Any, Optional, Tuple
import joblib
import numpy as np
from modules.config import settings
from modules.schemas import StudentProfileIn
from modules.eligibility_engine import ProgramCriteria, extract_normalized_cgpa


class MLPredictor:
    def __init__(self) -> None:
        self.reg_model: Optional[Any] = None
        self.clf_model: Optional[Any] = None
        self.model_version: str = "hybrid-baseline-v1"
        self._try_load_artifacts()

    def _try_load_artifacts(self) -> None:
        reg_path = os.path.join(settings.SAVED_MODELS_DIR, "best_regressor.joblib")
        clf_path = os.path.join(settings.SAVED_MODELS_DIR, "best_classifier.joblib")
        if os.path.exists(reg_path) and os.path.exists(clf_path):
            self.reg_model = joblib.load(reg_path)
            self.clf_model = joblib.load(clf_path)
            self.model_version = "trained-ml-v1"

    def build_feature_vector(
        self, profile: StudentProfileIn, program: ProgramCriteria
    ) -> np.ndarray:
        cgpa_4 = extract_normalized_cgpa(profile)
        ielts = profile.ieltsOverall or 6.0
        gre = profile.greScore or 305
        toefl = profile.toeflScore or int(ielts * 12.5)
        work_exp = profile.workExperienceYears
        gap = profile.studyGapYears
        return np.array([[gre, toefl, cgpa_4, work_exp, gap, program.min_cgpa]])

    def predict(
        self, profile: StudentProfileIn, program: ProgramCriteria
    ) -> Tuple[float, float]:
        if self.reg_model is not None and self.clf_model is not None:
            X = self.build_feature_vector(profile, program)
            reg_score = float(np.clip(self.reg_model.predict(X)[0], 0.0, 1.0))
            clf_prob = float(np.clip(self.clf_model.predict_proba(X)[0][1], 0.0, 1.0))
            return round(reg_score, 3), round(clf_prob, 3)

        cgpa_4 = extract_normalized_cgpa(profile)
        ielts = profile.ieltsOverall or 6.0
        cgpa_ratio = min(1.0, cgpa_4 / max(program.min_cgpa, 2.5))
        ielts_ratio = min(1.0, ielts / max(program.min_ielts, 5.5))
        gap_penalty = max(0.0, (profile.studyGapYears - 2.0) * 0.04)

        chance = max(0.15, min(0.96, 0.50 * cgpa_ratio + 0.35 * ielts_ratio + 0.12 - gap_penalty))
        return round(chance, 3), round(chance, 3)


ml_predictor = MLPredictor()
