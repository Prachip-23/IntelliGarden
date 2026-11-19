from pathlib import Path
from urllib.request import urlretrieve
from zipfile import ZipFile
import shutil

root = Path("/tmp/IntelliGarden-v2/real-world")
root.mkdir(parents=True, exist_ok=True)

urls = {
    "train": "https://huggingface.co/datasets/AI-Lab-Makerere/beans/resolve/main/data/train.zip",
    "valid": "https://huggingface.co/datasets/AI-Lab-Makerere/beans/resolve/main/data/validation.zip",
    "test": "https://huggingface.co/datasets/AI-Lab-Makerere/beans/resolve/main/data/test.zip",
}

for split, url in urls.items():
    archive = root / f"beans_{split}.zip"
    target = root / split / "plant"
    target.mkdir(parents=True, exist_ok=True)

    print(f"Downloading {split}...", flush=True)
    urlretrieve(url, archive)

    count = 0
    with ZipFile(archive) as z:
        for entry in z.infolist():
            if entry.is_dir():
                continue
            if not entry.filename.lower().endswith((".jpg", ".jpeg", ".png")):
                continue

            category = Path(entry.filename).parent.name
            filename = Path(entry.filename).name
            output = target / f"beans_{category}_{filename}"

            with z.open(entry) as source, open(output, "wb") as dest:
                shutil.copyfileobj(source, dest)

            count += 1

    print(f"{split}: {count} real-world plant images", flush=True)
    archive.unlink()

print("Real-world bean dataset prepared!")

