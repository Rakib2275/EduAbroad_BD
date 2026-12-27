from models.regression.linear_regression import build_model as build_linear_regression
from models.regression.ridge_regression import build_model as build_ridge_regression
from models.regression.decision_tree_regressor import build_model as build_decision_tree_regressor
from models.regression.random_forest_regressor import build_model as build_random_forest_regressor
from models.regression.svr_regressor import build_model as build_svr_regressor
from models.regression.xgboost_regressor import build_model as build_xgboost_regressor
from models.regression.lightgbm_regressor import build_model as build_lightgbm_regressor
from models.regression.hist_gradient_boosting_regressor import (
    build_model as build_hist_gradient_boosting_regressor,
)


def get_all_regression_models():
    return {
        "Linear Regression": build_linear_regression(),
        "Ridge Regression": build_ridge_regression(),
        "Decision Tree Regressor": build_decision_tree_regressor(),
        "Random Forest Regressor": build_random_forest_regressor(),
        "Support Vector Regression (SVR)": build_svr_regressor(),
        "XGBoost Regressor": build_xgboost_regressor(),
        "LightGBM Regressor": build_lightgbm_regressor(),
        "HistGradientBoosting Regressor": build_hist_gradient_boosting_regressor(),
    }
