from pathlib import Path
import csv
import torch
from torch import nn
from torchvision import models, transforms
from PIL import Image

BASE = Path("/tmp/phone-test")
OUTPUT = Path("/tmp/phone_test_results.csv")

CHECKPOINTS = {
    "v1": "/app/models/experiments/plant_validator.pth",
    "v2": "/app/models/experiments/plant_validator_v2.pth"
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

models_loaded = {}

for version, checkpoint_path in CHECKPOINTS.items():
    checkpoint = torch.load(
        checkpoint_path,
        map_location="cpu",
        weights_only=False
    )

    classes = checkpoint["classes"]

    model = models.mobilenet_v3_large(weights=None)
    model.classifier[3] = nn.Linear(
        model.classifier[3].in_features,
        len(classes)
    )

    model.load_state_dict(checkpoint["state_dict"])
    model.to(device).eval()

    models_loaded[version] = (model, classes)

results = []

for expected in ("plant", "non_plant"):
    folder = BASE / expected

    for path in sorted(folder.iterdir()):
        if path.suffix.lower() not in {".jpg", ".jpeg", ".png"}:
            continue

        with Image.open(path) as image:
            x = tf(image.convert("RGB")).unsqueeze(0).to(device)

        row = {
            "filename": path.name,
            "expected": expected
        }

        with torch.inference_mode():
            for version, (model, classes) in models_loaded.items():
                probabilities = torch.softmax(model(x), dim=1)[0]
                index = probabilities.argmax().item()

                row[f"{version}_prediction"] = classes[index]
                row[f"{version}_plant_probability"] = round(
                    probabilities[classes.index("plant")].item(),
                    6
                )

        results.append(row)

for version in CHECKPOINTS:
    correct = sum(
        row[f"{version}_prediction"] == row["expected"]
        for row in results
    )

    plants = [r for r in results if r["expected"] == "plant"]
    nonplants = [r for r in results if r["expected"] == "non_plant"]

    plant_correct = sum(
        r[f"{version}_prediction"] == "plant"
        for r in plants
    )

    nonplant_correct = sum(
        r[f"{version}_prediction"] == "non_plant"
        for r in nonplants
    )

    print(f"\n{version.upper()} RESULTS")
    print("------------------")
    print("Correct:", correct, "/", len(results))
    print("Accuracy:", f"{correct / len(results):.2%}")
    print("Plant recall:", f"{plant_correct / len(plants):.2%}")
    print(
        "Non-plant rejection:",
        f"{nonplant_correct / len(nonplants):.2%}"
    )

    for row in results:
        if row[f"{version}_prediction"] != row["expected"]:
            print(
                "MISMATCH:",
                row["filename"],
                "| Expected:", row["expected"],
                "| Predicted:", row[f"{version}_prediction"]
            )

with open(OUTPUT, "w", newline="", encoding="utf-8") as f:
    writer = csv.DictWriter(
        f,
        fieldnames=list(results[0].keys())
    )
    writer.writeheader()
    writer.writerows(results)

print("\nDevice:", device)
print("Detailed results:", OUTPUT)
