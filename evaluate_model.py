import json
import torch
from pathlib import Path
from torchvision import datasets, models, transforms
from torch import nn
from torch.utils.data import DataLoader

root = Path("/data/New Plant Diseases Dataset(Augmented)/New Plant Diseases Dataset(Augmented)/valid")
checkpoint = torch.load("models/plant_model.pth", map_location="cuda", weights_only=False)
classes = checkpoint["classes"]
device = "cuda" if torch.cuda.is_available() else "cpu"

tf = transforms.Compose([
    transforms.Resize(256),
    transforms.CenterCrop(224),
    transforms.ToTensor(),
    transforms.Normalize((0.485,0.456,0.406),(0.229,0.224,0.225))
])
ds = datasets.ImageFolder(root, transform=tf)

net = models.mobilenet_v3_large(weights=None)
net.classifier[3] = nn.Linear(net.classifier[3].in_features, len(classes))
net.load_state_dict(checkpoint["state_dict"])
net.to(device).eval()

correct = total = 0
potato_correct = potato_total = 0
with torch.no_grad():
    for images, labels in DataLoader(ds, batch_size=32, num_workers=0):
        images, labels = images.to(device), labels.to(device)
        preds = net(images).argmax(1)
        correct += (preds == labels).sum().item()
        total += labels.numel()
        mask = torch.tensor(
            [classes[i].startswith("Potato___") for i in labels.cpu().tolist()],
            device=device
        )
        potato_correct += ((preds == labels) & mask).sum().item()
        potato_total += mask.sum().item()

print("Checkpoint:", checkpoint.get("version"))
print(f"Overall validation accuracy: {correct/total:.4%} ({correct}/{total})")
print(f"Potato validation accuracy: {potato_correct/potato_total:.4%} ({potato_correct}/{potato_total})")
print("Device:", device)

