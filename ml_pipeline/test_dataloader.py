from datasets.dataloader import create_dataloaders


train_loader, validation_loader, test_loader = create_dataloaders()

print("Training batches:", len(train_loader))
print("Validation batches:", len(validation_loader))
print("Testing batches:", len(test_loader))

images, labels = next(iter(train_loader))

print("\nFirst batch:")
print("Image shape:", images.shape)
print("Label shape:", labels.shape)
print("Image dtype:", images.dtype)
print("Label dtype:", labels.dtype)