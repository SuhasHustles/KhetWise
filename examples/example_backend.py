"""EXAMPLE backend showing the API contract the frontend expects.

Replace the training code with loading your own saved model.

    pip install fastapi uvicorn scikit-learn pandas
    CROP_DATA=path/to/Crop_recommendation.csv uvicorn example_backend:app --app-dir examples --port 8000
"""
import os

import pandas as pd
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from sklearn.ensemble import RandomForestClassifier

# Must match the column order used in training. Add "humidity" if your model uses it.
FEATURES = ["N", "P", "K", "temperature", "ph", "rainfall"]

data = pd.read_csv(os.environ["CROP_DATA"])
model = RandomForestClassifier(n_estimators=200, random_state=42).fit(data[FEATURES], data["label"])

app = FastAPI()
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://localhost:4173"],
    allow_methods=["POST"],
    allow_headers=["Content-Type"],
)


class Reading(BaseModel):
    N: float
    P: float
    K: float
    temperature: float
    ph: float
    rainfall: float


@app.post("/predict")
def predict(reading: Reading):
    row = pd.DataFrame([reading.model_dump()])[FEATURES]
    ranked = sorted(zip(model.classes_, model.predict_proba(row)[0]), key=lambda x: -x[1])
    return {
        "crop": ranked[0][0],
        "confidence": float(ranked[0][1]),
        "alternatives": [{"crop": c, "confidence": float(p)} for c, p in ranked[1:4] if p > 0],
        "model": "Random forest (example)",
    }
