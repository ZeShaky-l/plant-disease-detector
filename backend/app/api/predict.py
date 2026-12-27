from io import BytesIO
import warnings

from fastapi import APIRouter, File, HTTPException, Request, UploadFile
from PIL import Image, UnidentifiedImageError

from app.schemas.responses import (
    PredictionResponse,
    ClassesResponse,
    ModelInfoResponse
)

router = APIRouter()

# Upload restrictions
MAX_FILE_SIZE = 10 * 1024 * 1024
CHUNK_SIZE = 1024 * 1024

# Image restrictions
MAX_IMAGE_PIXELS = 25_000_000
MAX_IMAGE_DIMENSION = 10_000


@router.post(
    "/predict",
    response_model=PredictionResponse
)
async def predict_disease(
    request: Request,
    file: UploadFile = File(...)
):
    try:
        # 1. Validate MIME type
        if not file.content_type or not file.content_type.startswith("image/"):
            raise HTTPException(
                status_code=400,
                detail="Please upload a valid image file."
            )

        # 2. Read file in chunks
        contents = bytearray()

        while True:
            chunk = await file.read(CHUNK_SIZE)

            if not chunk:
                break

            if len(contents) + len(chunk) > MAX_FILE_SIZE:
                raise HTTPException(
                    status_code=413,
                    detail="Image size exceeds the 10 MB limit."
                )

            contents.extend(chunk)

        # 3. Reject empty files
        if not contents:
            raise HTTPException(
                status_code=400,
                detail="Uploaded file is empty."
            )

        # 4. Validate image
        try:
            with warnings.catch_warnings():
                warnings.simplefilter(
                    "error",
                    Image.DecompressionBombWarning
                )

                image = Image.open(BytesIO(contents))

                width, height = image.size

                if (
                    width > MAX_IMAGE_DIMENSION
                    or height > MAX_IMAGE_DIMENSION
                ):
                    raise HTTPException(
                        status_code=400,
                        detail="Image dimensions are too large."
                    )

                if width * height > MAX_IMAGE_PIXELS:
                    raise HTTPException(
                        status_code=400,
                        detail="Image contains too many pixels."
                    )

                image.verify()

                # Reopen after verification
                image = Image.open(BytesIO(contents))
                image.load()
                image = image.convert("RGB")

        except HTTPException:
            raise

        except (
            UnidentifiedImageError,
            OSError,
            Image.DecompressionBombError,
            Image.DecompressionBombWarning
        ):
            raise HTTPException(
                status_code=400,
                detail="Unable to process the uploaded image."
            )

        # 5. Generate prediction
        diagnosis_service = request.app.state.diagnosis_service

        result = diagnosis_service.predict_image(image)

        return {
            "success": True,
            "result": result
        }

    finally:
        await file.close()


@router.get(
    "/classes",
    response_model=ClassesResponse
)
def get_supported_classes(request: Request):

    diagnosis_service = request.app.state.diagnosis_service

    classes = diagnosis_service.get_supported_classes()

    return {
        "total_classes": len(classes),
        "classes": classes
    }


@router.get(
    "/model-info",
    response_model=ModelInfoResponse
)
def get_model_info(request: Request):

    diagnosis_service = request.app.state.diagnosis_service

    return diagnosis_service.get_model_info()