from pathlib import Path
import torch
from torchvision import models, transforms
from PIL import Image

MODEL = Path("/app/models/plant_model.pth")
DATA = Path("/data/IntelliGarden-v2/real-world/test/plant")

device = torch.device(
    "cuda" if torch.cuda.is_available() else "cpu"
)

ckpt = torch.load(
    MODEL,
    map_location="cpu",
    weights_only=False
)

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

high_confidence = []

with torch.inference_mode():
    for path in images:
        with Image.open(path) as image:
            x = transform(
                image.convert("RGB")
            ).unsqueeze(0).to(device)

        probabilities = torch.softmax(net(x), dim=1)[0]
        score, index = probabilities.max(dim=0)

        confidence = score.item()

        if confidence >= 0.60:
            high_confidence.append((
                path.name,
                classes[index.item()],
                confidence
            ))

print("\nHIGH-CONFIDENCE ERRORS ON UNSUPPORTED BEANS")
print("-------------------------------------------")

for filename, prediction, confidence in high_confidence:
    print(f"Image: {filename}")
    print(f"Prediction: {prediction}")
    print(f"Confidence: {confidence:.2%}")
    print("-" * 45)

print("Total high-confidence predictions:", len(high_confidence))
