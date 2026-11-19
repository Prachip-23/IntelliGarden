import csv
import shutil
from pathlib import Path

base = Path(r"C:\IGData\IntelliGarden-v2")
evaluation = base / "real-world" / "validator-evaluation"
images = base / "real-world" / "coco-downloads" / "extracted" / "val2017"

report = evaluation / "validator_false_positives.csv"
destination = base / "validator-hard-negatives" / "non_plant"

destination.mkdir(parents=True, exist_ok=True)

copied = 0
missing = []

with open(report, newline="", encoding="utf-8") as f:
    rows = list(csv.DictReader(f))

for row in rows:
    source = images / row["filename"]
    target = destination / row["filename"]

    if source.exists():
        shutil.copy2(source, target)
        copied += 1
    else:
        missing.append(row["filename"])

print("Hard-negative images copied:", copied)
print("Missing images:", len(missing))
print("Saved to:", destination)
print("Original datasets unchanged.")
