"""Turns the original art in public/bloon into the optimised layers in public/journey.

Run from the project root:  python scripts/build_assets.py
Needs: pip install pillow numpy scipy
"""
import json
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
import numpy as np
from PIL import Image, ImageDraw, ImageOps
from scipy import ndimage as nd

SRC, OUT = Path('public/bloon'), Path('public/journey')
OUT.mkdir(parents=True, exist_ok=True)
(OUT / 'photos').mkdir(exist_ok=True)
POOL = ThreadPoolExecutor(4)  # WebP encoding is the slow part, so it runs in the background
JOBS = []


def load(name):
    return Image.open(SRC / f'{name}.png')


def clean(im, lo=14, hi=235):
    """Remove the faint haze around cut-outs so edges stay crisp."""
    a = np.array(im.convert('RGBA')).astype(float)
    a[..., 3] = np.clip((a[..., 3] - lo) * 255 / (hi - lo), 0, 255)
    return Image.fromarray(a.astype('uint8'))


def trim(im):
    return im.crop(im.getchannel('A').point(lambda v: 255 if v > 8 else 0).getbbox())


def save(im, name, w=None, h=None, q=76):
    if w:
        im = im.resize((w, round(im.height * w / im.width)), Image.LANCZOS)
    if h:
        im = im.resize((round(im.width * h / im.height), h), Image.LANCZOS)
    JOBS.append(POOL.submit(im.save, OUT / f'{name}.webp', quality=q, method=5, alpha_quality=80))
    return im


def main_component(im, box):
    """Cut one item out of a sheet, dropping slivers of its neighbours."""
    c = im.crop(box)
    a = np.array(c)
    lab, n = nd.label(nd.binary_dilation(a[..., 3] > 20, iterations=3))
    if n > 1:
        big = 1 + np.argmax(nd.sum(np.ones_like(lab), lab, range(1, n + 1)))
        a[..., 3] = np.where(lab == big, a[..., 3], 0)
    return trim(Image.fromarray(a))


# ---------- skies and backgrounds ----------
garden, sky = load('Romantic Cherry Blossom Meadow Sunrise'), load('Dreamy Sunrise Above the Clouds')
save(garden, 'garden', q=72)
save(sky, 'sky', q=80)
save(load('Romantic Golden Floral Sky Border'), 'invite', q=82)
save(load('The Kingsbury Hotel Fountain Facade'), 'venue', w=1500, q=72)
sheet = load('Romantic Sunrise with Satin Ribbons and Petals')
sunset = sheet.crop((0, 2, 508, 1022)).convert('RGB')
save(sunset, 'sunset', w=1016, q=82)

# ---------- balloons ----------
def taller_basket(im, bands):
    """Lengthen only the wicker: rows y0-y1 are stretched by k, blended smoothly into the untouched rows."""
    a = np.array(im).astype(float)
    h = a.shape[0]
    density = np.ones(h)
    for y0, y1, k in bands:
        density[y0:y1] = k
    at = np.concatenate([[0], np.cumsum(nd.gaussian_filter1d(density, 9))])[:-1]
    src = np.interp(np.arange(int(at[-1]) + 1), at, np.arange(h))
    a[..., :3] *= a[..., 3:] / 255
    i = np.floor(src).astype(int)
    t = (src - i)[:, None, None]
    out = a[i] * (1 - t) + a[np.minimum(i + 1, h - 1)] * t
    out[..., :3] /= np.maximum(out[..., 3:], 1) / 255
    return Image.fromarray(out.clip(0, 255).astype('uint8'))


front = trim(taller_basket(clean(load('Romantic Gold Wedding Balloon Couple')), [(1300, 1415, 1.5), (1415, 1462, 2.0)]))
rear = trim(taller_basket(clean(load('Elegant Wedding Balloon Ride')), [(1335, 1410, 1.4), (1410, 1455, 2.2)]))
save(front, 'balloon', h=1200, q=78)
save(front, 'balloon-sm', h=360)
save(rear, 'balloon-rear', h=900, q=78)
save(rear, 'balloon-rear-sm', h=420)
save(trim(clean(load('Ornate Ivory Floral Hot Air Balloon'))), 'balloon-empty', h=700)
save(trim(clean(load('Ornate Ivory and Gold Wedding Balloon'))), 'balloon-count', h=640)
for name, key in (('Ornate Pink Balloon Oval Frame with Floral Bow', 'frame-bride'),
                  ('Ornate Sky-Blue Balloon Portrait Frame', 'frame-groom')):
    im = clean(load(name), 40, 235)
    a = np.array(im)[..., 3]
    lab, _ = nd.label(a < 60)
    hole = nd.find_objects(lab)[lab[1000, 512] - 1]
    box = im.getchannel('A').point(lambda v: 255 if v > 8 else 0).getbbox()
    w, h = box[2] - box[0], box[3] - box[1]
    print(key, w, h, 'hole %', [round(100 * v, 2) for v in (
        (hole[1].start - box[0]) / w, (hole[0].start - box[1]) / h,
        (hole[1].stop - hole[1].start) / w, (hole[0].stop - hole[0].start) / h)])
    save(im.crop(box), key, h=960, q=76)

