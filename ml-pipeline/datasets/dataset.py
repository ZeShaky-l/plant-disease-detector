import pandas as pd
from pathlib import Path
from PIL import Image
from torch.utils.data import Dataset


class PlantDiseaseDataset(Dataset):

    def __init__(self, csv_file, transform=None):

        self.data = pd.read_csv(csv_file)
        self.transform = transform

        required_columns = {"path", "label", "label_id"}

        missing_columns = required_columns - set(self.data.columns)

        if missing_columns:
            raise ValueError(
                f"Missing columns in CSV: {missing_columns}"
            )

        if self.data.empty:
            raise ValueError("Dataset is empty.")

        if self.data["path"].isna().any():
            raise ValueError("Some image paths are missing.")

        if self.data["label_id"].isna().any():
            raise ValueError("Some labels are missing.")

        self.data["label_id"] = self.data["label_id"].astype(int)

    def __len__(self):
        return len(self.data)

    def __getitem__(self, index):

        row = self.data.iloc[index]

        image_path = Path(row["path"])
        label = int(row["label_id"])

        if not image_path.is_file():
            raise FileNotFoundError(
                f"Image not found: {image_path}"
            )

        with Image.open(image_path) as image:
            image = image.convert("RGB")

        if self.transform:
            image = self.transform(image)

        return image, label