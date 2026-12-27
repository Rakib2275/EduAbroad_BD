"""2. K-Nearest Neighbors (KNN) model for Admit / Not Admit (0 or 1)."""

from sklearn.neighbors import KNeighborsClassifier


def build_model(n_neighbors: int = 7, **kwargs) -> KNeighborsClassifier:
    return KNeighborsClassifier(n_neighbors=n_neighbors, **kwargs)


PARAM_GRID = {
    "model__n_neighbors": [3, 5, 7, 9, 11, 15],
    "model__weights": ["uniform", "distance"],
}
