"""1. Logistic Regression model for Admit / Not Admit (0 or 1)."""

from sklearn.linear_model import LogisticRegression


def build_model(max_iter: int = 1000, random_state: int = 42, **kwargs) -> LogisticRegression:
    return LogisticRegression(max_iter=max_iter, random_state=random_state, **kwargs)


PARAM_GRID = {
    "model__C": [0.01, 0.1, 1.0, 5.0, 10.0],
    "model__penalty": ["l2"],
}
