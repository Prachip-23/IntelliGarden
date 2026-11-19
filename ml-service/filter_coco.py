import json
import random
from pathlib import Path
from collections import defaultdict
from PIL import Image, ImageDraw

base = Path(r"C:\IGData\IntelliGarden-v2\real-world\coco-downloads")
annotations = base / "instances_val2017.json"
images_dir = base / "extracted" / "val2017"
output = base / "nonplant-candidates"

output.mkdir(parents=True, exist_ok=True)

with open(annotations, encoding="utf-8") as f:
    data = json.load(f)

categories = {
    item["id"]: item["name"]
    for item in data["categories"]
}

objects = defaultdict(list)

for ann in data["annotations"]:
    objects[ann["image_id"]].append(ann)

target_categories = {
    "bottle", "cup", "chair", "couch", "bed",
    "laptop", "keyboard", "mouse", "tv",
    "refrigerator", "microwave", "oven",
    "car", "bus", "truck", "motorcycle",
    "toilet", "sink", "dining table"
}

candidates = []

for item in data["images"]:
    image_id = item["id"]
    anns = objects[image_id]

    names = {
        categories[a["category_id"]]
        for a in anns
    }

    if "potted plant" in names:
        continue

    if not names.intersection(target_categories):
        continue

    candidates.append(item)

random.Random(42).shuffle(candidates)

print("Candidate images:", len(candidates))

# Generate a contact sheet for initial visual review.
sample = candidates[:100]

thumb_w, thumb_h = 160, 145
cols = 5
rows = 20

sheet = Image.new(
    "RGB",
    (cols * thumb_w, rows * thumb_h),
    "white"
)

draw = ImageDraw.Draw(sheet)

for index, item in enumerate(sample):
    path = images_dir / item["file_name"]

    if not path.exists():
        print("Missing:", path)
        continue

    with Image.open(path) as image:
        image = image.convert("RGB")
        image.thumbnail((150, 115))

        x = (index % cols) * thumb_w
        y = (index // cols) * thumb_h

        sheet.paste(image, (x + 5, y + 5))

        draw.text(
            (x + 5, y + 122),
            f"{index}: {item['file_name'][:12]}",
            fill="black"
        )

sheet_path = output / "contact_sheet_01.jpg"
sheet.save(sheet_path, quality=90)

with open(output / "candidates.json", "w", encoding="utf-8") as f:
    json.dump(candidates, f, indent=2)

print("Contact sheet:", sheet_path)
print("Candidate list saved!")
