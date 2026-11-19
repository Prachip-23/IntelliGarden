from pathlib import Path
from collections import Counter
import torch
from torchvision import models, transforms
from PIL import Image

MODEL = Path("/app/models/plant_model.pth")
DATA = Path("/data/IntelliGarden-v2/real-world/test/plant")

device = torch.device("cuda" if torch.cuda.is_available() else "cpu")

ckpt = torch.load(MODEL, map_location="cpu", weights_only=False)
classes = ckpt["classes"]

net = models.mobilenet_v3_large(weights=None)
net.classifier[3] = torch.nn.Linear(
    net.classifier[3].in_features,
    len(classes)
)
net.load_state_dict(ckpt["state_dict"])
net = net.to(device).eval()

transform = transforms.Compose([
    transforms.Resize(256),
    transforms.CenterCrop(224),
    transforms.ToTensor(),
    transforms.Normalize(
        (0.485, 0.456, 0.406),
        (0.229, 0.224, 0.225)
    )
])

images = sorted(
    p for p in DATA.rglob("*")
    if p.suffix.lower() in {".jpg", ".jpeg", ".png"}
)

print("Device:", device)
print("Images:", len(images))

if not images:
    raise SystemExit("No test images found.")

predictions = Counter()
uncertain = 0
high_confidence = 0
examples = []

with torch.inference_mode():
    for path in images:
        try:
            image = Image.open(path).convert("RGB")
            x = transform(image).unsqueeze(0).to(device)

            probs = torch.softmax(net(x), dim=1)[0]
            confidence, index = probs.max(dim=0)

            label = classes[index.item()]
            score = confidence.item()

            predictions[label.split("___")[0]] += 1

            if score < 0.60:
                uncertain += 1
            else:
                high_confidence += 1

            if len(examples) < 15:
                examples.append((path.name, label, score))

        except Exception as e:
            print("Skipped:", path.name, str(e))

total = uncertain + high_confidence

print("\nUNSUPPORTED BEANS TEST")
print("----------------------")
print("Processed:", total)
print("Below 60%:", uncertain)
print("60% or above:", high_confidence)

print("\nPREDICTED PLANTS")
for name, count in predictions.most_common():
    print(name, count)

print("\nSAMPLE PREDICTIONS")
for filename, label, score in examples:
    print(f"{filename} -> {label} ({score:.2%})")