# ---------- ornaments ----------
save(trim(clean(load('Golden Braided Rope with Satin Bow and Tassel'))), 'rope', h=800)
save(trim(clean(load('Ornate Vintage Balloon Ticket Frame'))), 'ticket', w=1400)
seal = save(trim(clean(load('Ornate Golden Hot Air Balloon Seal'))), 'seal', w=560)
seal.resize((96, 96), Image.LANCZOS).save(OUT / 'icon.png')
corners = clean(load('Ornate Ivory Rose Corner Florals'))
save(trim(corners.crop((0, 0, 1000, 724))), 'floral-left', w=640)
save(trim(corners.crop((1150, 0, 2172, 724))), 'floral-right', w=640)

clouds = clean(load('Dreamy Golden-Hour Cloud Asset Sheet'), 26, 240)
for i, b in enumerate([(0, 6, 507, 236), (525, 25, 1005, 196), (0, 249, 524, 393), (550, 198, 980, 398),
                       (502, 396, 1016, 590)], 1):
    save(main_component(clouds, b), f'cloud-{i}', w=700, q=78)
bank_src = clouds.crop((0, 572, 1024, 1536))
bank = np.array(bank_src).astype(float)
lab, n = nd.label(bank[..., 3] > 20)
bank[..., 3] *= nd.binary_dilation(lab == 1 + np.argmax(nd.sum(lab > 0, lab, range(1, n + 1))), iterations=6)
# feather the sheet's cut edges so the bank melts into any sky
y, x = np.mgrid[0:bank.shape[0], 0:bank.shape[1]]
edge = np.clip(np.minimum(x, 1023 - x) / 130, 0, 1) * np.clip((bank.shape[0] - y) / 230, 0, 1)
bank[..., 3] *= edge * edge * (3 - 2 * edge)
save(Image.fromarray(bank.astype('uint8')), 'cloud-bank', w=1000, q=66)

islands = clean(load('Ornate Floating Wedding Islands'))
for n, b in dict(arch=(85, 5, 712, 548), poruwa=(795, 26, 1400, 535), cake=(510, 478, 968, 1012),
                 gate=(974, 504, 1536, 1016), rings=(10, 566, 490, 1010)).items():
    save(main_component(islands, b), f'island-{n}', w=520)

bits = clean(sheet, 24, 240)
for i, b in enumerate([(516, 24, 1026, 229), (1022, 22, 1524, 202), (514, 226, 1016, 378), (1020, 226, 1530, 382),
                       (514, 394, 1018, 555), (1020, 394, 1530, 557)], 1):
    save(main_component(bits, b), f'ribbon-{i}', w=420, q=80)
for i, b in enumerate([(526, 594, 684, 758), (692, 595, 850, 750), (852, 612, 1020, 750), (1020, 597, 1184, 768),
                       (1355, 595, 1522, 758), (680, 780, 848, 940)], 1):
    save(main_component(bits, b), f'petal-{i}', w=72)

# ---------- songbirds ----------
# Each bird is split into body and wings on one shared canvas, so the page can flap the wings from the shoulder.
birds = clean(load('Six Blue and Peach Songbirds in Flight'), 24, 238)

def bird_part(name, box, outline, w):
    """Keep what lies inside `outline` (sheet coordinates) with a slightly feathered cut."""
    mask = Image.new('L', birds.size)
    ImageDraw.Draw(mask).polygon(outline, fill=255)
    part = np.array(birds)
    part[..., 3] = part[..., 3] * nd.gaussian_filter(np.array(mask) / 255., 2)
    save(Image.fromarray(part).crop(box), f'bird-{name}', w=w)

side_box, front_box = (505, 510, 1015, 995), (428, 40, 1118, 487)
bird_part('body', side_box, [(505, 995), (505, 900), (700, 851), (738, 840), (762, 828), (785, 807), (803, 790), (840, 777),
                         (885, 772), (925, 772), (960, 800), (960, 995)], 300)
bird_part('wing-near', side_box, [(505, 620), (600, 630), (715, 720), (765, 752), (803, 788), (826, 800), (834, 814), (822, 826),
                              (795, 829), (762, 830), (740, 834), (715, 846), (600, 830), (505, 720)], 300)
bird_part('wing-far', side_box, [(768, 754), (755, 700), (900, 510), (1015, 510), (1015, 620), (895, 772), (880, 785), (806, 798), (801, 785)], 300)
bird_part('front-body', front_box, [(725, 150), (815, 150), (806, 215), (816, 236), (825, 256), (824, 292), (818, 316), (803, 337), (910, 385),
                                (910, 487), (630, 487), (630, 385), (738, 337), (724, 316), (718, 292), (717, 256), (726, 236), (736, 215)], 420)
bird_part('front-left', front_box, [(428, 40), (560, 40), (732, 215), (745, 230), (745, 330), (730, 337), (600, 337), (560, 310), (500, 262), (428, 200)], 420)
bird_part('front-right', front_box, [(1118, 40), (980, 40), (810, 215), (797, 230), (797, 330), (812, 337), (945, 337), (985, 310), (1046, 262), (1118, 200)], 420)

