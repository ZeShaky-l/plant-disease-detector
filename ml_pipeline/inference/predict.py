import torch
import pandas as pd

from pathlib import Path
from PIL import Image

from ml_pipeline.models.architecture import PlantDiseaseCNN
from ml_pipeline.preprocessing.transforms import validation_transforms


# --------------------------------------------------
# CONFIGURATION
# --------------------------------------------------

DEVICE = torch.device(
    "cuda" if torch.cuda.is_available() else "cpu"
)

NUM_CLASSES = 15

PIPELINE_ROOT = Path(__file__).resolve().parents[1]

CHECKPOINT_PATH = (
    PIPELINE_ROOT / "checkpoints" / "best_model.pth"
)

TRAIN_CSV_PATH = (
    PIPELINE_ROOT / "datasets" / "processed" / "train.csv"
)


# --------------------------------------------------
# PREDICTION ENGINE
# --------------------------------------------------

class PlantDiseasePredictor:

    def __init__(self):

        print(f"Loading model on: {DEVICE}")

        # Load class mapping
        self.class_mapping = self.load_class_mapping()

        # Initialize CNN
        self.model = PlantDiseaseCNN(
            num_classes=NUM_CLASSES
        ).to(DEVICE)

        # Load trained checkpoint
        checkpoint = torch.load(
            CHECKPOINT_PATH,
            map_location=DEVICE,
            weights_only=True
        )
        self.checkpoint_info = checkpoint
        self.device = DEVICE

        self.model.load_state_dict(
            checkpoint["model_state_dict"]
        )

        # Set model to evaluation mode
        self.model.eval()

        print("Model loaded successfully!")

        print(
            f"Checkpoint epoch: {checkpoint['epoch']}"
        )


    # --------------------------------------------------
    # LOAD CLASS MAPPING
    # --------------------------------------------------

    def load_class_mapping(self):

        data = pd.read_csv(TRAIN_CSV_PATH)

        mapping = (
            data[["label_id", "label"]]
            .drop_duplicates()
            .sort_values("label_id")
        )

        mapping_dict = {
            int(row.label_id): row.label
            for row in mapping.itertuples(index=False)
        }

        expected_ids = set(range(NUM_CLASSES))

        if set(mapping_dict.keys()) != expected_ids:
            raise ValueError(
                "Class mapping must contain IDs 0 through 14."
            )

        if len(mapping_dict) != NUM_CLASSES:
            raise ValueError(
                "Incorrect number of disease classes."
            )

        return mapping_dict


    # --------------------------------------------------
    # IMAGE PREPROCESSING
    # --------------------------------------------------

    def preprocess_image(self, image):

        image = image.convert("RGB")

        image_tensor = validation_transforms(image)

        # Add batch dimension
        image_tensor = image_tensor.unsqueeze(0)

        return image_tensor.to(DEVICE)


    # --------------------------------------------------
    # PREDICTION
    # --------------------------------------------------

    def predict(self, image):

        # Preprocess image
        image_tensor = self.preprocess_image(image)

        # Disable gradient calculations
        with torch.inference_mode():

            outputs = self.model(image_tensor)

            probabilities = torch.softmax(
                outputs,
                dim=1
            )

            # Get top 3 predictions
            confidence, predicted_classes = torch.topk(
                probabilities,
                k=3,
                dim=1
            )

        # Prepare results
        predictions = []

        for class_id, score in zip(
            predicted_classes[0],
            confidence[0]
        ):

            class_id = class_id.item()

            predictions.append({
                "class_id": class_id,
                "disease": self.class_mapping[class_id],
                "confidence": round(
                    score.item() * 100,
                    2
                )
            })

        return {
            "prediction": predictions[0]["disease"],
            "confidence": predictions[0]["confidence"],
            "top_predictions": predictions
        }


    # --------------------------------------------------
    # PREDICTION FROM IMAGE PATH
    # --------------------------------------------------

    def predict_from_path(self, image_path):

        image_path = Path(image_path)

        if not image_path.is_file():
            raise FileNotFoundError(
                f"Image not found: {image_path}"
            )

        with Image.open(image_path) as image:

            return self.predict(image)