"""6. XGBoost Regressor model for Chance of Admit (0 to 1)."""

from xgboost import XGBRegressor


def build_model(
    n_estimators: int = 250,
    learning_rate: float = 0.05,
    max_depth: int = 4,
    random_state: int = 42,
    **kwargs,
) -> XGBRegressor:
    return XGBRegressor(
        n_estimators=n_estimators,
        learning_rate=learning_rate,
        max_depth=max_depth,
        subsample=0.85,
        colsample_bytree=0.85,
        random_state=random_state,
        n_jobs=-1,
        **kwargs,
    )


PARAM_GRID = {
    "model__n_estimators": [150, 250, 400],
    "model__learning_rate": [0.01, 0.05, 0.1],
    "model__max_depth": [3, 4, 6],
    "model__subsample": [0.75, 0.85, 1.0],
}
