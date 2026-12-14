from pathlib import Path
import pickle

from fastapi import FastAPI
from fastapi.staticfiles import StaticFiles
from fastapi.middleware.cors import CORSMiddleware

from PatientDetails import PatientData

BASE_DIR = Path(__file__).resolve().parent
with (BASE_DIR / "rf.pkl").open("rb") as pickle_in:
    classifier = pickle.load(pickle_in)

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "https://heartdisease-prediction-frontend.onrender.com",
        "http://localhost:5500",
        "http://127.0.0.1:5500",
        "http://localhost:8000",
        "http://127.0.0.1:8000",
    ],
    allow_credentials=False,
    allow_methods=["POST"],
    allow_headers=["Content-Type"],
)

@app.post("/predict")
def predict(data: PatientData):
    features = [[
        data.age,
        data.sex,
        data.cp,
        data.trestbps,
        data.chol,
        data.fbs,
        data.restecg,
        data.thalach,
        data.exang,
        data.oldpeak,
        data.slope,
        data.ca,
        data.thal,
    ]]
    prediction = classifier.predict(features)
    confidence = classifier.predict_proba(features)
    if prediction[0] == 1:
        return {"prediction": "The patient has heart disease. Confidence: {:.2f}%".format(confidence[0][1] * 100)}
    else:
        return {"prediction": "The patient does not have heart disease. Confidence: {:.2f}%".format(confidence[0][0] * 100)}


app.mount("/", StaticFiles(directory=BASE_DIR / "frontend", html=True), name="frontend")