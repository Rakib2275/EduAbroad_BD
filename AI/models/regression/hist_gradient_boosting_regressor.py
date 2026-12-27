"""8. HistGradientBoosting Regressor model for Chance of Admit (0 to 1)."""

from sklearn.ensemble import HistGradientBoostingRegressor


def build_model(
    max_iter: int = 250,
    learning_rate: float = 0.05,
    max_depth: int = 5,
    random_state: int = 42,
    **kwargs,
) -> HistGradientBoostingRegressor:
    return HistGradientBoostingRegressor(
        max_iter=max_iter,
        learning_rate=learning_rate,
        max_depth=max_depth,
        random_state=random_state,
        **kwargs,
    )


PARAM_GRID = {
    "model__max_iter": [150, 250, 400],
    "model__learning_rate": [0.01, 0.05, 0.1],
    "model__max_depth": [3, 5, 7, None],
}
