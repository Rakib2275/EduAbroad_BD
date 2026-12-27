# EduAbroad BD — AI & ML Service (MVC Architecture)

## Folder Structure
- `dataset/` — Place Kaggle & Bangladeshi academic datasets here
- `models/regression/` — 8 separate Regression model files (Chance of Admit 0–1)
- `models/classification/` — 8 separate Classification model files (Admit / Not Admit)
- `models/evaluate_xai.py` — Evaluation metrics & SHAP explainability
- `modules/` — 4-layer hybrid architecture (`eligibility_engine`, `ml_predictor`, `ranking_shap`, `llm_explainer`, `preprocessing`, `schemas`, `config`)
- `Training/` — Place `.ipynb` training notebooks here
- `saved_models/` — Exported `.joblib` models after training
- `results/figures/` & `results/tables/` — Evaluation charts and comparison tables
- `logs/` — Training & inference logs
- `app.py` — FastAPI gateway (`uvicorn app:app --reload --port 8000`)
