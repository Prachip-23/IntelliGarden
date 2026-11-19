import csv
from pathlib import Path

base = Path(
    r"C:\IGData\IntelliGarden-v2\real-world\coco-downloads\nonplant-candidates\review-sheets"
)

csv_path = base / "review_index.csv"

approved = {
    300,302,304,305,306,307,310,311,312,313,
    315,316,317,319,320,321,323,324,325,326,
    327,328,332,333,335,336,337,338,339,340,
    341,342,343,344,345,346,350,351,354,355,
    356,359,361,364,365,366,367,369,370,376,
    377,378,384,388,394,395,399
}

excluded = {
    301,303,308,309,314,318,322,329,330,331,
    347,349,362,368,371,373,374,375,379,381,
    382,385,387,397
}

assert not (approved & excluded)

with open(csv_path, newline="", encoding="utf-8") as f:
    rows = list(csv.DictReader(f))
    fields = list(rows[0].keys())

for row in rows:
    index = int(row["index"])

    if 300 <= index <= 399:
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

print("Sheet 04 decisions saved!")
print("Approved:", len(approved))
print("Excluded:", len(excluded))
print("Needs review:", 100-len(approved)-len(excluded))
