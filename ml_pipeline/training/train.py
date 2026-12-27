import torch
import torch.nn as nn
import torch.optim as optim

import random
import numpy as np

from models.architecture import PlantDiseaseCNN
from training.config import TrainingConfig
from datasets.dataloader import create_dataloaders


# Select computation device
DEVICE = torch.device(
    "cuda" if torch.cuda.is_available() else "cpu"
)


def initialize_training(model, config):

    criterion = nn.CrossEntropyLoss()

    optimizer = optim.Adam(
        model.parameters(),
        lr=config.learning_rate,
        weight_decay=config.weight_decay
    )

    return criterion, optimizer


def train_one_epoch(model, train_loader, criterion, optimizer):

    model.train()

    total_loss = 0.0
    correct_predictions = 0
    total_images = 0

    for images, labels in train_loader:

        images = images.to(DEVICE)
        labels = labels.to(DEVICE)

        optimizer.zero_grad()

        outputs = model(images)

        loss = criterion(outputs, labels)

        loss.backward()

        optimizer.step()

        total_loss += loss.item()

        _, predicted = torch.max(outputs, 1)

        total_images += labels.size(0)

        correct_predictions += (predicted == labels).sum().item()

    average_loss = total_loss / len(train_loader)

    accuracy = (correct_predictions / total_images) * 100

    return average_loss, accuracy


def validate_model(model, val_loader, criterion):

    model.eval()

    total_loss = 0.0
    correct_predictions = 0
    total_images = 0

    with torch.no_grad():

        for images, labels in val_loader:

            images = images.to(DEVICE)
            labels = labels.to(DEVICE)

            outputs = model(images)

            loss = criterion(outputs, labels)

            total_loss += loss.item()

            _, predicted = torch.max(outputs, 1)

            total_images += labels.size(0)

            correct_predictions += (predicted == labels).sum().item()

    average_loss = total_loss / len(val_loader)

    accuracy = (correct_predictions / total_images) * 100

    return average_loss, accuracy


def train_model():

    config = TrainingConfig()

    # Reproducibility
    random.seed(config.random_seed)
    np.random.seed(config.random_seed)
    torch.manual_seed(config.random_seed)

    if torch.cuda.is_available():
        torch.cuda.manual_seed_all(config.random_seed)

    print(f"Using device: {DEVICE}")

    # Load datasets
    train_loader, val_loader, test_loader = create_dataloaders()

    print(f"Training batches: {len(train_loader)}")
    print(f"Validation batches: {len(val_loader)}")
    print(f"Testing batches: {len(test_loader)}")

    # Initialize model
    model = PlantDiseaseCNN(num_classes=15).to(DEVICE)

    # Initialize loss function and optimizer
    criterion, optimizer = initialize_training(model, config)

    # Initialize learning rate scheduler
    scheduler = optim.lr_scheduler.ReduceLROnPlateau(
        optimizer,
        mode="min",
        factor=0.5,
        patience=2
    )

    # Create checkpoint directory
    config.checkpoint_dir.mkdir(parents=True, exist_ok=True)

    best_accuracy = 0.0
    best_val_loss = float("inf")

    early_stopping_patience = 5
    early_stopping_counter = 0

    min_delta = 0.001

    print("\nStarting training...\n")

    for epoch in range(config.num_epochs):

        # Training
        train_loss, train_accuracy = train_one_epoch(
            model,
            train_loader,
            criterion,
            optimizer
        )

        # Validation
        val_loss, val_accuracy = validate_model(
            model,
            val_loader,
            criterion
        )

        # Update learning rate
        scheduler.step(val_loss)

        current_lr = optimizer.param_groups[0]["lr"]

        # Check validation loss improvement
        if val_loss < best_val_loss - min_delta:

            best_val_loss = val_loss
            early_stopping_counter = 0

            checkpoint_path = config.checkpoint_dir / "best_model.pth"

            torch.save(
                {
                    "epoch": epoch + 1,
                    "model_state_dict": model.state_dict(),
                    "optimizer_state_dict": optimizer.state_dict(),
                    "validation_accuracy": val_accuracy,
                    "validation_loss": val_loss
                },
                checkpoint_path
            )

            print(f"Best model saved: {checkpoint_path}")

        else:

            early_stopping_counter += 1

        # Track best accuracy independently
        best_accuracy = max(best_accuracy, val_accuracy)

        # Display metrics
        print(f"\nEpoch [{epoch + 1}/{config.num_epochs}]")

        print(f"Training Loss: {train_loss:.4f}")
        print(f"Training Accuracy: {train_accuracy:.2f}%")

        print(f"Validation Loss: {val_loss:.4f}")
        print(f"Validation Accuracy: {val_accuracy:.2f}%")

        print(f"Learning Rate: {current_lr:.6f}")

        print(
            f"Early Stopping Counter: "
            f"{early_stopping_counter}/{early_stopping_patience}"
        )

        print("-" * 50)

        # Early stopping check AFTER checkpoint saving
        if early_stopping_counter >= early_stopping_patience:

            print("\nEarly stopping triggered!")
            break

    print("\nTraining completed!")

    print(f"Best Validation Loss: {best_val_loss:.4f}")
    print(f"Best Validation Accuracy: {best_accuracy:.2f}%")

    print(f"Best checkpoint location: {config.checkpoint_dir / 'best_model.pth'}")


if __name__ == "__main__":
    train_model()