"""2. Ridge Regression model for Chance of Admit (0 to 1)."""

from sklearn.linear_model import Ridge


def build_model(alpha: float = 1.0, random_state: int = 42, **kwargs) -> Ridge:
    return Ridge(alpha=alpha, random_state=random_state, **kwargs)


PARAM_GRID = {
    "model__alpha": [0.01, 0.1, 0.5, 1.0, 5.0, 10.0, 25.0],
}
