from pathlib import Path
from torchvision.datasets import CIFAR10
from PIL import Image
import random

root = Path("/tmp/IntelliGarden-v2/plant-validator")
cache = Path("/tmp/IntelliGarden-v2/downloads")
cache.mkdir(parents=True, exist_ok=True)

dataset = CIFAR10(
    root=str(cache),
    train=True,
    download=True
)

rng = random.Random(42)

# Use distinct source images for each split.
indices = rng.sample(range(len(dataset)), 3800)

splits = {
    "train": indices[:2660],
    "valid": indices[2660:3230],
    "test": indices[3230:]
}

for split, selected in splits.items():
    target = root / split / "non_plant"
    target.mkdir(parents=True, exist_ok=True)

    for index in selected:
        image, label = dataset[index]
        filename = f"cifar10_{index:05d}_{label}.png"
        image.save(target / filename)

    print(f"{split}: {len(selected)} non-plant images")

print("Initial non-plant dataset prepared!")

