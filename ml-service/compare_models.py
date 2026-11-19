import torch
from pathlib import Path
from PIL import Image
from torchvision import models, transforms

ROOT = Path("/data/test/test")

CHECKPOINTS = {
    "Original": "models/plant_model.pth",
    "Experimental": "models/experiments/plant_model.pth",
}

tf = transforms.Compose([
    transforms.Resize(256),
    transforms.CenterCrop(224),
    transforms.ToTensor(),
    transforms.Normalize(
        (0.485, 0.456, 0.406),
        (0.229, 0.224, 0.225)
    ),
])

device = "cuda" if torch.cuda.is_available() else "cpu"

def expected_label(filename):
    name = filename.lower()

    labels = {
        "applecedarrust": "Apple___Cedar_apple_rust",
        "applescab": "Apple___Apple_scab",
        "corncommonrust": "Corn_(maize)___Common_rust_",
        "potatoearlyblight": "Potato___Early_blight",
        "potatohealthy": "Potato___healthy",
        "tomatoearlyblight": "Tomato___Early_blight",
        "tomatohealthy": "Tomato___healthy",
        "tomatoyellowcurlvirus": "Tomato___Tomato_Yellow_Leaf_Curl_Virus",
    }

    for key, value in labels.items():
        if name.startswith(key):
            return value

    return None

images = sorted(
    p for p in ROOT.iterdir()
    if p.suffix.lower() in {".jpg", ".jpeg", ".png"}
)

print("Device:", device)
print("Test images:", len(images))

for model_name, path in CHECKPOINTS.items():
    checkpoint = torch.load(
        path, map_location="cpu", weights_only=False
    )

    classes = checkpoint["classes"]

    net = models.mobilenet_v3_large(weights=None)
    net.classifier[3] = torch.nn.Linear(
        net.classifier[3].in_features, len(classes)
    )
    net.load_state_dict(checkpoint["state_dict"])
    net.to(device).eval()

    correct = 0
    evaluated = 0

    print("\n==========", model_name, "==========")

    for image_path in images:
        expected = expected_label(image_path.name)

        if expected is None:
            print("SKIPPED:", image_path.name)
            continue

        with Image.open(image_path) as image:
            x = tf(image.convert("RGB")).unsqueeze(0).to(device)

        with torch.inference_mode():
            probabilities = torch.softmax(net(x), dim=1)[0]
            values, indices = torch.topk(probabilities, 3)

        predicted = classes[indices[0].item()]
        confidence = values[0].item()

        evaluated += 1
        correct += int(predicted == expected)

        result = "OK" if predicted == expected else "WRONG"

        print(
            f"{result:5} | {image_path.name:30} "
            f"| {predicted:48} | {confidence:.1%}"
        )

        if predicted != expected:
            print("      Expected:", expected)
            print(
                "      Top 3:",
                [
                    (classes[i.item()], round(v.item(), 3))
                    for v, i in zip(values, indices)
                ]
            )

    print(
        f"\n{model_name} accuracy:",
        f"{correct}/{evaluated}",
        f"({correct / evaluated:.1%})" if evaluated else "N/A"
    )
