import csv
from pathlib import Path

base = Path(
    r"C:\IGData\IntelliGarden-v2\real-world\coco-downloads\nonplant-candidates\review-sheets"
)

csv_path = base / "review_index.csv"

approved = {
    200,202,203,204,206,207,208,209,212,213,
    215,216,217,218,220,221,223,225,227,230,
    233,234,235,236,239,240,241,243,248,251,
    252,253,254,256,257,258,259,260,261,262,
    263,264,265,268,272,276,277,278,279,283,295
}

excluded = {
    201,205,210,211,214,222,224,228,229,232,
    237,242,244,245,246,249,250,255,269,270,
    274,281,285,289,293,298
}

with open(csv_path, newline="", encoding="utf-8") as f:
    rows = list(csv.DictReader(f))
    fields = list(rows[0].keys())

for row in rows:
    index = int(row["index"])

    if 200 <= index <= 299:
        if index in approved:
            row["decision"] = "approved"
            row["notes"] = "Provisional visual approval"
        elif index in excluded:
            row["decision"] = "excluded"
            row["notes"] = "Unsuitable for clean negative set"
        else:
            row["decision"] = "review"
            row["notes"] = "Needs full-resolution inspection"

with open(csv_path, "w", newline="", encoding="utf-8") as f:
    writer = csv.DictWriter(f, fieldnames=fields)
    writer.writeheader()
    writer.writerows(rows)

print("Sheet 03 decisions saved!")
print("Approved:", len(approved))
print("Excluded:", len(excluded))
print("Needs review:", 100-len(approved)-len(excluded))
