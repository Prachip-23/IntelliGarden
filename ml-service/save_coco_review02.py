import csv
from pathlib import Path

base = Path(r"C:\IGData\IntelliGarden-v2\real-world\coco-downloads\nonplant-candidates\review-sheets")
csv_path = base / "review_index.csv"

approved = {
    100,101,104,106,108,109,113,115,117,118,119,122,
    123,125,128,130,131,132,134,136,137,138,140,141,
    142,145,146,147,148,149,150,151,152,154,156,157,
    158,159,162,167,169,171,173,175,177,181,187,188
}

excluded = {
    102,103,105,107,111,112,120,121,126,129,133,135,
    143,144,153,160,164,166,168,174,178,184,186,191,
    193,194,197
}

with open(csv_path, newline="", encoding="utf-8") as f:
    rows = list(csv.DictReader(f))
    fields = list(rows[0].keys())

for row in rows:
    index = int(row["index"])

    if index in approved:
        row["decision"] = "approved"
        row["notes"] = "Provisional visual approval"
    elif index in excluded:
        row["decision"] = "excluded"
        row["notes"] = "Not suitable for clean negative set"
    elif 100 <= index <= 199:
        row["decision"] = "review"
        row["notes"] = "Needs closer inspection"

with open(csv_path, "w", newline="", encoding="utf-8") as f:
    writer = csv.DictWriter(f, fieldnames=fields)
    writer.writeheader()
    writer.writerows(rows)

print("Sheet 02 decisions saved!")
print("Approved:", len(approved))
print("Excluded:", len(excluded))
print("Needs review:", 100-len(approved)-len(excluded))
