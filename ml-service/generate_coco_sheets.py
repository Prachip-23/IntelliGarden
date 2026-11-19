import json
import csv
from pathlib import Path
from PIL import Image, ImageDraw, ImageOps

base = Path(r"C:\IGData\IntelliGarden-v2\real-world\coco-downloads")

candidate_file = base / "nonplant-candidates" / "candidates.json"
images_dir = base / "extracted" / "val2017"
output = base / "nonplant-candidates" / "review-sheets"

output.mkdir(parents=True, exist_ok=True)

with open(candidate_file, encoding="utf-8") as f:
    candidates = json.load(f)

columns = 5
rows = 20
per_sheet = columns * rows

cell_w = 180
cell_h = 160

records = []

for start in range(0, len(candidates), per_sheet):

    batch = candidates[start:start + per_sheet]

    sheet = Image.new(
        "RGB",
        (columns * cell_w, rows * cell_h),
        "white"
    )

    draw = ImageDraw.Draw(sheet)

    for offset, item in enumerate(batch):

        index = start + offset
        filename = item["file_name"]
        path = images_dir / filename

        if not path.exists():
            continue

        with Image.open(path) as img:
            img = ImageOps.contain(
                img.convert("RGB"),
                (170, 125)
            )

        x = (offset % columns) * cell_w
        y = (offset // columns) * cell_h

        sheet.paste(img, (x + 5, y + 5))

        draw.text(
            (x + 5, y + 135),
            f"Index: {index}",
            fill="black"
        )

        records.append({
            "index": index,
            "filename": filename,
            "decision": "",
            "notes": ""
        })

    number = start // per_sheet + 1

    sheet_path = output / f"sheet_{number:02d}.jpg"
    sheet.save(sheet_path, quality=92)

    print(f"Created: {sheet_path.name}")

csv_path = output / "review_index.csv"

with open(csv_path, "w", newline="", encoding="utf-8") as f:
    writer = csv.DictWriter(
        f,
        fieldnames=["index", "filename", "decision", "notes"]
    )
    writer.writeheader()
    writer.writerows(records)

print()
print("Total candidates:", len(candidates))
print("Total contact sheets:", (len(candidates) + 99) // 100)
print("Review CSV:", csv_path)
