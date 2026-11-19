from pathlib import Path

path = Path("ml-service/app.py")
original = path.read_text(encoding="utf-8")

backup = path.with_name("app_before_validator.py")
if not backup.exists():
    backup.write_text(original, encoding="utf-8")

if "VALIDATOR_ENABLED" in original:
    raise SystemExit(
        "Validator integration already appears to exist. "
        "No changes made."
    )

text = original

# 1. Add configuration.
anchor = 'MOCK = os.getenv("ML_MOCK") == "1"'

assert anchor in text, "Configuration anchor not found"

text = text.replace(
    anchor,
    anchor + '''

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
'''
)

# 2. Add separate validator state.
anchor = 'MOCK_CLASSES = ['

assert anchor in text, "State anchor not found"

text = text.replace(
    anchor,
    '''validator_state = {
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


''' + anchor
)

# 3. Load validator during startup.
anchor = '''def startup() -> None:
    load_model()'''

assert anchor in text, "Startup anchor not found"

text = text.replace(
    anchor,
    '''def startup() -> None:
    load_model()
    load_validator()'''
)

# 4. Extend health response.
anchor = '''"version": state["version"]}'''

assert anchor in text, "Health anchor not found"

text = text.replace(
    anchor,
    '''"version": state["version"],
            "validator_enabled": VALIDATOR_ENABLED,
            "validator_loaded": validator_state["model"] is not None,
            "validator_version": validator_state["version"]}'''
)

# 5. Add validator check before disease inference.
anchor = '''    torch = state["torch"]
    x = state["transform"](img).unsqueeze(0)'''

assert anchor in text, "Prediction anchor not found"

text = text.replace(
    anchor,
    '''    torch = state["torch"]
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
            )'''
)

path.write_text(text, encoding="utf-8")

print("Validator integration added successfully.")
print("Backup:", backup)
print("Updated:", path)
