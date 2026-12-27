"""
Data Splitting (70% Train / 15% Validation / 15% Test) & Preprocessing Pipeline.
Handles both numeric and mixed-type categorical columns cleanly.
"""

from typing import List, Tuple
import numpy as np
import pandas as pd
from sklearn.compose import ColumnTransformer
from sklearn.impute import SimpleImputer
from sklearn.model_selection import KFold, StratifiedKFold, train_test_split
from sklearn.pipeline import Pipeline
from sklearn.preprocessing import FunctionTransformer, OneHotEncoder, StandardScaler


def _to_str_array(X):
    return pd.DataFrame(X).astype(str).values


def split_train_val_test(
    df: pd.DataFrame,
    target_col: str,
    stratify: bool = False,
    random_state: int = 42,
) -> Tuple[pd.DataFrame, pd.DataFrame, pd.DataFrame, pd.Series, pd.Series, pd.Series]:
    X = df.drop(columns=[target_col])
    y = df[target_col]

    strat = y if stratify else None
    X_train, X_temp, y_train, y_temp = train_test_split(
        X, y, test_size=0.30, random_state=random_state, stratify=strat
    )

    strat_temp = y_temp if stratify else None
    X_val, X_test, y_val, y_test = train_test_split(
        X_temp, y_temp, test_size=0.50, random_state=random_state, stratify=strat_temp
    )

    return X_train, X_val, X_test, y_train, y_val, y_test


def build_preprocessor(X: pd.DataFrame) -> ColumnTransformer:
    """Build ColumnTransformer for numeric & categorical columns while dropping high-cardinality ID/URL text."""
    drop_text_cols = [
        c for c in X.columns
        if any(k in c.lower() for k in ["url", "description", "notes", "slug", "id"])
        and X[c].dtype == object
    ]
    X_clean = X.drop(columns=drop_text_cols, errors="ignore")

    numeric_features = X_clean.select_dtypes(include=[np.number]).columns.tolist()
    categorical_features = X_clean.select_dtypes(exclude=[np.number]).columns.tolist()

    transformers = []
    if numeric_features:
        numeric_transformer = Pipeline(
            steps=[
                ("imputer", SimpleImputer(strategy="median")),
                ("scaler", StandardScaler()),
            ]
        )
        transformers.append(("num", numeric_transformer, numeric_features))

    if categorical_features:
        categorical_transformer = Pipeline(
            steps=[
                ("to_str", FunctionTransformer(_to_str_array, feature_names_out="one-to-one")),
                ("imputer", SimpleImputer(strategy="most_frequent")),
                (
                    "onehot",
                    OneHotEncoder(
                        handle_unknown="ignore",
                        max_categories=25,
                        sparse_output=False,
                    ),
                ),
            ]
        )
        transformers.append(("cat", categorical_transformer, categorical_features))

    return ColumnTransformer(transformers=transformers, remainder="drop")


def build_numeric_preprocessor(numeric_features: List[str]) -> ColumnTransformer:
    numeric_transformer = Pipeline(
        steps=[
            ("imputer", SimpleImputer(strategy="median")),
            ("scaler", StandardScaler()),
        ]
    )
    return ColumnTransformer(
        transformers=[("num", numeric_transformer, numeric_features)],
        remainder="drop",
    )


def get_cv_splitter(is_classification: bool = False, n_splits: int = 5, random_state: int = 42):
    if is_classification:
        return StratifiedKFold(n_splits=n_splits, shuffle=True, random_state=random_state)
    return KFold(n_splits=n_splits, shuffle=True, random_state=random_state)
