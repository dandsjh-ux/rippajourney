"""Cuts the character sheet into the puppet parts and portraits used by the game.
Run:  python3 tools/cut_sprites.py      (needs pillow + numpy)
All coordinates are in a 2000 x 1125 version of the sheet."""
import json, os
from collections import deque
import numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageChops
ROOT = os.path.join(os.path.dirname(__file__), '..')
src = Image.open(os.path.join(ROOT, 'art/source/character-sheet.jpg')).convert('RGB')
F = src.size[0] / 2000
A = np.asarray(src).astype(np.float32)
lum = A @ np.array([.299, .587, .114], np.float32)

def flood_alpha(thr=168):
    """Everything light that is connected to the sheet edge is background."""
    m = Image.fromarray(((lum > thr) * 255).astype(np.uint8))
    m = ImageChops.lighter(m, Image.new('L', m.size, 0))
    ImageDraw.floodfill(m, (2, 2), 128)
    # enclosed gaps between boots / arm / cape are seeded by hand
    for x, y in [(764, 973)]:
        p = (int(x * F), int(y * F))
        if m.getpixel(p) == 255: ImageDraw.floodfill(m, p, 128)
    bg = np.asarray(m) == 128
    a = Image.fromarray(((~bg) * 255).astype(np.uint8)).filter(ImageFilter.MinFilter(3)).filter(ImageFilter.GaussianBlur(.9))
    return a
ALPHA = flood_alpha()

def poly_mask(pts, size=src.size, f=F, blur=.8):
    m = Image.new('L', size, 0)
    ImageDraw.Draw(m).polygon([(x * f, y * f) for x, y in pts], fill=255)
    return m.filter(ImageFilter.GaussianBlur(blur))

def smooth(pts, n=8, closed=True):
    out = []; L = len(pts)
    for i in range(L):
        p0, p1, p2, p3 = (np.array(pts[(i + k) % L], float) for k in (-1, 0, 1, 2))
        for t in np.linspace(0, 1, n, endpoint=False):
            out.append(tuple(.5 * (2 * p1 + (p2 - p0) * t + (2 * p0 - 5 * p1 + 4 * p2 - p3) * t * t + (3 * p1 - p0 - 3 * p2 + p3) * t ** 3)))
    return out

INK = (30, 24, 44)
class Layer:
    """An RGBA sheet-sized canvas we can stamp photo pixels and paint on."""
    def __init__(s): s.im = Image.new('RGBA', src.size, (0, 0, 0, 0))
    def stamp(s, pts, use_alpha=True):
        m = poly_mask(pts)
        if use_alpha: m = ImageChops.multiply(m, ALPHA)
        s.im.paste(src, (0, 0), m) if False else s.im.alpha_composite(Image.merge('RGBA', (*src.split(), m))); return s
    def paint(s, pts, col, clip=None):
        m = poly_mask(pts)
        if clip is not None: m = ImageChops.multiply(m, clip)
        s.im.alpha_composite(Image.merge('RGBA', (*Image.new('RGB', src.size, col).split(), m))); return s
    def line(s, pts, w, col=INK):
        k = 2; bb = Image.new('L', (src.size[0] * k, src.size[1] * k), 0); d = ImageDraw.Draw(bb)
        P = [(x * F * k, y * F * k) for x, y in pts]
        d.line(P, fill=255, width=int(w * F * k), joint='curve')
        for x, y in (P[0], P[-1]):
            r = w * F * k / 2; d.ellipse([x - r, y - r, x + r, y + r], fill=255)
        m = bb.resize(src.size, Image.LANCZOS)
        s.im.alpha_composite(Image.merge('RGBA', (*Image.new('RGB', src.size, col).split(), m))); return s

CREAM, CREAM_SH, TRIM, TRIM_D = (238, 224, 196), (206, 186, 172), (222, 191, 138), (150, 118, 72)
NAVY, NAVY_D, NAVY_L = (92, 96, 134), (66, 64, 98), (133, 136, 178)
PANTS, PANTS_D, BELT, BELT_L = (88, 76, 72), (68, 56, 60), (112, 72, 54), (140, 94, 68)

