"""4. Random Forest Regressor model for Chance of Admit (0 to 1)."""

from sklearn.ensemble import RandomForestRegressor


def build_model(
    n_estimators: int = 200,
    max_depth: int = 8,
    random_state: int = 42,
    **kwargs,
) -> RandomForestRegressor:
    return RandomForestRegressor(
        n_estimators=n_estimators,
        max_depth=max_depth,
        random_state=random_state,
        n_jobs=-1,
        **kwargs,
    )


PARAM_GRID = {
    "model__n_estimators": [100, 200, 300, 500],
    "model__max_depth": [4, 6, 8, 12, None],
    "model__min_samples_split": [2, 5, 10],
}
