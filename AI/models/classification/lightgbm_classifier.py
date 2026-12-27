"""7. LightGBM Classifier for Admit / Not Admit (0 or 1)."""

from lightgbm import LGBMClassifier


def build_model(
    n_estimators: int = 250,
    learning_rate: float = 0.05,
    max_depth: int = 5,
    random_state: int = 42,
    **kwargs,
) -> LGBMClassifier:
    return LGBMClassifier(
        n_estimators=n_estimators,
        learning_rate=learning_rate,
        max_depth=max_depth,
        random_state=random_state,
        verbose=-1,
        **kwargs,
    )


PARAM_GRID = {
    "model__n_estimators": [150, 250, 400],
    "model__learning_rate": [0.01, 0.05, 0.1],
    "model__num_leaves": [15, 31, 63],
}
