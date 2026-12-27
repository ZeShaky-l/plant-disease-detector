import torch
import numpy as np
import matplotlib.pyplot as plt

from pathlib import Path
from sklearn.metrics import (
    accuracy_score,
    classification_report,
    confusion_matrix,
    precision_score,
    recall_score,
    f1_score
)

from models.architecture import PlantDiseaseCNN
from datasets.dataloader import create_dataloaders


DEVICE = torch.device(
    "cuda" if torch.cuda.is_available() else "cpu"
)

NUM_CLASSES = 15

PIPELINE_ROOT = Path(__file__).resolve().parents[1]

CHECKPOINT_PATH = (
    PIPELINE_ROOT / "checkpoints" / "best_model.pth"
)

OUTPUT_DIR = PIPELINE_ROOT / "evaluation"


def evaluate_model():

    print(f"Using device: {DEVICE}")

    # Load test dataset
    _, _, test_loader = create_dataloaders()

    print(f"Testing batches: {len(test_loader)}")

    # Initialize model
    model = PlantDiseaseCNN(num_classes=NUM_CLASSES).to(DEVICE)

    # Load best checkpoint
    checkpoint = torch.load(
        CHECKPOINT_PATH,
        map_location=DEVICE
    )

    model.load_state_dict(checkpoint["model_state_dict"])

    model.eval()

    print(
        f"\nLoaded checkpoint from epoch: "
        f"{checkpoint['epoch']}"
    )

    # Store predictions and actual labels
    all_predictions = []
    all_labels = []

    print("\nEvaluating model...\n")

    with torch.no_grad():

        for images, labels in test_loader:

            images = images.to(DEVICE)
            labels = labels.to(DEVICE)

            outputs = model(images)

            _, predicted = torch.max(outputs, 1)

            all_predictions.extend(
                predicted.cpu().numpy()
            )

            all_labels.extend(
                labels.cpu().numpy()
            )

    # Convert to NumPy arrays
    all_predictions = np.array(all_predictions)
    all_labels = np.array(all_labels)

    # Calculate metrics
    accuracy = accuracy_score(
        all_labels,
        all_predictions
    )

    precision = precision_score(
        all_labels,
        all_predictions,
        average="macro",
        zero_division=0
    )

    recall = recall_score(
        all_labels,
        all_predictions,
        average="macro",
        zero_division=0
    )

    f1 = f1_score(
        all_labels,
        all_predictions,
        average="macro",
        zero_division=0
    )

    print("=" * 50)
    print("MODEL EVALUATION RESULTS")
    print("=" * 50)

    print(f"Test Accuracy:  {accuracy * 100:.2f}%")
    print(f"Precision:      {precision * 100:.2f}%")
    print(f"Recall:         {recall * 100:.2f}%")
    print(f"F1 Score:       {f1 * 100:.2f}%")

    # Classification report
    report = classification_report(
        all_labels,
        all_predictions,
        labels=list(range(NUM_CLASSES)),
        zero_division=0
    )

    print("\nCLASSIFICATION REPORT")
    print(report)

    # Confusion matrix
    cm = confusion_matrix(
        all_labels,
        all_predictions,
        labels=list(range(NUM_CLASSES))
    )

    OUTPUT_DIR.mkdir(parents=True, exist_ok=True)

    # Save classification report
    with open(
        OUTPUT_DIR / "classification_report.txt",
        "w"
    ) as file:

        file.write(report)

    # Plot confusion matrix
    plt.figure(figsize=(12, 10))

    plt.imshow(cm)

    plt.title("Plant Disease CNN - Confusion Matrix")

    plt.xlabel("Predicted Label")
    plt.ylabel("Actual Label")

    plt.colorbar()

    plt.xticks(range(NUM_CLASSES))
    plt.yticks(range(NUM_CLASSES))

    plt.tight_layout()

    plt.savefig(
        OUTPUT_DIR / "confusion_matrix.png",
        dpi=300
    )

    plt.close()

    print("\nEvaluation completed!")

    print(f"Results saved in: {OUTPUT_DIR}")


if __name__ == "__main__":
    evaluate_model()