# ---------- blossom branches lifted off the garden's blue sky ----------
def branch(box, name):
    c = np.array(garden.crop(box).convert('RGB')).astype(float)
    blueness = nd.gaussian_filter(c[..., 2] - c[..., 0], .7)
    alpha = np.clip((34 - blueness) / 22, 0, 1)
    lab, n = nd.label(alpha > .3)
    size = nd.sum(alpha > .3, lab, range(1, n + 1))
    keep = np.isin(lab, 1 + np.flatnonzero(size > 500))
    alpha *= nd.binary_dilation(keep, iterations=2)
    alpha *= np.clip((box[3] - box[1] - np.mgrid[0:c.shape[0], 0:c.shape[1]][0]) / 40, 0, 1)
    if box[0] == 0:
        alpha[285:, :95] = 0  # hazy horizon light, not blossom
    save(Image.fromarray(np.dstack([c, alpha * 255]).astype('uint8')), name)
branch((0, 0, 510, 350), 'branch-left')
branch((610, 0, 941, 332), 'branch-right')

# distant green hills, feathered, for the landing scene
hills = np.dstack([np.array(garden.crop((0, 700, 941, 1240)).convert('RGB')), np.full((540, 941), 255, 'uint8')]).astype(float)
yy = np.mgrid[0:540, 0:941][0]
hills[..., 3] *= np.clip(yy / 150, 0, 1)
save(Image.fromarray(hills.astype('uint8')), 'hills', q=68)

# ---------- sparkle trail + its centre line ----------
trail_src = load('Elegant Golden S-Curve Sparkle Trail').convert('RGBA')
trail_box = (150, 50, 850, 1520)
trail = clean(trail_src.crop(trail_box), 20, 235)
save(trail, 'trail', h=1300, q=80)
a = nd.gaussian_filter(np.array(trail)[..., 3].astype(float), 5)
pts, last = [], None
for yv in range(60, trail.height - 25, 4):
    row = a[yv].copy()
    if last is not None:  # stay on the same strand, do not jump to sparkles
        row *= np.exp(-((np.arange(row.size) - last) / 60.) ** 2)
    if row.max() < 6:
        continue
    last = int(row.argmax())
    pts.append((last, yv))
xs = nd.gaussian_filter1d([p[0] for p in pts], 3)
curve = [[round(float(xs[i]) / trail.width, 4), round(pts[i][1] / trail.height, 4)] for i in range(0, len(pts), 5)]
Path('src/journey/trailCurve.json').parent.mkdir(parents=True, exist_ok=True)
Path('src/journey/trailCurve.json').write_text(json.dumps(curve))

# ---------- couple photographs: cropped and resized only, never retouched ----------
def photo(name, source, longest=1600, box=None):
    """`box` is left, top, right, bottom as fractions of the original."""
    im = Image.open(SRC / source)
    im.draft('RGB', (3200, 3200))  # decode at reduced size: much faster, still larger than needed
    im = ImageOps.exif_transpose(im).convert('RGB')
    if box:
        im = im.crop(tuple(round(v * (im.width, im.height)[i % 2]) for i, v in enumerate(box)))
    im.thumbnail((longest, longest), Image.LANCZOS)
    im.save(OUT / 'photos' / f'{name}.webp', quality=76, method=5)


PALACE, HANDS, SUNLIT, CLOSE, ARCHES, EVENING = (
    'pexels-bhavitya-3584870.jpg', 'pexels-framesbygaurav-36967368.jpg', 'pexels-framesbygaurav-36967369.jpg',
    'pexels-framesbygaurav-36967370.jpg', 'pexels-framesbygaurav-36967371.jpg', 'pexels-sb-click-film-s-2160410226-36703630.jpg')
for args in [
    ('gallery-1', CLOSE), ('gallery-2', ARCHES), ('gallery-3', HANDS), ('gallery-4', SUNLIT), ('gallery-5', PALACE), ('gallery-6', EVENING),
    ('bride', 'Serene Lavender Sari Portrait.png', 900, (.19, .015, .83, .485)),
    ('groom', 'Elegant Ivory Nehru Vest Portrait.png', 900, (.165, .065, .795, .528)),
    ('story-1', SUNLIT, 1100, (.10, .33, .95, 1)), ('story-2', ARCHES, 1100, (.46, .30, .90, 1)),
    ('story-3', HANDS, 1100), ('story-4', EVENING, 1100, (.31, .48, .59, 1)),
]:
    JOBS.append(POOL.submit(photo, *args))

# ---------- social share card ----------
card = sky.crop((0, 150, 941, 644)).resize((1200, 630), Image.LANCZOS).convert('RGBA')
b = front.resize((round(front.width * 600 / front.height), 600), Image.LANCZOS)
card.alpha_composite(b, (600 - b.width // 2, 18))
card.convert('RGB').save(OUT / 'share.jpg', quality=86)

for job in JOBS:
    job.result()
POOL.shutdown()
