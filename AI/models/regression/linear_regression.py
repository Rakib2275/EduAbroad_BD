"""1. Linear Regression model for Chance of Admit (0 to 1)."""

from sklearn.linear_model import LinearRegression


def build_model(**kwargs) -> LinearRegression:
    return LinearRegression(**kwargs)


PARAM_GRID = {
    "model__fit_intercept": [True, False],
}
