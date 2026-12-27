"""
Evaluation & Explainability (XAI) Utilities
- Regression Metrics: MAE, MSE, RMSE, R2
- Classification Metrics: Accuracy, Precision, Recall, F1, ROC_AUC, Confusion_Matrix, Brier_Score
- SHAP Feature Explainability
"""

from typing import Any, Dict, List
import numpy as np
import shap
from sklearn.metrics import (
    accuracy_score,
    brier_score_loss,
    confusion_matrix,
    f1_score,
    mean_absolute_error,
    mean_squared_error,
    precision_score,
    r2_score,
    recall_score,
    roc_auc_score,
)


def evaluate_regression(y_true: np.ndarray, y_pred: np.ndarray) -> Dict[str, float]:
    mse = float(mean_squared_error(y_true, y_pred))
    return {
        "MAE": round(float(mean_absolute_error(y_true, y_pred)), 4),
        "MSE": round(mse, 4),
        "RMSE": round(float(np.sqrt(mse)), 4),
        "R2": round(float(r2_score(y_true, y_pred)), 4),
    }


def evaluate_classification(
    y_true: np.ndarray, y_pred: np.ndarray, y_prob: np.ndarray
) -> Dict[str, Any]:
    return {
        "Accuracy": round(float(accuracy_score(y_true, y_pred)), 4),
        "Precision": round(float(precision_score(y_true, y_pred, zero_division=0)), 4),
        "Recall": round(float(recall_score(y_true, y_pred, zero_division=0)), 4),
        "F1": round(float(f1_score(y_true, y_pred, zero_division=0)), 4),
        "ROC_AUC": round(float(roc_auc_score(y_true, y_prob)), 4),
        "Brier_Score": round(float(brier_score_loss(y_true, y_prob)), 4),
        "Confusion_Matrix": confusion_matrix(y_true, y_pred).tolist(),
    }


def explain_with_shap(
    model: Any, X_sample: np.ndarray, feature_names: List[str]
) -> Dict[str, float]:
    explainer = shap.Explainer(model)
    shap_values = explainer(X_sample)
    return {
        name: round(float(val), 4)
        for name, val in zip(feature_names, shap_values.values[0])
    }
