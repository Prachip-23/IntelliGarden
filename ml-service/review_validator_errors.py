import csv
import math
from pathlib import Path

import torch
from torch import nn
from torchvision import models, transforms
from PIL import Image, ImageDraw, ImageOps

BASE = Path("/data/IntelliGarden-v2/real-world/coco-downloads")
CSV = BASE / "nonplant-candidates/master_review.csv"
IMAGES = BASE / "extracted/val2017"
MODEL = Path("/app/models/experiments/plant_validator.pth")
OUTPUT = Path("/tmp/validator_false_positives.jpg")
REPORT = Path("/tmp/validator_false_positives.csv")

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

tf = transforms.Compose([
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

suspicious = []

for row in candidates:
    path = IMAGES / row["filename"]

    if not path.is_file():
        continue

    try:
        with Image.open(path) as image:
            x = tf(image.convert("RGB")).unsqueeze(0).to(device)

        with torch.inference_mode():
            probs = torch.softmax(model(x), dim=1)[0]

        plant_prob = probs[classes.index("plant")].item()

        if plant_prob >= 0.5:
            suspicious.append({
                "index": row["index"],
                "filename": row["filename"],
                "plant_probability": plant_prob
            })

    except Exception as exc:
        print("Skipped:", path.name, exc)

suspicious.sort(
    key=lambda r: r["plant_probability"],
    reverse=True
)

with open(REPORT, "w", newline="", encoding="utf-8") as f:
    writer = csv.DictWriter(
        f,
        fieldnames=["index", "filename", "plant_probability"]
    )
    writer.writeheader()
    writer.writerows(suspicious)

columns = 4
tile_width = 260
tile_height = 230
photo_height = 190

rows = max(1, math.ceil(len(suspicious) / columns))

sheet = Image.new(
    "RGB",
    (columns * tile_width, rows * tile_height),
    "white"
)

draw = ImageDraw.Draw(sheet)

for position, item in enumerate(suspicious):
    x = (position % columns) * tile_width
    y = (position // columns) * tile_height

    with Image.open(IMAGES / item["filename"]) as image:
        photo = ImageOps.contain(
            image.convert("RGB"),
            (tile_width - 12, photo_height - 8)
        )

    px = x + (tile_width - photo.width) // 2
    py = y + (photo_height - photo.height) // 2

    sheet.paste(photo, (px, py))

    label = (
        f"#{item['index']} "
        f"{item['plant_probability']:.1%} plant"
    )

    draw.text(
        (x + 8, y + photo_height + 4),
        label,
        fill="black"
    )

    draw.text(
        (x + 8, y + photo_height + 20),
        item["filename"],
        fill="black"
    )

sheet.save(OUTPUT, quality=92)

print("Suspicious images:", len(suspicious))
print("Contact sheet:", OUTPUT)
print("CSV report:", REPORT)
