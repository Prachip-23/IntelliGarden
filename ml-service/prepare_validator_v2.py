import shutil
from pathlib import Path

base = Path(r"C:\IGData\IntelliGarden-v2")

original = base / "validator-experiment"
hard_negatives = base / "validator-hard-negatives" / "non_plant"
updated = base / "validator-experiment-v2"

if not original.is_dir():
    raise SystemExit("Original experiment dataset not found")

if not hard_negatives.is_dir():
    raise SystemExit("Hard-negative dataset not found")

# Create a separate copy, preserving the original experiment.
shutil.copytree(
    original,
    updated,
    dirs_exist_ok=True
)

destination = updated / "train" / "non_plant"

added = 0

for image in sorted(hard_negatives.iterdir()):
    if image.suffix.lower() not in {".jpg", ".jpeg", ".png"}:
        continue

    shutil.copy2(
        image,
        destination / f"hardneg_{image.name}"
    )
    added += 1

print("\nINTELLIGARDEN VALIDATOR V2 DATASET")
print("---------------------------------")
print("Hard negatives added:", added)

for split in ("train", "valid"):
    for category in ("plant", "non_plant"):
        folder = updated / split / category
        count = sum(
            p.suffix.lower() in {".jpg", ".jpeg", ".png"}
            for p in folder.iterdir()
        )
        print(f"{split}/{category}: {count}")

print("\nSaved to:", updated)
print("Original dataset preserved.")
