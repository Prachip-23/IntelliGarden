from PIL import Image, ImageFilter
from pathlib import Path

folder = Path("web/public/profile-art")
source = Image.open(folder / "profile-reference.png").convert("RGBA")

w, h = source.size

def crop(box):
    x1, y1, x2, y2 = box
    return source.crop((
        round(x1 * w / 1168),
        round(y1 * h / 652),
        round(x2 * w / 1168),
        round(y2 * h / 652)
    ))

def fade_edges(img, left=0, top=0, right=0, bottom=0):
    width, height = img.size
    alpha = Image.new("L", (width, height), 255)
    px = alpha.load()

    for y in range(height):
        for x in range(width):
            a = 255

            if left:
                a = min(a, int(255 * min(1, x / left)))
            if top:
                a = min(a, int(255 * min(1, y / top)))
            if right:
                a = min(a, int(255 * min(1, (width - 1 - x) / right)))
            if bottom:
                a = min(a, int(255 * min(1, (height - 1 - y) / bottom)))

            px[x, y] = max(0, a)

    img.putalpha(alpha.filter(ImageFilter.GaussianBlur(1)))
    return img

# Plant: keep the clean lower illustration
plant = crop((29, 385, 274, 568))
plant = fade_edges(plant, left=15, top=18, right=15)
plant.save(folder / "profile-plant.png")

# Watering can: crop lower to exclude stray text above
can = crop((842, 395, 1148, 568))
can = fade_edges(can, left=16, top=20, right=16)
can.save(folder / "profile-watering-can.png")

# Leaves: isolate the top-right foliage
leaves = crop((920, 0, 1168, 87))
leaves = fade_edges(leaves, left=35, bottom=15)
leaves.save(folder / "profile-leaves.png")

print("Artwork cleaned successfully.")
