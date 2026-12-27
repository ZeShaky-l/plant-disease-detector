from torch.utils.data import DataLoader
from datasets.dataset import PlantDiseaseDataset

from preprocessing.transforms import (train_transforms, validation_transforms, test_transforms)
from pathlib import Path


BATCH_SIZE = 32
NUM_WORKERS = 0
PIPELINE_ROOT = Path(__file__).resolve().parents[1]
PROCESSED_DIR = PIPELINE_ROOT / "datasets" / "processed"

def create_dataloaders():
    train_dataset = PlantDiseaseDataset(
        PROCESSED_DIR / "train.csv",
        transform=train_transforms
    )
    validation_dataset = PlantDiseaseDataset(
        PROCESSED_DIR / "validation.csv",
        transform=validation_transforms
    )
    test_dataset = PlantDiseaseDataset(
        PROCESSED_DIR / "test.csv",
        transform=test_transforms
    )

    train_loader = DataLoader (
        train_dataset,
        batch_size=BATCH_SIZE,
        shuffle=True,
        num_workers=NUM_WORKERS
    )
    validation_loader = DataLoader(
    validation_dataset,
    batch_size=BATCH_SIZE,
    shuffle=False,
    num_workers=NUM_WORKERS
    )

    test_loader = DataLoader(
        test_dataset,
        batch_size=BATCH_SIZE,
        shuffle=False,
        num_workers=NUM_WORKERS
    )

    return train_loader, validation_loader, test_loader