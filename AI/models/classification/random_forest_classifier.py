"""4. Random Forest Classifier for Admit / Not Admit (0 or 1)."""

from sklearn.ensemble import RandomForestClassifier


def build_model(
    n_estimators: int = 200,
    max_depth: int = 8,
    random_state: int = 42,
    **kwargs,
) -> RandomForestClassifier:
    return RandomForestClassifier(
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
