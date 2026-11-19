import csv
import random
import shutil
from pathlib import Path

base = Path(r"C:\IGData\IntelliGarden-v2")
validator = base / "plant-validator"
realworld = base / "real-world"
experiment = base / "validator-experiment"

coco = realworld / "coco-downloads"
images = coco / "extracted" / "val2017"
csv_path = coco / "nonplant-candidates" / "master_review.csv"

for split in ("train", "valid"):
    for category in ("plant", "non_plant"):
        (experiment / split / category).mkdir(
            parents=True, exist_ok=True
        )

def copy_images(source, target, prefix):
    if not source.exists():
        print("Missing:", source)
        return

    count = 0

    for path in source.iterdir():
        if path.suffix.lower() not in (".jpg", ".jpeg", ".png"):
            continue

        destination = target / f"{prefix}_{path.name}"
        shutil.copy2(path, destination)
        count += 1

    print(f"{prefix}: {count}")

for split in ("train", "valid"):
    copy_images(
        validator / split / "plant",
        experiment / split / "plant",
        "plantvillage"
    )

    copy_images(
        realworld / split / "plant",
        experiment / split / "plant",
        "beans"
    )

    copy_images(
        validator / split / "non_plant",
        experiment / split / "non_plant",
        "cifar"
    )

with open(csv_path, newline="", encoding="utf-8") as f:
    approved = [
        row["filename"]
        for row in csv.DictReader(f)
        if row["decision"] == "approved"
    ]

random.Random(42).shuffle(approved)

cutoff = int(len(approved) * 0.8)

for index, filename in enumerate(approved):
    split = "train" if index < cutoff else "valid"

    source = images / filename
    target = experiment / split / "non_plant" / f"coco_{filename}"

    if source.exists():
        shutil.copy2(source, target)

print("\nEXPERIMENTAL DATASET")

for split in ("train", "valid"):
    for category in ("plant", "non_plant"):
        folder = experiment / split / category
        count = len(list(folder.iterdir()))
        print(f"{split}/{category}: {count}")

print("\nExperimental dataset prepared!")
