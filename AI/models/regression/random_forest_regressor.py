"""4. Random Forest Regressor model (regularized to prevent overfitting)."""

from sklearn.ensemble import RandomForestRegressor


def build_model(
    n_estimators: int = 200,
    max_depth: int = 8,
    min_samples_leaf: int = 5,
    random_state: int = 42,
    **kwargs,
) -> RandomForestRegressor:
    return RandomForestRegressor(
        n_estimators=n_estimators,
        max_depth=max_depth,
        min_samples_leaf=min_samples_leaf,
        max_features="sqrt",
        random_state=random_state,
        n_jobs=-1,
        **kwargs,
    )


PARAM_GRID = {
    "model__n_estimators": [150, 250, 350],
    "model__max_depth": [5, 8, 10, 12],
    "model__min_samples_leaf": [3, 5, 10],
    "model__max_features": ["sqrt", 0.5],
}