# ---- head: hood + face
head = Layer().stamp([(540, 130), (875, 130), (875, 330), (850, 372), (803, 404), (786, 409), (768, 407), (742, 390), (722, 379), (700, 377), (664, 377), (610, 345), (540, 300)])
# ---- capelet and the drape over the shoulder (sits on top of the arm)
top = Layer().stamp([(655, 352), (800, 352), (806, 405), (822, 470), (817, 497), (806, 480), (795, 450), (788, 447), (776, 452), (770, 468), (757, 483), (733, 514), (704, 538), (676, 569), (661, 592), (650, 585), (640, 530), (630, 518), (628, 500), (630, 360)])
# ---- lower cape, with the staff painted out and the hidden part extended
cape = Layer()
hidden = [(662, 500), (735, 510), (735, 800), (690, 812), (655, 826), (626, 824), (626, 700)]
cape.paint(hidden, NAVY_D)
cape.stamp([(640, 495), (735, 500), (700, 540), (662, 590), (658, 640), (668, 675), (650, 700), (636, 780), (690, 805), (690, 816), (665, 813), (660, 826), (640, 829), (626, 826), (630, 860), (637, 906), (590, 890), (540, 810), (545, 700), (600, 560)])
cape.paint([(570, 736), (612, 733), (690, 690), (700, 708), (618, 752), (598, 764), (572, 764)], NAVY_D)
cape.paint([(590, 742), (626, 728), (626, 750), (600, 766), (590, 766)], NAVY)
cape.paint([(618, 700), (626, 700), (626, 764), (618, 764)], NAVY_L)
cape.line([(628, 690), (626, 762)], 3)
# ---- tunic with the arm, hand and staff painted out
tunic = Layer()
body = [(700, 470), (780, 450), (800, 460), (822, 540), (822, 600), (826, 650), (838, 760), (842, 795), (829, 806), (826, 792), (800, 781), (795, 750), (789, 810), (735, 811), (690, 803), (636, 779), (650, 700), (664, 640), (668, 560)]
tunic.paint(body, CREAM)
tunic.paint([(700, 470), (735, 505), (730, 560), (700, 640), (704, 705), (690, 730), (676, 800), (636, 779), (650, 700), (664, 640), (668, 560)], CREAM_SH)
# original pixels wherever they are not covered by the arm
tunic.stamp([(775, 452), (788, 445), (800, 455), (815, 490), (828, 540), (822, 585), (820, 598), (800, 620), (772, 636), (756, 636), (752, 610), (735, 560), (731, 535), (735, 513), (757, 483)])
tunic.stamp([(652, 703), (700, 685), (760, 695), (775, 668), (800, 648), (826, 638), (832, 700), (846, 795), (829, 808), (822, 795), (800, 783), (795, 750), (789, 812), (735, 813), (690, 805), (634, 780)])
# repaint where the staff and hand crossed
tunic.paint([(642, 722), (700, 692), (742, 690), (762, 676), (781, 660), (781, 690), (742, 712), (706, 716), (696, 742), (650, 742)], CREAM)
tunic.paint([(642, 722), (700, 692), (708, 700), (704, 716), (694, 744), (650, 742)], CREAM_SH)
tunic.paint([(778, 618), (795, 612), (794, 662), (778, 672)], TRIM)
tunic.line([(779, 612), (777, 680)], 2, TRIM_D).line([(796, 610), (794, 676)], 2.6)
tunic.paint([(666, 561), (740, 561), (742, 586), (664, 584)], BELT).paint([(666, 565), (740, 565), (740, 570), (666, 570)], BELT_L)
tunic.line([(666, 560), (742, 561)], 3).line([(664, 585), (744, 587)], 3)
tunic.paint([(660, 640), (756, 621), (758, 636), (658, 660)], BELT).line([(660, 640), (757, 620)], 3).line([(657, 660), (760, 636)], 3)
tunic.line([(668, 556), (664, 640), (650, 704), (636, 779)], 4)
# ---- arm, sleeve, hand and staff
sleeve = [(733, 511), (731, 540), (732, 553), (738, 575), (753, 620), (757, 638), (752, 645), (775, 640), (800, 625), (800, 628), (818, 611), (826, 607), (832, 585), (854, 571), (868, 569), (901, 573), (897, 590), (886, 617), (887, 622), (872, 632), (830, 628), (812, 644), (802, 643), (761, 668), (757, 684), (724, 694), (712, 688), (612, 748), (598, 761), (574, 762), (586, 742), (602, 733), (640, 716), (700, 680), (702, 670), (672, 678), (660, 645), (659, 590), (676, 566), (704, 535)]
arm = Layer().paint([(690, 520), (733, 505), (733, 560), (680, 580)], CREAM).stamp(sleeve, False)
# ---- leg in two parts
thigh = Layer().paint(smooth([(692, 770), (725, 762), (762, 772), (766, 812), (752, 860), (700, 860), (682, 835), (690, 806)]), PANTS)
thigh.stamp([(690, 806), (764, 811), (756, 845), (747, 861), (700, 859), (680, 846), (680, 830)])
thigh.line([(690, 772), (691, 806)], 4).line([(764, 772), (763, 812)], 4)
boot = Layer().stamp([(682, 844), (700, 857), (735, 861), (752, 856), (756, 875), (754, 900), (745, 905), (742, 940), (760, 963), (786, 978), (796, 1000), (780, 1012), (740, 1009), (684, 998), (684, 890), (672, 885)])
boot.paint([(690, 850), (748, 850), (748, 866), (700, 862)], PANTS_D) if False else None

