from io import BytesIO

import pytest

from fastapi.testclient import TestClient
from PIL import Image

from app.main import app


# Reuse one client and one model initialization
@pytest.fixture(scope="module")
def client():
    with TestClient(app) as test_client:
        yield test_client


# -------------------------
# BASIC API TESTS
# -------------------------

def test_health_endpoint(client):
    response = client.get("/health")

    assert response.status_code == 200
    assert response.json()["status"] == "healthy"


def test_classes_endpoint(client):
    response = client.get("/api/v1/classes")

    assert response.status_code == 200

    data = response.json()

    assert data["total_classes"] == 15
    assert len(data["classes"]) == 15


def test_model_info_endpoint(client):
    response = client.get("/api/v1/model-info")

    assert response.status_code == 200

    data = response.json()

    assert data["model_name"] == "PlantDiseaseCNN"
    assert data["framework"] == "PyTorch"
    assert data["number_of_classes"] == 15
    assert data["checkpoint_epoch"] == 10


def test_prediction_endpoint(client):
    image = Image.new("RGB", (224, 224), color="green")

    image_bytes = BytesIO()
    image.save(image_bytes, format="PNG")
    image_bytes.seek(0)

    response = client.post(
        "/api/v1/predict",
        files={
            "file": ("test_leaf.png", image_bytes, "image/png")
        }
    )

    assert response.status_code == 200

    data = response.json()

    assert data["success"] is True

    result = data["result"]

    assert "prediction" in result
    assert "confidence" in result
    assert "top_predictions" in result
    assert len(result["top_predictions"]) == 3


# -------------------------
# UPLOAD VALIDATION TESTS
# -------------------------

def test_reject_non_image_file(client):
    response = client.post(
        "/api/v1/predict",
        files={
            "file": ("document.pdf", b"fake pdf content", "application/pdf")
        }
    )

    assert response.status_code == 400
    assert response.json()["detail"] == "Please upload a valid image file."


def test_reject_empty_file(client):
    response = client.post(
        "/api/v1/predict",
        files={
            "file": ("empty.png", b"", "image/png")
        }
    )

    assert response.status_code == 400
    assert response.json()["detail"] == "Uploaded file is empty."


def test_reject_corrupted_image(client):
    response = client.post(
        "/api/v1/predict",
        files={
            "file": ("corrupted.png", b"this is not an image", "image/png")
        }
    )

    assert response.status_code == 400
    assert response.json()["detail"] == "Unable to process the uploaded image."


def test_reject_oversized_file(client):
    oversized_content = b"x" * (10 * 1024 * 1024 + 1)

    response = client.post(
        "/api/v1/predict",
        files={
            "file": ("large.png", oversized_content, "image/png")
        }
    )

    assert response.status_code == 413
    assert response.json()["detail"] == "Image size exceeds the 10 MB limit."


# -------------------------
# IMAGE SECURITY TESTS
# -------------------------

def test_reject_excessive_image_dimensions(client, monkeypatch):
    from app.api import predict

    monkeypatch.setattr(
        predict,
        "MAX_IMAGE_DIMENSION",
        10
    )

    image = Image.new("RGB", (11, 5), color="green")

    image_bytes = BytesIO()
    image.save(image_bytes, format="PNG")
    image_bytes.seek(0)

    response = client.post(
        "/api/v1/predict",
        files={
            "file": ("large_dimensions.png", image_bytes, "image/png")
        }
    )

    assert response.status_code == 400
    assert response.json()["detail"] == "Image dimensions are too large."


def test_reject_excessive_pixel_count(client, monkeypatch):
    from app.api import predict

    monkeypatch.setattr(
        predict,
        "MAX_IMAGE_PIXELS",
        100
    )

    image = Image.new("RGB", (11, 10), color="green")

    image_bytes = BytesIO()
    image.save(image_bytes, format="PNG")
    image_bytes.seek(0)

    response = client.post(
        "/api/v1/predict",
        files={
            "file": ("too_many_pixels.png", image_bytes, "image/png")
        }
    )

    assert response.status_code == 400
    assert response.json()["detail"] == "Image contains too many pixels."


def test_reject_decompression_bomb_warning(client, monkeypatch):
    monkeypatch.setattr(
        Image,
        "MAX_IMAGE_PIXELS",
        100
    )

    image = Image.new("RGB", (11, 10), color="green")

    image_bytes = BytesIO()
    image.save(image_bytes, format="PNG")
    image_bytes.seek(0)

    response = client.post(
        "/api/v1/predict",
        files={
            "file": ("decompression_bomb.png", image_bytes, "image/png")
        }
    )

    assert response.status_code == 400
    assert response.json()["detail"] == "Unable to process the uploaded image."