import json
import shutil
from pathlib import Path

base = Path(r"C:\IGData\IntelliGarden-v2\real-world\coco-downloads")

candidate_file = base / "nonplant-candidates" / "candidates.json"
source = base / "extracted" / "val2017"
destination = base / "nonplant-candidates" / "reviewed-sample"

destination.mkdir(parents=True, exist_ok=True)

with open(candidate_file, encoding="utf-8") as f:
    candidates = json.load(f)

approved_indices = [
    5, 6, 8, 15, 16, 20, 21, 23,
    26, 37, 43, 44, 45, 49, 50,
    55, 61, 68, 73, 79, 81, 83,
    87, 91
]

for index in approved_indices:
    item = candidates[index]

    original = source / item["file_name"]
    target = destination / item["file_name"]

    shutil.copy2(original, target)

print("Reviewed sample images:", len(approved_indices))
print("Saved to:", destination)
