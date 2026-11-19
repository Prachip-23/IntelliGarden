import base64
import json
import urllib.request

with open("potato_image_base64.txt", "r") as f:
    image_data = base64.b64decode(f.read().strip())

boundary = "----IntelliGardenBoundary"
body = (
    f"--{boundary}\r\n"
    'Content-Disposition: form-data; name="file"; filename="potato_test.jpg"\r\n'
    "Content-Type: image/jpeg\r\n\r\n"
).encode() + image_data + f"\r\n--{boundary}--\r\n".encode()

request = urllib.request.Request(
    "http://localhost:3000/api/diagnose",
    data=body,
    headers={"Content-Type": f"multipart/form-data; boundary={boundary}"},
    method="POST",
)

try:
    with urllib.request.urlopen(request, timeout=60) as response:
        print(response.read().decode())
except Exception as error:
    print("Test response:", error)
