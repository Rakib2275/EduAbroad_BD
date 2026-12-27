"""3. Decision Tree Regressor model for Chance of Admit (0 to 1)."""

from sklearn.tree import DecisionTreeRegressor


def build_model(max_depth: int = 6, random_state: int = 42, **kwargs) -> DecisionTreeRegressor:
    return DecisionTreeRegressor(max_depth=max_depth, random_state=random_state, **kwargs)


PARAM_GRID = {
    "model__max_depth": [3, 4, 6, 8, 10, None],
    "model__min_samples_split": [2, 5, 10],
    "model__min_samples_leaf": [1, 2, 4],
}
