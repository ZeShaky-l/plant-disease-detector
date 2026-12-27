from pydantic import BaseModel, Field
from typing import List


class HealthResponse(BaseModel):
    status: str
    message: str


class TopPrediction(BaseModel):
    class_id: int
    disease: str
    confidence: float


class PredictionResult(BaseModel):
    prediction: str
    confidence: float
    top_predictions: List[TopPrediction]


class PredictionResponse(BaseModel):
    success: bool
    result: PredictionResult


class DiseaseClass(BaseModel):
    class_id: int
    disease: str


class ClassesResponse(BaseModel):
    total_classes: int
    classes: List[DiseaseClass]


class ModelInfoResponse(BaseModel):
    model_name: str
    architecture: str
    framework: str
    input_size: List[int]
    number_of_classes: int
    device: str
    checkpoint_epoch: int