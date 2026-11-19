import csv
import random
import shutil
from pathlib import Path

BASE = Path(r"C:\IGData\IntelliGarden-v2")

OUTPUT = BASE / "phone-test"
PLANT = OUTPUT / "plant"
NON_PLANT = OUTPUT / "non_plant"

BEANS = BASE / "real-world" / "test" / "plant"

COCO_BASE = BASE / "real-world" / "coco-downloads"
COCO_IMAGES = COCO_BASE / "extracted" / "val2017"
COCO_CSV = COCO_BASE / "nonplant-candidates" / "master_review.csv"

PLANT.mkdir(parents=True, exist_ok=True)
NON_PLANT.mkdir(parents=True, exist_ok=True)

random.seed(42)

# Select 15 held-out Beans plant images.
plant_images = [
    p for p in BEANS.iterdir()
    if p.suffix.lower() in {".jpg", ".jpeg", ".png"}
]

random.shuffle(plant_images)

plant_added = 0

for image in plant_images[:15]:
    shutil.copy2(
        image,
        PLANT / f"beans_{image.name}"
    )
    plant_added += 1

# Select 15 COCO images that were not part of
# our previously approved or hard-negative training images.
with open(COCO_CSV, newline="", encoding="utf-8") as f:
    candidates = [
        row["filename"]
        for row in csv.DictReader(f)
        if row["decision"] == "candidate"
    ]

hard_negative_dir = BASE / "validator-hard-negatives" / "non_plant"

candidates = [
    filename for filename in candidates
    if not (hard_negative_dir / filename).exists()
]

random.shuffle(candidates)

nonplant_added = 0

for filename in candidates:
    if nonplant_added >= 15:
        break

    source = COCO_IMAGES / filename

    if source.is_file():
        shutil.copy2(
            source,
            NON_PLANT / f"coco_{filename}"
        )
        nonplant_added += 1

print("\nINTELLIGARDEN TEST DATA")
print("-----------------------")
print("Plant images added:", plant_added)
print("Non-plant candidates added:", nonplant_added)
print("Saved to:", OUTPUT)
print("\nIMPORTANT: Review the non-plant images before treating their labels as verified.")
