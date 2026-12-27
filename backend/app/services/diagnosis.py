from PIL import Image

from ml_pipeline.inference.predict import PlantDiseasePredictor


class DiagnosisService:

    def __init__(self):
        self.predictor = PlantDiseasePredictor()

    def predict_image(self, image: Image.Image):
        result = self.predictor.predict(image)
        return result

    def get_supported_classes(self):
        return [
            {
                "class_id": class_id,
                "disease": disease
            }
            for class_id, disease in self.predictor.class_mapping.items()
        ]

    def get_model_info(self):

        checkpoint = self.predictor.checkpoint_info

        return {
            "model_name": "PlantDiseaseCNN",
            "architecture": "Custom Convolutional Neural Network",
            "framework": "PyTorch",
            "input_size": [224, 224],
            "number_of_classes": len(self.predictor.class_mapping),
            "device": str(self.predictor.device),
            "checkpoint_epoch": checkpoint["epoch"]
        }