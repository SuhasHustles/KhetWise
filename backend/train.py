"""Train the KhetWise crop model and save it with its metadata.

    python train.py [path/to/crop_recommendation.csv]

Outputs (in ./model): crop_model.joblib and model_meta.json.
The feature order is stored in the metadata and is the single source of truth
for the API, so training and serving can never disagree.
"""
import json
import sys
from datetime import datetime, timezone
from pathlib import Path

import joblib
import pandas as pd
import sklearn
from sklearn.ensemble import RandomForestClassifier
from sklearn.metrics import accuracy_score, classification_report
from sklearn.model_selection import StratifiedKFold, cross_val_score, train_test_split

FEATURES = ["N", "P", "K", "temperature", "humidity", "ph", "rainfall"]
TARGET = "label"
HERE = Path(__file__).parent
OUT = HERE / "model"

csv = Path(sys.argv[1]) if len(sys.argv) > 1 else HERE / "data" / "crop_recommendation.csv"
df = pd.read_csv(csv)
missing = [c for c in FEATURES + [TARGET] if c not in df.columns]
if missing:
    sys.exit(f"Dataset is missing columns: {missing}")
df = df[FEATURES + [TARGET]].dropna().drop_duplicates()

X, y = df[FEATURES], df[TARGET]
X_tr, X_te, y_tr, y_te = train_test_split(X, y, test_size=0.2, stratify=y, random_state=42)

model = RandomForestClassifier(n_estimators=300, random_state=42, n_jobs=-1)
model.fit(X_tr, y_tr)
pred = model.predict(X_te)
test_acc = accuracy_score(y_te, pred)
cv = cross_val_score(
    RandomForestClassifier(n_estimators=300, random_state=42, n_jobs=-1),
    X, y, cv=StratifiedKFold(5, shuffle=True, random_state=42),
)
print(classification_report(y_te, pred))
print(f"Hold-out accuracy: {test_acc:.4f}   5-fold CV: {cv.mean():.4f} +/- {cv.std():.4f}")

# Final model uses all rows; the hold-out score above is the honest estimate.
model.fit(X, y)
OUT.mkdir(exist_ok=True)
joblib.dump(model, OUT / "crop_model.joblib")
meta = {
    "name": "Random forest",
    "features": FEATURES,
    "classes": [str(c) for c in model.classes_],
    "records": int(len(df)),
    "holdout_accuracy": round(float(test_acc), 4),
    "cv_accuracy": round(float(cv.mean()), 4),
    "feature_importance": {f: round(float(v), 4) for f, v in zip(FEATURES, model.feature_importances_)},
    "sklearn_version": sklearn.__version__,
    "trained_at": datetime.now(timezone.utc).isoformat(timespec="seconds"),
    "dataset": csv.name,
}
(OUT / "model_meta.json").write_text(json.dumps(meta, indent=2))
print("Saved model to", OUT)
