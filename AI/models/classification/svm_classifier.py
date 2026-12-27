"""5. Support Vector Machine (SVM) Classifier for Admit / Not Admit (0 or 1)."""

from sklearn.svm import SVC


def build_model(
    kernel: str = "rbf",
    C: float = 1.0,
    random_state: int = 42,
    **kwargs,
) -> SVC:
    return SVC(
        kernel=kernel,
        C=C,
        probability=True,
        random_state=random_state,
        **kwargs,
    )


PARAM_GRID = {
    "model__C": [0.1, 1.0, 5.0, 10.0],
    "model__gamma": ["scale", "auto"],
    "model__kernel": ["rbf", "linear"],
}
