"""6. XGBoost Classifier (L1/L2 regularized to prevent overfitting)."""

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
        subsample=0.8,
        colsample_bytree=0.8,
        reg_alpha=0.5,
        reg_lambda=2.0,
        min_child_weight=5,
        eval_metric="logloss",
        random_state=random_state,
        n_jobs=-1,
        **kwargs,
    )


PARAM_GRID = {
    "model__n_estimators": [150, 250, 350],
    "model__learning_rate": [0.02, 0.05, 0.08],
    "model__max_depth": [3, 4, 5],
    "model__reg_alpha": [0.1, 0.5, 1.0],
    "model__reg_lambda": [1.0, 2.0, 5.0],
}
