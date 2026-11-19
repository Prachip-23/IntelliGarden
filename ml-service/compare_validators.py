import csv
from pathlib import Path

import torch
from torch import nn
from torchvision import models, transforms
from PIL import Image

BASE = Path("/data/IntelliGarden-v2/real-world/coco-downloads")
CSV = BASE / "nonplant-candidates/master_review.csv"
IMAGES = BASE / "extracted/val2017"
HARD = Path("/data/IntelliGarden-v2/validator-hard-negatives/non_plant")

MODELS = {
    "v1": Path("/app/models/experiments/plant_validator.pth"),
    "v2": Path("/app/models/experiments/plant_validator_v2.pth")
}

device = "cuda" if torch.cuda.is_available() else "cpu"

tf = transforms.Compose([
    transforms.Resize(256),
    transforms.CenterCrop(224),
    transforms.ToTensor(),
    transforms.Normalize(
        (0.485, 0.456, 0.406),
        (0.229, 0.224, 0.225)
    )
])

loaded = {}

for version, path in MODELS.items():
    checkpoint = torch.load(
        path, map_location="cpu", weights_only=False
    )

    classes = checkpoint["classes"]

    model = models.mobilenet_v3_large(weights=None)
    model.classifier[3] = nn.Linear(
        model.classifier[3].in_features,
        len(classes)
    )

    model.load_state_dict(checkpoint["state_dict"])
    model.to(device).eval()

    loaded[version] = (model, classes)

with open(CSV, newline="", encoding="utf-8") as f:
    candidates = [
        row for row in csv.DictReader(f)
        if row["decision"] == "candidate"
    ]

results = {
    "v1": {"fresh": 0, "hard": 0},
    "v2": {"fresh": 0, "hard": 0}
}

totals = {"fresh": 0, "hard": 0}

for row in candidates:
    path = IMAGES / row["filename"]

    if not path.is_file():
        continue

    group = "hard" if (HARD / row["filename"]).exists() else "fresh"
    totals[group] += 1

    with Image.open(path) as image:
        x = tf(image.convert("RGB")).unsqueeze(0).to(device)

    with torch.inference_mode():
        for version, (model, classes) in loaded.items():
            probabilities = torch.softmax(model(x), dim=1)[0]
            prediction = classes[probabilities.argmax().item()]

            if prediction == "plant":
                results[version][group] += 1

print("\nVALIDATOR V1 VS V2")
print("------------------")
print("Device:", device)
print("Previously selected hard negatives:", totals["hard"])
print("Other COCO candidates:", totals["fresh"])

for version in ("v1", "v2"):
    print(f"\n{version.upper()}")
    print("Hard negatives predicted plant:", results[version]["hard"])
    print("Other candidates predicted plant:", results[version]["fresh"])

print("\nNote: Other candidates were not manually verified.")
