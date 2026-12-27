"""3. Decision Tree Classifier (regularized to prevent overfitting)."""

from sklearn.tree import DecisionTreeClassifier


def build_model(
    max_depth: int = 5,
    min_samples_leaf: int = 10,
    random_state: int = 42,
    **kwargs,
) -> DecisionTreeClassifier:
    return DecisionTreeClassifier(
        max_depth=max_depth,
        min_samples_leaf=min_samples_leaf,
        random_state=random_state,
        **kwargs,
    )


PARAM_GRID = {
    "model__max_depth": [3, 4, 5, 6, 8],
    "model__min_samples_split": [10, 20, 30],
    "model__min_samples_leaf": [5, 10, 20],
    "model__criterion": ["gini", "entropy"],
}
