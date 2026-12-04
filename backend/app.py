"""KhetWise API. Run:  uvicorn app:app --port 8000   (after `python train.py`)"""
import json
import os
from pathlib import Path

import joblib
import pandas as pd
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from fastapi.exceptions import RequestValidationError
from pydantic import BaseModel, Field

MODEL_DIR = Path(__file__).parent / "model"
try:
    model = joblib.load(MODEL_DIR / "crop_model.joblib")
    meta = json.loads((MODEL_DIR / "model_meta.json").read_text())
except FileNotFoundError:
    raise SystemExit("Model not found. Run `python train.py` first.")

FEATURES = meta["features"]  # exact training order
# Hard sanity limits (physically impossible values are rejected).
LIMITS = {"N": (0, 300), "P": (0, 300), "K": (0, 300), "temperature": (-10, 60),
          "humidity": (0, 100), "ph": (0, 14), "rainfall": (0, 5000)}

app = FastAPI(title="KhetWise API")
origins = os.environ.get("CORS_ORIGINS", "http://localhost:5173,http://localhost:4173").split(",")
app.add_middleware(CORSMiddleware, allow_origins=origins, allow_methods=["GET", "POST"], allow_headers=["Content-Type"])


class Reading(BaseModel):
    N: float = Field(ge=LIMITS["N"][0], le=LIMITS["N"][1])
    P: float = Field(ge=LIMITS["P"][0], le=LIMITS["P"][1])
    K: float = Field(ge=LIMITS["K"][0], le=LIMITS["K"][1])
    temperature: float = Field(ge=LIMITS["temperature"][0], le=LIMITS["temperature"][1])
    humidity: float = Field(ge=LIMITS["humidity"][0], le=LIMITS["humidity"][1])
    ph: float = Field(ge=LIMITS["ph"][0], le=LIMITS["ph"][1])
    rainfall: float = Field(ge=LIMITS["rainfall"][0], le=LIMITS["rainfall"][1])


@app.exception_handler(RequestValidationError)
async def validation_handler(_, exc: RequestValidationError):
    # The frontend expects {"detail": "message"}.
    first = exc.errors()[0]
    field = ".".join(str(p) for p in first["loc"] if p != "body")
    return JSONResponse(status_code=422, content={"detail": f"Invalid value for {field}: {first['msg']}"})


@app.get("/health")
def health():
    return {"status": "ok", "model": meta["name"], "features": FEATURES, "classes": len(meta["classes"]),
            "holdout_accuracy": meta["holdout_accuracy"], "trained_at": meta["trained_at"]}


@app.get("/model-info")
def model_info():
    return meta


@app.post("/predict")
def predict(reading: Reading):
    row = pd.DataFrame([reading.model_dump()])[FEATURES]  # enforce training order
    try:
        probs = model.predict_proba(row)[0]
    except Exception as e:  # pragma: no cover
        raise HTTPException(status_code=500, detail=f"Prediction failed: {e}")
    ranked = sorted(zip(model.classes_, probs), key=lambda x: -x[1])
    return {
        "crop": str(ranked[0][0]),
        "confidence": float(ranked[0][1]),
        "alternatives": [{"crop": str(c), "confidence": float(p)} for c, p in ranked[1:4] if p > 0],
        "model": f"{meta['name']} (hold-out accuracy {meta['holdout_accuracy']:.1%})",
    }
