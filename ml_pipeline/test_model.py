import torch
from models.architecture import PlantDiseaseCNN


# Initialize the model
model = PlantDiseaseCNN(num_classes=15)

# Create a dummy batch of 32 RGB images
dummy_input = torch.randn(32, 3, 224, 224)

# Set model to evaluation mode
model.eval()

# Perform forward pass
with torch.no_grad():
    output = model(dummy_input)


# Display results
print("Input shape:", dummy_input.shape)
print("Output shape:", output.shape)

# Count trainable parameters
total_params = sum(
    p.numel() for p in model.parameters()
    if p.requires_grad
)

print("Trainable parameters:", total_params)

print("\nFirst image predictions (raw logits):")
print(output[0])