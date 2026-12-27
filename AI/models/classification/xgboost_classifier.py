"""6. XGBoost Classifier for Admit / Not Admit (0 or 1)."""

from xgboost import XGBClassifier


def build_model(
    n_estimators: int = 250,
    learning_rate: float = 0.05,
    max_depth: int = 4,
    random_state: int = 42,
    **kwargs,
) -> XGBClassifier:
    return XGBClassifier(
        n_estimators=n_estimators,
        learning_rate=learning_rate,
        max_depth=max_depth,
        subsample=0.85,
        colsample_bytree=0.85,
        eval_metric="logloss",
        random_state=random_state,
        n_jobs=-1,
        **kwargs,
    )


PARAM_GRID = {
    "model__n_estimators": [150, 250, 400],
    "model__learning_rate": [0.01, 0.05, 0.1],
    "model__max_depth": [3, 4, 6],
}
