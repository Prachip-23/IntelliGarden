import json
import urllib.request
import urllib.error
from pathlib import Path

BASE = Path("/data/IntelliGarden-v2/phone-test")
URL = "http://localhost:8000/predict"

def test_image(category):
    folder = BASE / category

    images = sorted(
        p for p in folder.iterdir()
        if p.suffix.lower() in {".jpg", ".jpeg", ".png"}
    )

    if not images:
        print(f"No images found in {folder}")
        return

    path = images[0]
    boundary = "IntelliGardenTestBoundary"

    data = path.read_bytes()

    body = (
        f"--{boundary}\r\n"
        f'Content-Disposition: form-data; name="file"; filename="{path.name}"\r\n'
        "Content-Type: image/jpeg\r\n\r\n"
    ).encode() + data + f"\r\n--{boundary}--\r\n".encode()

    request = urllib.request.Request(
        URL,
        data=body,
        headers={
            "Content-Type": f"multipart/form-data; boundary={boundary}"
        },
        method="POST"
    )

    print(f"\nTEST: {category.upper()}")
    print("Image:", path.name)

    try:
        with urllib.request.urlopen(request, timeout=60) as response:
            result = json.loads(response.read())
            print("HTTP status:", response.status)
            print("Plant:", result.get("plant"))
            print("Disease:", result.get("disease"))
            print("Confidence:", result.get("confidence"))
            print("Model:", result.get("model_version"))

    except urllib.error.HTTPError as error:
        print("HTTP status:", error.code)
        print("Response:", error.read().decode())

for category in ("plant", "non_plant"):
    test_image(category)
