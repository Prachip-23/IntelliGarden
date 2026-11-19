import csv
from pathlib import Path
import torch
from torch import nn
from torchvision import models, transforms
from PIL import Image

BASE = Path("/data/IntelliGarden-v2/real-world/coco-downloads")
CSV = BASE / "nonplant-candidates/master_review.csv"
IMAGES = BASE / "extracted/val2017"
MODEL = Path("/app/models/experiments/plant_validator.pth")

device = "cuda" if torch.cuda.is_available() else "cpu"

checkpoint = torch.load(
    MODEL, map_location="cpu", weights_only=False
)

classes = checkpoint["classes"]

model = models.mobilenet_v3_large(weights=None)
model.classifier[3] = nn.Linear(
    model.classifier[3].in_features,
    len(classes)
)

model.load_state_dict(checkpoint["state_dict"])
model.to(device).eval()

transform = transforms.Compose([
    transforms.Resize(256),
    transforms.CenterCrop(224),
    transforms.ToTensor(),
    transforms.Normalize(
        (0.485, 0.456, 0.406),
        (0.229, 0.224, 0.225)
    )
])

with open(CSV, newline="", encoding="utf-8") as f:
    candidates = [
        row for row in csv.DictReader(f)
        if row["decision"] == "candidate"
    ]

results = []
missing = []

for row in candidates:
    path = IMAGES / row["filename"]

    if not path.exists():
        missing.append(row["filename"])
        continue

    try:
        with Image.open(path) as image:
            x = transform(
                image.convert("RGB")
            ).unsqueeze(0).to(device)

        with torch.inference_mode():
            probabilities = torch.softmax(model(x), dim=1)[0]

        plant_probability = probabilities[
            classes.index("plant")
        ].item()

        prediction = classes[probabilities.argmax().item()]

        results.append({
            "filename": row["filename"],
            "prediction": prediction,
            "plant_probability": plant_probability
        })

    except Exception as error:
        print("ERROR:", path.name, error)

rejected = sum(
    r["prediction"] == "non_plant"
    for r in results
)

accepted = len(results) - rejected

print("\nREAL-WORLD COCO SCREENING")
print("-------------------------")
print("Device:", device)
print("Candidates:", len(candidates))
print("Evaluated:", len(results))
print("Predicted non-plant:", rejected)
print("Predicted plant:", accepted)
print("Missing images:", len(missing))

if results:
    print(
        "Provisional rejection rate:",
        f"{rejected / len(results):.2%}"
    )

results.sort(
    key=lambda r: r["plant_probability"],
    reverse=True
)

print("\nTOP 20 IMAGES PREDICTED MOST LIKE PLANTS")

for r in results[:20]:
    print(
        r["filename"],
        "| Prediction:", r["prediction"],
        "| Plant probability:",
        f"{r['plant_probability']:.2%}"
    )
