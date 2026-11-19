import csv
import json
from pathlib import Path
from collections import defaultdict, Counter

base = Path(r"C:\IGData\IntelliGarden-v2\real-world\coco-downloads")
annotations_path = base / "instances_val2017.json"
candidates_path = base / "nonplant-candidates" / "candidates.json"
review_path = base / "nonplant-candidates" / "review-sheets" / "review_index.csv"

with open(annotations_path, encoding="utf-8") as f:
    coco = json.load(f)

with open(candidates_path, encoding="utf-8") as f:
    candidates = json.load(f)

categories = {
    c["id"]: c["name"]
    for c in coco["categories"]
}

annotations = defaultdict(list)

for ann in coco["annotations"]:
    annotations[ann["image_id"]].append(ann)

# Preserve existing manual review decisions.
existing = {}

if review_path.exists():
    with open(review_path, newline="", encoding="utf-8") as f:
        for row in csv.DictReader(f):
            existing[int(row["index"])] = row

# Categories that usually indicate a non-plant main subject.
object_categories = {
    "laptop", "keyboard", "mouse", "tv",
    "microwave", "oven", "refrigerator",
    "toilet", "sink", "chair", "couch",
    "bed", "dining table", "bottle",
    "cup", "car", "bus", "truck",
    "motorcycle", "train", "airplane"
}

results = []

for index, item in enumerate(candidates):

    image_id = item["id"]
    anns = annotations[image_id]

    names = {
        categories[a["category_id"]]
        for a in anns
    }

    previous = existing.get(index, {})
    old_decision = previous.get("decision", "").strip()

    if old_decision in {"approved", "excluded", "review"}:
        decision = old_decision
        note = previous.get("notes", "")
        source = "manual"

    elif "potted plant" in names:
        decision = "excluded"
        note = "Potted plant annotation"
        source = "automatic"

    else:
        image_area = item["width"] * item["height"]

        # Largest target object as a proportion of image area.
        largest_ratio = 0.0

        for ann in anns:
            category = categories[ann["category_id"]]

            if category in object_categories:
                ratio = ann["area"] / image_area
                largest_ratio = max(largest_ratio, ratio)

        if largest_ratio >= 0.35:
            decision = "candidate"
            note = "Large annotated everyday object"
        else:
            decision = "review"
            note = "Ambiguous scene or small object"

        source = "automatic"

    results.append({
        "index": index,
        "filename": item["file_name"],
        "decision": decision,
        "source": source,
        "notes": note,
        "categories": "; ".join(sorted(names))
    })

output = base / "nonplant-candidates" / "master_review.csv"

with open(output, "w", newline="", encoding="utf-8") as f:
    writer = csv.DictWriter(
        f,
        fieldnames=[
            "index", "filename", "decision",
            "source", "notes", "categories"
        ]
    )
    writer.writeheader()
    writer.writerows(results)

counts = Counter(row["decision"] for row in results)

print("\nCOCO BATCH FILTERING COMPLETED")
print("-------------------------------")
print("Total candidates:", len(results))

for decision, count in sorted(counts.items()):
    print(f"{decision}: {count}")

print("\nMaster CSV:", output)
print("No images were moved into training.")
