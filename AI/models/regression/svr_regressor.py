"""5. Support Vector Regression (SVR) model for Chance of Admit (0 to 1)."""

from sklearn.svm import SVR


def build_model(
    kernel: str = "rbf",
    C: float = 1.0,
    epsilon: float = 0.05,
    **kwargs,
) -> SVR:
    return SVR(kernel=kernel, C=C, epsilon=epsilon, **kwargs)


PARAM_GRID = {
    "model__C": [0.1, 1.0, 5.0, 10.0],
    "model__epsilon": [0.01, 0.05, 0.1],
    "model__gamma": ["scale", "auto"],
}
