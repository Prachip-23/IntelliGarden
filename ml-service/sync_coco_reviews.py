import csv
from pathlib import Path
from collections import Counter

base = Path(
    r"C:\IGData\IntelliGarden-v2\real-world\coco-downloads\nonplant-candidates"
)

path = base / "master_review.csv"

sheet01_approved = {
    5,6,8,15,16,20,21,23,
    26,37,43,44,45,49,50,
    55,61,68,73,79,81,83,
    87,91
}

with open(path, newline="", encoding="utf-8") as f:
    rows = list(csv.DictReader(f))
    fields = list(rows[0].keys())

for row in rows:
    index = int(row["index"])

    if index in sheet01_approved:
        row["decision"] = "approved"
        row["source"] = "manual"
        row["notes"] = "Provisional Sheet 01 visual approval"

with open(path, "w", newline="", encoding="utf-8") as f:
    writer = csv.DictWriter(f, fieldnames=fields)
    writer.writeheader()
    writer.writerows(rows)

counts = Counter(row["decision"] for row in rows)

print("Updated COCO review:")
for key in ("approved", "candidate", "excluded", "review"):
    print(f"{key}: {counts[key]}")
