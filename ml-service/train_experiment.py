"""Train the plant disease classifier (MobileNetV3-Large, transfer learning).

Dataset: PlantVillage-style folders, one sub-folder per class named "<Plant>___<Disease>",
e.g. "Tomato___Late_blight" and "Tomato___healthy". The Kaggle "New Plant Diseases Dataset (Augmented)"
works as-is: it already has train/ and valid/ folders.

    python train.py --data /path/to/dataset --epochs 5

If --data has no train/valid sub-folders, an 80/20 split is made automatically.
Output: models/plant_model.pth (weights + class list + version), models/classes.json
"""
import argparse
import json
import time
from pathlib import Path

import torch
from torch import nn
from torch.utils.data import DataLoader, Subset
from torchvision import datasets, models, transforms

MEAN, STD = (0.485, 0.456, 0.406), (0.229, 0.224, 0.225)


def main() -> None:
    ap = argparse.ArgumentParser()
    ap.add_argument("--data", required=True)
    ap.add_argument("--epochs", type=int, default=5)
    ap.add_argument("--batch", type=int, default=32)
    ap.add_argument("--lr", type=float, default=1e-3)
    ap.add_argument("--workers", type=int, default=2)
    ap.add_argument("--out", default="models")
    a = ap.parse_args()

    root = Path(a.data)
    device = "cuda" if torch.cuda.is_available() else "mps" if torch.backends.mps.is_available() else "cpu"
    print(f"Device: {device}")

    train_tf = transforms.Compose([
        transforms.RandomResizedCrop(224, scale=(0.65, 1.0)),
        transforms.RandomHorizontalFlip(),
        transforms.RandomRotation(15),
        transforms.ColorJitter(
            brightness=0.3,
            contrast=0.3,
            saturation=0.25,
            hue=0.04,
        ),
        transforms.ToTensor(),
        transforms.Normalize(MEAN, STD),
    ])
    eval_tf = transforms.Compose([transforms.Resize(256), transforms.CenterCrop(224), transforms.ToTensor(), transforms.Normalize(MEAN, STD)])

    if (root / "train").is_dir() and (root / "valid").is_dir():
        train_ds = datasets.ImageFolder(root / "train", train_tf)
        val_ds = datasets.ImageFolder(root / "valid", eval_tf)
        classes = train_ds.classes
    else:
        base = datasets.ImageFolder(root)
        classes = base.classes
        perm = torch.randperm(len(base), generator=torch.Generator().manual_seed(42)).tolist()
        n_val = int(len(base) * 0.2)
        train_ds = Subset(datasets.ImageFolder(root, train_tf), perm[n_val:])
        val_ds = Subset(datasets.ImageFolder(root, eval_tf), perm[:n_val])
    print(f"{len(classes)} classes, {len(train_ds)} train / {len(val_ds)} validation images")

    train_dl = DataLoader(train_ds, batch_size=a.batch, shuffle=True, num_workers=a.workers)
    val_dl = DataLoader(val_ds, batch_size=a.batch, num_workers=a.workers)

    net = models.mobilenet_v3_large(weights=models.MobileNet_V3_Large_Weights.IMAGENET1K_V2)
    net.classifier[3] = nn.Linear(net.classifier[3].in_features, len(classes))
    net.to(device)

    opt = torch.optim.AdamW([
        {"params": net.features.parameters(), "lr": a.lr * 0.1},
        {"params": net.classifier.parameters(), "lr": a.lr},
    ], weight_decay=1e-4)
    sched = torch.optim.lr_scheduler.CosineAnnealingLR(opt, T_max=a.epochs)
    loss_fn = nn.CrossEntropyLoss(label_smoothing=0.05)

    out = Path(a.out)
    out.mkdir(parents=True, exist_ok=True)
    best = 0.0
    for epoch in range(1, a.epochs + 1):
        t0 = time.time()
        net.train()
        run = 0.0
        for x, y in train_dl:
            x, y = x.to(device), y.to(device)
            opt.zero_grad()
            loss = loss_fn(net(x), y)
            loss.backward()
            opt.step()
            run += loss.item() * x.size(0)
        sched.step()

        net.eval()
        correct = total = 0
        with torch.no_grad():
            for x, y in val_dl:
                pred = net(x.to(device)).argmax(1).cpu()
                correct += (pred == y).sum().item()
                total += y.size(0)
        acc = correct / max(total, 1)
        print(f"Epoch {epoch}/{a.epochs}  loss {run / len(train_ds):.4f}  val acc {acc:.4f}  ({time.time() - t0:.0f}s)")
        if acc >= best:
            best = acc
            torch.save({"state_dict": {k: v.cpu() for k, v in net.state_dict().items()}, "classes": classes,
                        "version": f"mobilenetv3-large-{time.strftime('%Y%m%d')}-acc{acc:.3f}"}, out / "plant_model.pth")
            (out / "classes.json").write_text(json.dumps(classes, indent=2))
            print(f"  saved best model (val acc {acc:.4f})")
    print(f"Done. Best validation accuracy: {best:.4f}")


if __name__ == "__main__":
    main()
