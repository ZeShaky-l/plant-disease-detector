"""Default settings for future model training runs."""

from dataclasses import dataclass
from pathlib import Path


@dataclass(frozen=True)
class TrainingConfig:
    """Run settings with image dimensions in (height, width) order."""

    batch_size: int = 32
    learning_rate: float = 0.001
    num_epochs: int = 10
    image_size: tuple[int, int] = (224, 224)
    num_workers: int = 0
    random_seed: int = 42
    checkpoint_dir: Path = Path(__file__).resolve().parents[1] / "checkpoints"