OUT = {}
def save(layer, name, pivot, scale):
    im = layer.im; bb = im.getchannel('A').point(lambda v: 255 if v > 8 else 0).getbbox()
    pad = 6; bb = (bb[0] - pad, bb[1] - pad, bb[2] + pad, bb[3] + pad); im = im.crop(bb)
    w, h = [round(v * scale / F) for v in im.size]
    # premultiplied resize, so edges stay clean
    a = np.asarray(im).astype(np.float32); al = a[..., 3:] / 255; a[..., :3] *= al
    ch = [np.asarray(Image.fromarray(a[..., i]).resize((w, h), Image.LANCZOS)) for i in range(4)]
    a = np.stack(ch, -1); al = np.clip(a[..., 3:], 1, 255) / 255; a[..., :3] /= al
    Image.fromarray(np.clip(a, 0, 255).astype(np.uint8), 'RGBA').save(os.path.join(ROOT, 'assets', name + '.webp'), quality=90, method=6)
    OUT[name] = dict(px=round((pivot[0] - bb[0] / F) * scale, 1), py=round((pivot[1] - bb[1] / F) * scale, 1), ax=pivot[0], ay=pivot[1], s=scale)
S = .36
save(head, 'r_head', (735, 385), S); save(top, 'r_top', (735, 410), S); save(cape, 'r_cape', (690, 505), S)
save(tunic, 'r_tunic', (735, 640), S); save(arm, 'r_arm', (716, 545), S); save(thigh, 'r_thigh', (727, 785), S); save(boot, 'r_boot', (722, 856), S)

def full(name, box, scale):
    m = Image.new('L', src.size, 0); b = [int(v * F) for v in box]
    m.paste(ALPHA.crop(b), b[:2])
    # keep only the biggest connected shape (drops sparkles and neighbours)
    small = m.resize((m.size[0] // 4, m.size[1] // 4), Image.BOX).point(lambda v: 255 if v > 40 else 0); g = np.asarray(small) > 0
    seen = np.zeros_like(g); best = None
    for y, x in zip(*np.nonzero(g)):
        if seen[y, x]: continue
        q = deque([(y, x)]); seen[y, x] = True; comp = []
        while q:
            a, c = q.popleft(); comp.append((a, c))
            for v, u in ((a + 1, c), (a - 1, c), (a, c + 1), (a, c - 1)):
                if 0 <= v < g.shape[0] and 0 <= u < g.shape[1] and g[v, u] and not seen[v, u]: seen[v, u] = True; q.append((v, u))
        if best is None or len(comp) > len(best): best = comp
    k = np.zeros(g.shape, np.uint8)
    for a, c in best: k[a, c] = 255
    k = Image.fromarray(k).filter(ImageFilter.MaxFilter(3)).resize(src.size, Image.BILINEAR)
    l = Layer(); l.im = Image.merge('RGBA', (*src.split(), ImageChops.multiply(m, k)))
    save(l, name, (box[0], box[1]), scale)
full('p_front', (80, 120, 530, 1020), .8)
full('p_happy', (1385, 85, 1685, 440), .9); full('p_angry', (1650, 285, 1945, 640), .9)
full('p_wow', (1385, 505, 1680, 860), .9); full('p_calm', (1640, 700, 1945, 1050), .9)
for n in list(OUT):
    if n.startswith('p_'): del OUT[n]
open(os.path.join(ROOT, 'js/rig-data.js'), 'w').write('// Made by tools/cut_sprites.py: pivot of every puppet part (px,py in the image, ax,ay on the sheet)\nconst RIG = ' + json.dumps(OUT, indent=1) + ';\n')
