"""3. Decision Tree Classifier for Admit / Not Admit (0 or 1)."""

from sklearn.tree import DecisionTreeClassifier


def build_model(max_depth: int = 6, random_state: int = 42, **kwargs) -> DecisionTreeClassifier:
    return DecisionTreeClassifier(max_depth=max_depth, random_state=random_state, **kwargs)


PARAM_GRID = {
    "model__max_depth": [3, 4, 6, 8, 10, None],
    "model__min_samples_split": [2, 5, 10],
    "model__criterion": ["gini", "entropy"],
}
