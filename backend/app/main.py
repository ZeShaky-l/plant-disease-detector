from contextlib import asynccontextmanager

from fastapi import FastAPI

from app.services.diagnosis import DiagnosisService
from app.api.predict import router as prediction_router

from app.schemas.responses import HealthResponse


@asynccontextmanager
async def lifespan(app: FastAPI):

    print("Initializing Plant Disease Detector...")

    app.state.diagnosis_service = DiagnosisService()

    print("Plant Disease Detector initialized successfully!")

    yield

    print("Shutting down Plant Disease Detector...")


app = FastAPI(
    title="Plant Disease Detector API",
    description="CNN-powered plant disease classification API.",
    version="1.0.0",
    lifespan=lifespan
)


app.include_router(
    prediction_router,
    prefix="/api/v1",
    tags=["Prediction"]
)


@app.get(
    "/health",
    response_model=HealthResponse
)
def health_check():

    return {
        "status": "healthy",
        "message": "Plant Disease Detector API is running."
    }