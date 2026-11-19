from pathlib import Path
import torch
from torch import nn
from torchvision import models, transforms
from PIL import Image

MODEL = Path("/app/models/experiments/plant_validator_v2.pth")
TEST = Path("/data/IntelliGarden-v2/real-world/test/plant")

device = "cuda" if torch.cuda.is_available() else "cpu"

checkpoint = torch.load(
    MODEL, map_location="cpu", weights_only=False
)

classes = checkpoint["classes"]

model = models.mobilenet_v3_large(weights=None)
model.classifier[3] = nn.Linear(
    model.classifier[3].in_features,
    len(classes)
)

model.load_state_dict(checkpoint["state_dict"])
model.to(device).eval()

tf = transforms.Compose([
    transforms.Resize(256),
    transforms.CenterCrop(224),
    transforms.ToTensor(),
    transforms.Normalize(
        (0.485, 0.456, 0.406),
        (0.229, 0.224, 0.225)
    )
])

images = sorted(
    p for p in TEST.iterdir()
    if p.suffix.lower() in {".jpg", ".jpeg", ".png"}
)

correct = 0
failures = []

for path in images:
    with Image.open(path) as image:
        x = tf(image.convert("RGB")).unsqueeze(0).to(device)

    with torch.inference_mode():
        probabilities = torch.softmax(model(x), dim=1)[0]

    index = probabilities.argmax().item()
    prediction = classes[index]
    confidence = probabilities[index].item()

    if prediction == "plant":
        correct += 1
    else:
        failures.append((path.name, prediction, confidence))

print("Device:", device)
print("Test images:", len(images))
print("Correct plant detections:", correct)
print("Incorrect rejections:", len(failures))

if images:
    print("Plant recall:", f"{correct / len(images):.2%}")

for name, prediction, confidence in failures:
    print(
        "WRONG:",
        name,
        "| Predicted:", prediction,
        "| Confidence:", f"{confidence:.2%}"
    )

