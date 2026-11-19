import os
import copy
import time
from pathlib import Path

import torch
from torch import nn
from torch.utils.data import DataLoader
from torchvision import datasets, models, transforms

DATA = Path("/tmp/validator-experiment-v2")
OUTPUT = Path("/app/models/experiments/plant_validator_v2.pth")

SIZE = 224
BATCH_SIZE = 32
EPOCHS = 8

device = torch.device(
    "cuda" if torch.cuda.is_available() else "cpu"
)

print("Device:", device, flush=True)

train_tf = transforms.Compose([
    transforms.RandomResizedCrop(224, scale=(0.65, 1.0)),
    transforms.RandomHorizontalFlip(),
    transforms.RandomRotation(15),
    transforms.ColorJitter(
        brightness=0.25,
        contrast=0.25,
        saturation=0.2
    ),
    transforms.ToTensor(),
    transforms.Normalize(
        (0.485, 0.456, 0.406),
        (0.229, 0.224, 0.225)
    )
])

valid_tf = transforms.Compose([
    transforms.Resize(256),
    transforms.CenterCrop(224),
    transforms.ToTensor(),
    transforms.Normalize(
        (0.485, 0.456, 0.406),
        (0.229, 0.224, 0.225)
    )
])

train_ds = datasets.ImageFolder(DATA / "train", train_tf)
valid_ds = datasets.ImageFolder(DATA / "valid", valid_tf)

assert train_ds.classes == valid_ds.classes

print("Classes:", train_ds.classes, flush=True)
print("Training:", len(train_ds), flush=True)
print("Validation:", len(valid_ds), flush=True)

train_loader = DataLoader(
    train_ds,
    batch_size=BATCH_SIZE,
    shuffle=True,
    num_workers=2,
    pin_memory=device.type == "cuda"
)

valid_loader = DataLoader(
    valid_ds,
    batch_size=BATCH_SIZE,
    shuffle=False,
    num_workers=2,
    pin_memory=device.type == "cuda"
)

model = models.mobilenet_v3_large(
    weights=models.MobileNet_V3_Large_Weights.DEFAULT
)

model.classifier[3] = nn.Linear(
    model.classifier[3].in_features,
    2
)

model = model.to(device)

counts = torch.bincount(
    torch.tensor(train_ds.targets),
    minlength=2
).float()

weights = counts.sum() / (2 * counts)
criterion = nn.CrossEntropyLoss(
    weight=weights.to(device)
)

optimizer = torch.optim.AdamW(
    model.parameters(),
    lr=0.0001,
    weight_decay=0.0001
)

best_accuracy = 0.0
best_state = None
patience = 3
bad_epochs = 0

for epoch in range(EPOCHS):
    start = time.time()

    model.train()
    train_correct = 0
    train_total = 0
    train_loss = 0.0

    for images, labels in train_loader:
        images = images.to(device)
        labels = labels.to(device)

        optimizer.zero_grad()

        outputs = model(images)
        loss = criterion(outputs, labels)

        loss.backward()
        optimizer.step()

        train_loss += loss.item() * labels.size(0)
        train_correct += (
            outputs.argmax(1) == labels
        ).sum().item()
        train_total += labels.size(0)

    model.eval()
    valid_correct = 0
    valid_total = 0

    with torch.inference_mode():
        for images, labels in valid_loader:
            images = images.to(device)
            labels = labels.to(device)

            outputs = model(images)

            valid_correct += (
                outputs.argmax(1) == labels
            ).sum().item()

            valid_total += labels.size(0)

    train_accuracy = train_correct / train_total
    valid_accuracy = valid_correct / valid_total

    print(
        f"Epoch {epoch+1}/{EPOCHS} | "
        f"Loss: {train_loss/train_total:.4f} | "
        f"Train: {train_accuracy:.2%} | "
        f"Valid: {valid_accuracy:.2%} | "
        f"Time: {time.time()-start:.1f}s",
        flush=True
    )

    if valid_accuracy > best_accuracy:
        best_accuracy = valid_accuracy
        best_state = copy.deepcopy(model.state_dict())
        bad_epochs = 0
    else:
        bad_epochs += 1

    if bad_epochs >= patience:
        print("Early stopping", flush=True)
        break

OUTPUT.parent.mkdir(parents=True, exist_ok=True)

torch.save({
    "state_dict": best_state,
    "classes": train_ds.classes,
    "version": "plant-validator-v2",
    "validation_accuracy": best_accuracy
}, OUTPUT)

print("Best validation accuracy:", f"{best_accuracy:.2%}")
print("Saved:", OUTPUT)

