from models.classification.logistic_regression import build_model as build_logistic_regression
from models.classification.knn_classifier import build_model as build_knn_classifier
from models.classification.decision_tree_classifier import build_model as build_decision_tree_classifier
from models.classification.random_forest_classifier import build_model as build_random_forest_classifier
from models.classification.svm_classifier import build_model as build_svm_classifier
from models.classification.xgboost_classifier import build_model as build_xgboost_classifier
from models.classification.lightgbm_classifier import build_model as build_lightgbm_classifier
from models.classification.hist_gradient_boosting_classifier import (
    build_model as build_hist_gradient_boosting_classifier,
)


def get_all_classification_models():
    return {
        "Logistic Regression": build_logistic_regression(),
        "K-Nearest Neighbors (KNN)": build_knn_classifier(),
        "Decision Tree": build_decision_tree_classifier(),
        "Random Forest": build_random_forest_classifier(),
        "Support Vector Machine (SVM)": build_svm_classifier(),
        "XGBoost Classifier": build_xgboost_classifier(),
        "LightGBM Classifier": build_lightgbm_classifier(),
        "HistGradientBoosting Classifier": build_hist_gradient_boosting_classifier(),
    }
