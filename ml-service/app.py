"""IntelliGarden ML service: plant and disease classification with MobileNetV3-Large.

Run:  uvicorn app:app --host 0.0.0.0 --port 8000
Env:  MODEL_PATH (default models/plant_model.pth)
      ML_MOCK=1   returns clearly flagged placeholder predictions so the rest of the app can be tried
                  before a model is trained. Never use in production.
"""
import hashlib
import io
import os
import re
from pathlib import Path

from fastapi import FastAPI, File, HTTPException, UploadFile
from PIL import Image, UnidentifiedImageError

MODEL_PATH = Path(os.getenv("MODEL_PATH", "models/plant_model.pth"))
MOCK = os.getenv("ML_MOCK") == "1"

VALIDATOR_ENABLED = os.getenv("VALIDATOR_ENABLED", "0") == "1"
VALIDATOR_PATH = Path(
    os.getenv(
        "VALIDATOR_PATH",
        "models/experiments/plant_validator_v2.pth"
    )
)
VALIDATOR_THRESHOLD = float(
    os.getenv("VALIDATOR_THRESHOLD", "0.5")
)

MAX_BYTES = 10 * 1024 * 1024
IMG_SIZE = 224
MEAN, STD = (0.485, 0.456, 0.406), (0.229, 0.224, 0.225)

app = FastAPI(title="IntelliGarden ML service")
state = {"model": None, "classes": [], "version": None, "torch": None, "transform": None}

validator_state = {
    "model": None,
    "classes": [],
    "version": None
}


def load_validator() -> None:
    if not VALIDATOR_ENABLED:
        print("[ml] Plant validator disabled")
        return

    if MOCK:
        print("[ml] Mock mode active; validator not used")
        return

    if not VALIDATOR_PATH.exists():
        print(f"[ml] Validator checkpoint missing: {VALIDATOR_PATH}")
        return

    import torch
    from torchvision import models

    ckpt = torch.load(
        VALIDATOR_PATH,
        map_location="cpu",
        weights_only=False
    )

    classes = ckpt["classes"]

    if set(classes) != {"plant", "non_plant"}:
        raise RuntimeError(
            f"Unexpected validator classes: {classes}"
        )

    net = models.mobilenet_v3_large(weights=None)
    net.classifier[3] = torch.nn.Linear(
        net.classifier[3].in_features,
        len(classes)
    )

    net.load_state_dict(ckpt["state_dict"])
    net.eval()

    validator_state.update(
        model=net,
        classes=classes,
        version=ckpt.get("version", "unknown")
    )

    print(
        f"[ml] Loaded validator {validator_state['version']}"
    )


MOCK_CLASSES = [
    "Tomato___healthy", "Tomato___Early_blight", "Tomato___Late_blight",
    "Potato___Early_blight", "Apple___Apple_scab", "Pepper,_bell___healthy",
]


def parse_label(raw: str) -> dict:
    """'Tomato___Late_blight' -> plant 'Tomato', disease 'Late blight'. Handles PlantVillage naming quirks."""
    plant_raw, _, disease_raw = raw.partition("___")
    plant = re.sub(r"\(.*?\)", "", plant_raw).replace("_", " ").split(",")[0].strip()
    disease = disease_raw.replace("_", " ").strip() or "unknown"
    healthy = disease.lower() == "healthy"
    return {"plant": plant, "disease": "healthy" if healthy else disease, "healthy": healthy}


def load_model() -> None:
    if MOCK:
        state["classes"] = MOCK_CLASSES
        state["version"] = "mock"
        return
    if not MODEL_PATH.exists():
        print(f"[ml] No model at {MODEL_PATH}. Train one with train.py (or set ML_MOCK=1 for demo mode).")
        return
    import torch
    from torchvision import models, transforms

    ckpt = torch.load(MODEL_PATH, map_location="cpu")
    classes = ckpt["classes"]
    net = models.mobilenet_v3_large(weights=None)
    net.classifier[3] = torch.nn.Linear(net.classifier[3].in_features, len(classes))
    net.load_state_dict(ckpt["state_dict"])
    net.eval()
    state.update(
        model=net, classes=classes, version=ckpt.get("version", "unknown"), torch=torch,
        transform=transforms.Compose([
            transforms.Resize(256), transforms.CenterCrop(IMG_SIZE), transforms.ToTensor(),
            transforms.Normalize(MEAN, STD),
        ]),
    )
    print(f"[ml] Loaded model {state['version']} with {len(classes)} classes")


@app.on_event("startup")
def startup() -> None:
    load_model()
    load_validator()


@app.get("/health")
def health():
    return {"status": "ok", "model_loaded": state["model"] is not None, "mock": MOCK, "classes": len(state["classes"]), "version": state["version"],
            "validator_enabled": VALIDATOR_ENABLED,
            "validator_loaded": validator_state["model"] is not None,
            "validator_version": validator_state["version"]}


def open_image(data: bytes) -> Image.Image:
    try:
        img = Image.open(io.BytesIO(data))
        img.load()
    except (UnidentifiedImageError, OSError, Image.DecompressionBombError):
        raise HTTPException(422, "That file could not be read as an image. Try a clear JPG or PNG.")
    if min(img.size) < 32:
        raise HTTPException(422, "That image is too small to analyse. Use a larger photo.")
    return img.convert("RGB")  # drops alpha / palette; consistent input for the model


@app.post("/predict")
async def predict(file: UploadFile = File(...)):
    data = await file.read()
    if not data:
        raise HTTPException(422, "The uploaded file is empty.")
    if len(data) > MAX_BYTES:
        raise HTTPException(422, "The image is too large. Use a photo under 10 MB.")
    img = open_image(data)

    if MOCK:
        # Deterministic placeholder from the image bytes. NOT a real prediction.
        h = int(hashlib.sha256(data).hexdigest(), 16)
        idx = h % len(MOCK_CLASSES)
        conf = 0.55 + (h >> 8) % 40 / 100
        order = [MOCK_CLASSES[(idx + i) % len(MOCK_CLASSES)] for i in range(3)]
        confs = [conf, (1 - conf) * 0.6, (1 - conf) * 0.4]
        top = [{**parse_label(c), "confidence": round(p, 4)} for c, p in zip(order, confs)]
        return {**top[0], "top": top, "model_version": "mock", "demo": True}

    if state["model"] is None:
        raise HTTPException(503, "The plant model is not loaded. Train one with train.py and restart the service.")

    torch = state["torch"]
    x = state["transform"](img).unsqueeze(0)

    if VALIDATOR_ENABLED:
        validator = validator_state["model"]

        if validator is None:
            raise HTTPException(
                503,
                "Plant validator is enabled but not loaded."
            )

        with torch.no_grad():
            validator_probs = torch.softmax(
                validator(x), dim=1
            )[0]

        plant_index = validator_state["classes"].index("plant")
        plant_probability = float(
            validator_probs[plant_index]
        )

        if plant_probability < VALIDATOR_THRESHOLD:
            raise HTTPException(
                status_code=422,
                detail=(
                    "This image does not appear to contain a "
                    "suitable plant or leaf. Please upload a "
                    "clear photograph of a plant."
                )
            )
    with torch.no_grad():
        probs = torch.softmax(state["model"](x), dim=1)[0]
    k = min(3, len(state["classes"]))
    vals, idxs = torch.topk(probs, k)
    top = [{**parse_label(state["classes"][i]), "confidence": round(float(v), 4)} for v, i in zip(vals, idxs)]
    return {**top[0], "top": top, "model_version": state["version"], "demo": False}
