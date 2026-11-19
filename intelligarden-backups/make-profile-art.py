from PIL import Image
from pathlib import Path

folder = Path("web/public/profile-art")
source = folder / "profile-reference.png"

im = Image.open(source).convert("RGBA")
w, h = im.size

print("Reference size:", w, h)

# Reference artwork coordinates are based on the
# 1168 x 652 reference image.
def crop_scaled(name, box):
    x1, y1, x2, y2 = box
    region = im.crop((
        round(x1 * w / 1168),
        round(y1 * h / 652),
        round(x2 * w / 1168),
        round(y2 * h / 652),
    ))
    region.save(folder / name)
    print("Created:", name)

crop_scaled("profile-plant.png", (29, 359, 274, 568))
crop_scaled("profile-watering-can.png", (842, 350, 1148, 568))
crop_scaled("profile-leaves.png", (911, 0, 1168, 93))
