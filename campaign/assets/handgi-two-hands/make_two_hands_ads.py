#!/usr/bin/env python3
"""Tlachihuani 1.8.0 ad set: HandGI holds a window with both hands.

Static campaign images that explain the two-hand capability of HandGI
(Resize Window). The AI-generated HandGI portrait is used unchanged: it is only
scaled and cropped. Nothing here draws, edits or combines pictures of her.
The explanations are text plus hands drawn from 21 joints, the way HandGI
draws hands without showing the camera picture.

Outputs (English in en/, Spanish in es/), all PNG:
  two-hands-hero-1920x1080.png          web hero, X or LinkedIn header, slides
  two-hands-square-1080x1080.png        Instagram, LinkedIn or Facebook post
  two-hands-story-1080x1920.png         Stories, Reels, TikTok or Shorts cover
  two-hands-how-it-works-1920x1080.png  the five moves of Resize Window
  two-hands-four-signs-1920x1080.png    the four frame signs and their corners
and contact-sheet.png beside this script.

Usage:  python make_two_hands_ads.py [--lang en|es|all] [--only hero,square,story,how,signs]
"""
from __future__ import annotations

import argparse
import functools
import math
import time
from pathlib import Path

from PIL import Image, ImageDraw, ImageFilter, ImageFont

HERE = Path(__file__).resolve().parent
WEB_APP = HERE.parents[2]
PORTRAITS = WEB_APP / "assets" / "image-sources" / "tlachihuani"
FONT_DIR = Path("C:/Windows/Fonts")
S = 2  # everything is drawn at twice the size, then scaled down

# XAIHT palette (campaign/brand/brand_system.md)
OBSIDIAN = (9, 11, 12)
CHALK = (242, 243, 238)
MAIZE = (214, 168, 75)
JADE = (66, 167, 131)
CYAN = (54, 183, 217)
CARD = (17, 21, 24)
CARD_LINE = (38, 45, 50)
# a dark window like HandGI's own
WIN_BODY = (20, 27, 38)
WIN_BAR = (27, 36, 51)
WIN_LINE = (70, 84, 104)

# (font file, weight, optical size). The brand faces (Space Grotesk, IBM Plex,
# Inter) are not installed here, so Segoe UI Variable and Cascadia Mono stand in.
DISPLAY = ("SegUIVar.ttf", 660, 36)
BODY = ("SegUIVar.ttf", 420, 12)
BODY_BOLD = ("SegUIVar.ttf", 610, 14)
MONO = ("CascadiaMono.ttf", 560, None)

NAMES = {
    "hero": "two-hands-hero-1920x1080.png",
    "square": "two-hands-square-1080x1080.png",
    "story": "two-hands-story-1080x1920.png",
    "how": "two-hands-how-it-works-1920x1080.png",
    "signs": "two-hands-four-signs-1920x1080.png",
}

COPY = {
    "en": {
        "kicker": "NEW IN TLACHIHUANI 1.8.0 · HANDGI",
        "head": [[("Two ", CHALK), ("hands.", MAIZE)], [("One window.", CHALK)]],
        "sub": "Show both hands, frame two opposite corners, and the active window follows you.",
        "label": "THE RESIZE WINDOW GESTURE",
        "steps": [("Frame two opposite corners", "Front Left Hand Frame + Back Right Hand Frame"),
                  ("Pull apart or closer to resize it", "Move them together to move it"),
                  ("Open a hand to let it go", "The window stays where you leave it")],
        "facts": "Runs on your PC · Starts paused · Needs a camera",
        "credit": "AI-generated portrait.",
        "how_kicker": "TLACHIHUANI 1.8.0 · HANDGI · RESIZE WINDOW",
        "how_head": "How Resize Window works",
        "how": [("Show both hands", "Both hands in view (Present)."),
                ("Frame two opposite corners", "Front Left and Back Right Hand Frame, locked."),
                ("Move them together", "The window moves with your hands."),
                ("Pull apart or closer", "The window grows or shrinks."),
                ("Open a hand", "HandGI lets the window go.")],
        "how_note": "New users get Resize Window switched on. "
                    "The preset “Move and resize with both hands” starts Off.",
        "signs_kicker": "TLACHIHUANI 1.8.0 · HANDGI · STATICS",
        "signs_head": [[("Four signs.", CHALK)], [("Four ", CHALK), ("corners.", MAIZE)]],
        "signs_sub": "The left hand points right and the right hand points left. "
                     "Each sign holds one corner of the active window.",
        "signs": [("Front Left Hand Frame", "Upper-left corner"),
                  ("Back Left Hand Frame", "Lower-left corner"),
                  ("Front Right Hand Frame", "Upper-right corner"),
                  ("Back Right Hand Frame", "Lower-right corner")],
        "signs_pairs": "Lock two opposite corners: upper-left with lower-right, or lower-left with upper-right.",
        "tags": {"tl": "FRONT LEFT", "bl": "BACK LEFT", "tr": "FRONT RIGHT", "br": "BACK RIGHT"},
    },
    "es": {
        "kicker": "NUEVO EN TLACHIHUANI 1.8.0 · HANDGI",
        "head": [[("Dos ", CHALK), ("manos.", MAIZE)], [("Una ventana.", CHALK)]],
        "sub": "Muestra las dos manos, enmarca dos esquinas opuestas y la ventana activa te sigue.",
        "label": "EL GESTO RESIZE WINDOW",
        "steps": [("Enmarca dos esquinas opuestas", "Front Left Hand Frame + Back Right Hand Frame"),
                  ("Sepáralas o acércalas para cambiar su tamaño", "Muévelas juntas para moverla"),
                  ("Abre una mano para soltarla", "La ventana se queda donde la dejas")],
        "facts": "Funciona en tu PC · Empieza en pausa · Requiere cámara",
        "credit": "Retrato generado con IA.",
        "how_kicker": "TLACHIHUANI 1.8.0 · HANDGI · RESIZE WINDOW",
        "how_head": "Así funciona Resize Window",
        "how": [("Muestra las dos manos", "Ambas manos a la vista (Present)."),
                ("Enmarca dos esquinas opuestas", "Front Left y Back Right Hand Frame, fijas."),
                ("Muévelas juntas", "La ventana se mueve con tus manos."),
                ("Sepáralas o acércalas", "La ventana crece o se encoge."),
                ("Abre una mano", "HandGI suelta la ventana.")],
        "how_note": "Los usuarios nuevos reciben Resize Window activado. "
                    "El preset “Move and resize with both hands” empieza en Off.",
        "signs_kicker": "TLACHIHUANI 1.8.0 · HANDGI · STATICS",
        "signs_head": [[("Cuatro señas.", CHALK)], [("Cuatro ", CHALK), ("esquinas.", MAIZE)]],
        "signs_sub": "La mano izquierda apunta a la derecha y la derecha, a la izquierda. "
                     "Cada seña sujeta una esquina de la ventana activa.",
        "signs": [("Front Left Hand Frame", "Esquina superior izquierda"),
                  ("Back Left Hand Frame", "Esquina inferior izquierda"),
                  ("Front Right Hand Frame", "Esquina superior derecha"),
                  ("Back Right Hand Frame", "Esquina inferior derecha")],
        "signs_pairs": "Fija dos esquinas opuestas: superior izquierda con inferior derecha, "
                       "o inferior izquierda con superior derecha.",
        "tags": {"tl": "FRONT LEFT", "bl": "BACK LEFT", "tr": "FRONT RIGHT", "br": "BACK RIGHT"},
    },
}

# Hands drawn from 21 joints: 0 wrist, 1-4 thumb, 5-8 index, 9-12 middle,
# 13-16 ring, 17-20 pinky.
BONES = (
    (0, 1), (1, 2), (2, 3), (3, 4),
    (0, 5), (5, 6), (6, 7), (7, 8),
    (5, 9), (9, 10), (10, 11), (11, 12),
    (9, 13), (13, 14), (14, 15), (15, 16),
    (13, 17), (17, 18), (18, 19), (19, 20), (0, 17),
)
PALM = (0, 1, 2, 5, 9, 13, 17)

# Front Left Hand Frame on the upper-left corner of a window: an L made with the
# index and the thumb, the other three fingers curled into the palm. The corner
# sits in the crook at (0, 0) and the window lies toward +x/+y: the index runs
# right just above the top edge, the thumb runs down just left of the left edge,
# the wrist is up and to the left. Mirrored, it holds the other three corners.
FRAME = (
    (-62, -38), (-48, -10), (-22, 18), (-14, 48), (-10, 72),
    (24, -12), (66, -10), (90, -9), (110, -8),
    (28, -34), (8, -30), (-4, -28), (-12, -30),
    (24, -54), (5, -51), (-6, -48), (-14, -48),
    (14, -72), (-2, -67), (-12, -64), (-19, -64),
)
# Open right hand, palm to the camera: wrist at (0, 0), fingers up, thumb in.
OPEN = (
    (0, 0), (-30, -12), (-54, -34), (-70, -58), (-82, -80),
    (-26, -84), (-32, -122), (-35, -146), (-37, -168),
    (-2, -88), (-2, -130), (-2, -157), (-2, -180),
    (20, -82), (25, -120), (28, -144), (30, -164),
    (38, -70), (48, -100), (54, -120), (58, -138),
)


def mix(color, t, bg=OBSIDIAN):
    return tuple(int(round(b + (c - b) * t)) for c, b in zip(color, bg))


def iround(values):
    return tuple(int(round(v)) for v in values)


def box(rect):
    return iround(v * S for v in rect)


def circle(p, r):
    return (p[0] - r, p[1] - r, p[0] + r, p[1] + r)


@functools.lru_cache(maxsize=None)
def font(spec, size):
    file, weight, opsz = spec
    f = ImageFont.truetype(str(FONT_DIR / file), max(1, int(round(size * S))))
    try:
        axes = f.get_variation_axes()
    except (OSError, AttributeError):
        return f
    values = []
    for axis in axes:
        name = axis.get("name", b"")
        if isinstance(name, bytes):
            name = name.decode("latin-1", "ignore")
        name = name.lower()
        lo, hi = axis.get("minimum", 0), axis.get("maximum", 0)
        if name.startswith("weight"):
            values.append(max(lo, min(hi, weight)))
        elif name.startswith("optical") and opsz is not None:
            values.append(max(lo, min(hi, opsz)))
        else:
            values.append(axis.get("default", lo))
    try:
        f.set_variation_by_axes(values)
    except (OSError, ValueError):
        pass
    return f


def text(img, xy, s, spec, size, color, anchor="ls"):
    ImageDraw.Draw(img).text((xy[0] * S, xy[1] * S), s, font=font(spec, size), fill=color, anchor=anchor)


def text_width(s, spec, size):
    return font(spec, size).getlength(s) / S


def wrap(s, spec, size, max_w):
    lines, line = [], ""
    for word in s.split():
        trial = f"{line} {word}".strip()
        if line and text_width(trial, spec, size) > max_w:
            lines.append(line)
            line = word
        else:
            line = trial
    if line:
        lines.append(line)
    return lines


def put(img, layer, x, y):
    """alpha_composite that accepts negative offsets (Pillow does not)."""
    x, y = int(round(x)), int(round(y))
    sx, sy = max(0, -x), max(0, -y)
    if sx or sy:
        if sx >= layer.width or sy >= layer.height:
            return
        layer = layer.crop((sx, sy, layer.width, layer.height))
        x, y = x + sx, y + sy
    if x >= img.width or y >= img.height:
        return
    img.alpha_composite(layer, dest=(x, y))


def canvas(w, h):
    img = Image.new("RGBA", (w * S, h * S), OBSIDIAN + (255,))
    d = ImageDraw.Draw(img)
    dot, r, step = mix(CHALK, 0.075), 1.15 * S, 28
    for yy in range(step // 2, h, step):
        for xx in range(step // 2, w, step):
            d.ellipse((xx * S - r, yy * S - r, xx * S + r, yy * S + r), fill=dot)
    return img


def finish(img, w, h):
    return img.resize((w, h), Image.LANCZOS).convert("RGB")


def photo_panel(img, photo, rect, scale, left, top):
    """The portrait unchanged: only scaled, then cropped to rect."""
    x0, y0, x1, y1 = rect
    w, h = x1 - x0, y1 - y0
    big = photo.resize((round(photo.width * scale * S), round(photo.height * scale * S)), Image.LANCZOS)
    img.paste(big.crop(iround((left * S, top * S, (left + w) * S, (top + h) * S))), iround((x0 * S, y0 * S)))


# ---------------------------------------------------------------------------
# windows, hands and marks

def window_rect(cx, cy, w):
    bar = max(14.0, w * 0.05)
    h = w * 0.75 + bar
    return (cx - w / 2, cy - h / 2, cx + w / 2, cy + h / 2)


def window_content(d, W, H, bh):
    """A plain app page: a heading, three lines, a picture and a small chart."""
    ch, m = H - bh, W * 0.07
    rad = max(1, int(W * 0.01))
    y = bh + m
    d.rounded_rectangle(iround((m, y, m + W * 0.44, y + ch * 0.08)), radius=rad, fill=mix(CHALK, 0.34, WIN_BODY))
    y += ch * 0.08 + m * 0.7
    for frac in (0.84, 0.70, 0.78):
        d.rounded_rectangle(iround((m, y, m + (W - 2 * m) * frac, y + ch * 0.04)), radius=rad,
                            fill=mix(CHALK, 0.15, WIN_BODY))
        y += ch * 0.04 + m * 0.4
    y += m * 0.3
    bottom, mid = H - m, W * 0.5
    px0, py0, px1, py1 = m, y, mid - m * 0.35, bottom
    pw, ph = px1 - px0, py1 - py0
    d.rounded_rectangle(iround((px0, py0, px1, py1)), radius=rad * 2, fill=mix(CYAN, 0.2, WIN_BODY))
    d.polygon([(px0 + pw * 0.06, py1 - ph * 0.1), (px0 + pw * 0.36, py0 + ph * 0.36),
               (px0 + pw * 0.62, py1 - ph * 0.1)], fill=mix(CHALK, 0.32, WIN_BODY))
    d.polygon([(px0 + pw * 0.40, py1 - ph * 0.1), (px0 + pw * 0.66, py0 + ph * 0.5),
               (px0 + pw * 0.94, py1 - ph * 0.1)], fill=mix(CHALK, 0.22, WIN_BODY))
    r = min(pw, ph) * 0.1
    d.ellipse(circle((px0 + pw * 0.76, py0 + ph * 0.26), r), fill=mix(MAIZE, 0.8, WIN_BODY))
    bars = (0.45, 0.72, 0.55, 0.9, 0.64)
    bx0, bx1 = mid + m * 0.35, W - m
    step = (bx1 - bx0) / len(bars)
    for i, f in enumerate(bars):
        x = bx0 + i * step
        col = mix(JADE if i % 2 == 0 else CYAN, 0.78, WIN_BODY)
        d.rounded_rectangle(iround((x, bottom - (bottom - y) * f, x + step * 0.62, bottom)), radius=rad, fill=col)


def draw_window(img, rect, icon):
    x0, y0, x1, y1 = rect
    w1, h1 = x1 - x0, y1 - y0
    bar = max(14.0, w1 * 0.05)
    blur, drop, pad = max(6.0, w1 * 0.03), max(4.0, w1 * 0.022), max(24.0, w1 * 0.09)
    sh = Image.new("RGBA", iround(((w1 + 2 * pad) * S, (h1 + 2 * pad) * S)), (0, 0, 0, 0))
    ImageDraw.Draw(sh).rounded_rectangle(box((pad, pad + drop, pad + w1, pad + drop + h1)),
                                         radius=int(10 * S), fill=(0, 0, 0, 205))
    put(img, sh.filter(ImageFilter.GaussianBlur(blur * S)), (x0 - pad) * S, (y0 - pad) * S)
    W, H = int(round(w1 * S)), int(round(h1 * S))
    bh = int(round(bar * S))
    body = Image.new("RGBA", (W, H), WIN_BODY + (255,))
    d = ImageDraw.Draw(body)
    window_content(d, W, H, bh)
    d.rectangle((0, 0, W, bh), fill=WIN_BAR + (255,))
    d.line((0, bh, W, bh), fill=WIN_LINE + (255,), width=max(1, S))
    isz = max(4, int(round(bar * 0.52 * S)))
    body.alpha_composite(icon.resize((isz, isz), Image.LANCZOS), dest=(int(round(bar * 0.45 * S)), (bh - isz) // 2))
    g, lw = bar * 0.16 * S, max(1, int(round(bar / 24 * S)))
    glyph, cy = mix(CHALK, 0.8, WIN_BAR) + (255,), bh / 2
    cx = W - bar * 0.85 * S
    d.line((cx - g, cy - g, cx + g, cy + g), fill=glyph, width=lw)
    d.line((cx - g, cy + g, cx + g, cy - g), fill=glyph, width=lw)
    cx = W - bar * 2.05 * S
    d.rectangle(iround((cx - g, cy - g, cx + g, cy + g)), outline=glyph, width=lw)
    cx = W - bar * 3.25 * S
    d.line((cx - g, cy, cx + g, cy), fill=glyph, width=lw)
    mask = Image.new("L", (W, H), 0)
    ImageDraw.Draw(mask).rounded_rectangle((0, 0, W - 1, H - 1), radius=int(8 * S), fill=255)
    body.putalpha(mask)
    put(img, body, x0 * S, y0 * S)
    ImageDraw.Draw(img).rounded_rectangle(box(rect), radius=int(8 * S), outline=WIN_LINE, width=max(1, S))


def frame_hand(corner, at, k):
    fx = -1 if corner in ("tr", "br") else 1
    fy = -1 if corner in ("bl", "br") else 1
    return [(at[0] + k * x * fx, at[1] + k * y * fy) for x, y in FRAME]


def open_hand(at, k, side="right"):
    m = -1 if side == "left" else 1
    return [(at[0] + k * x * m, at[1] + k * y) for x, y in OPEN]


def draw_hand(img, pts, k, color=MAIZE, strength=1.0, glow=True):
    xs, ys = [p[0] for p in pts], [p[1] for p in pts]
    pad = 26 * k + 14
    ox, oy = min(xs) - pad, min(ys) - pad
    w = int((max(xs) - ox + pad) * S) + 2
    h = int((max(ys) - oy + pad) * S) + 2
    q = [((x - ox) * S, (y - oy) * S) for x, y in pts]

    def a(v):
        return int(round(v * strength))

    layer = Image.new("RGBA", (w, h), color + (0,))
    if glow:
        halo = Image.new("RGBA", (w, h), color + (0,))
        hd, hw = ImageDraw.Draw(halo), max(3, int(round(8.5 * k * S)))
        for i, j in BONES:
            hd.line((q[i], q[j]), fill=color + (a(110),), width=hw)
        for p in q:
            hd.ellipse(circle(p, hw / 2), fill=color + (a(110),))
        layer.alpha_composite(halo.filter(ImageFilter.GaussianBlur(4.5 * k * S)))
    palm = Image.new("RGBA", (w, h), color + (0,))
    ImageDraw.Draw(palm).polygon([q[i] for i in PALM], fill=color + (a(52),))
    layer.alpha_composite(palm)
    bones = Image.new("RGBA", (w, h), color + (0,))
    bd, bw = ImageDraw.Draw(bones), max(2, int(round(3.0 * k * S)))
    for i, j in BONES:
        bd.line((q[i], q[j]), fill=color + (a(255),), width=bw)
    for p in q:
        bd.ellipse(circle(p, bw / 2), fill=color + (a(255),))
    jr, ow = max(1.3 * S, 2.5 * k * S), max(1, int(round(1.1 * k * S)))
    for i, p in enumerate(q):
        r = jr * (1.6 if i in (4, 8) else 1.0)
        bd.ellipse(circle(p, r), fill=CHALK + (a(255),), outline=color + (a(255),), width=ow)
    layer.alpha_composite(bones)
    put(img, layer, ox * S, oy * S)


def lock_pin(img, at, r, closed=True):
    d = ImageDraw.Draw(img)
    x, y = at
    lw = max(1, int(round(r * 0.15 * S)))
    if closed:
        d.ellipse(box(circle(at, r)), fill=JADE, outline=mix(CHALK, 0.92), width=max(1, int(1.4 * S)))
        glyph = CHALK
    else:
        d.ellipse(box(circle(at, r)), fill=mix(CHALK, 0.12), outline=mix(CHALK, 0.7), width=max(1, int(1.4 * S)))
        glyph = mix(CHALK, 0.85)
    bw, bh = r * 0.92, r * 0.7
    bx0, by0 = x - bw / 2, y - bh * 0.18
    d.rounded_rectangle(box((bx0, by0, bx0 + bw, by0 + bh)), radius=max(1, int(r * 0.12 * S)), fill=glyph)
    sw = r * 0.58
    lift = 0.0 if closed else r * 0.3
    d.arc(box((x - sw / 2, by0 - sw / 2 - lift, x + sw / 2, by0 + sw / 2 - lift)), 180, 360, fill=glyph, width=lw)
    if not closed:
        d.line(box((x - sw / 2, by0 - lift, x - sw / 2, by0)), fill=glyph, width=lw)


def frame_pair(img, rect, k, lock_r, locked=True):
    x0, y0, x1, y1 = rect
    draw_hand(img, frame_hand("tl", (x0, y0), k), k)
    draw_hand(img, frame_hand("br", (x1, y1), k), k)
    lock_pin(img, (x0, y0), lock_r, closed=locked)
    lock_pin(img, (x1, y1), lock_r, closed=locked)


def dashed_line(img, a, b, color, w=2.0, dash=12.0, gap=9.0):
    d = ImageDraw.Draw(img)
    length = math.hypot(b[0] - a[0], b[1] - a[1])
    if length <= 0:
        return
    ux, uy = (b[0] - a[0]) / length, (b[1] - a[1]) / length
    t, lw = 0.0, max(1, int(round(w * S)))
    while t < length:
        e = min(length, t + dash)
        d.line(box((a[0] + ux * t, a[1] + uy * t, a[0] + ux * e, a[1] + uy * e)), fill=color, width=lw)
        t += dash + gap


def dashed_rect(img, rect, color, w=2.0, dash=14.0, gap=10.0, radius=10.0):
    x0, y0, x1, y1 = rect
    r = radius
    for a, b in (((x0 + r, y0), (x1 - r, y0)), ((x1, y0 + r), (x1, y1 - r)),
                 ((x1 - r, y1), (x0 + r, y1)), ((x0, y1 - r), (x0, y0 + r))):
        dashed_line(img, a, b, color, w, dash, gap)
    d, lw = ImageDraw.Draw(img), max(1, int(round(w * S)))
    for bb, start in (((x0, y0, x0 + 2 * r, y0 + 2 * r), 180), ((x1 - 2 * r, y0, x1, y0 + 2 * r), 270),
                      ((x1 - 2 * r, y1 - 2 * r, x1, y1), 0), ((x0, y1 - 2 * r, x0 + 2 * r, y1), 90)):
        d.arc(box(bb), start, start + 90, fill=color, width=lw)


def arrow(img, a, b, color, w=3.0, head=13.0):
    d = ImageDraw.Draw(img)
    ang = math.atan2(b[1] - a[1], b[0] - a[0])
    tail = (b[0] - head * 0.7 * math.cos(ang), b[1] - head * 0.7 * math.sin(ang))
    d.line(box((a[0], a[1], tail[0], tail[1])), fill=color, width=max(1, int(round(w * S))))
    left = (b[0] - head * math.cos(ang - 0.48), b[1] - head * math.sin(ang - 0.48))
    right = (b[0] - head * math.cos(ang + 0.48), b[1] - head * math.sin(ang + 0.48))
    d.polygon([(b[0] * S, b[1] * S), (left[0] * S, left[1] * S), (right[0] * S, right[1] * S)], fill=color)


def grow_arrows(img, small, big, color, w=3.0, head=13.0, gap=9.0):
    """Arrows at the two free corners, from the small size to the big one."""
    arrow(img, (small[2] + gap, small[1] - gap), (big[2] - gap * 0.4, big[1] + gap * 0.4), color, w, head)
    arrow(img, (small[0] - gap, small[3] + gap), (big[0] + gap * 0.4, big[3] - gap * 0.4), color, w, head)


# ---------------------------------------------------------------------------
# step icons

def icon_frame(img, x, y, s):
    d = ImageDraw.Draw(img)
    i = s * 0.2
    d.rounded_rectangle(box((x + i, y + i, x + s - i, y + s - i)), radius=int(3 * S),
                        outline=mix(CHALK, 0.3), width=max(1, int(1.2 * S)))
    L, lw = s * 0.32, max(1, int(round(s * 0.07 * S)))
    ax, ay = x + i * 0.5, y + i * 0.5
    d.line(box((ax, ay, ax + L, ay)), fill=MAIZE, width=lw)
    d.line(box((ax, ay, ax, ay + L)), fill=MAIZE, width=lw)
    bx, by = x + s - i * 0.5, y + s - i * 0.5
    d.line(box((bx - L, by, bx, by)), fill=MAIZE, width=lw)
    d.line(box((bx, by - L, bx, by)), fill=MAIZE, width=lw)


def icon_resize(img, x, y, s):
    d = ImageDraw.Draw(img)
    dashed_rect(img, (x + s * 0.1, y + s * 0.1, x + s * 0.9, y + s * 0.9), CYAN, 1.3, s * 0.1, s * 0.07, s * 0.05)
    d.rounded_rectangle(box((x + s * 0.22, y + s * 0.42, x + s * 0.58, y + s * 0.78)), radius=int(2 * S),
                        outline=mix(CHALK, 0.6), width=max(1, int(1.4 * S)))
    arrow(img, (x + s * 0.6, y + s * 0.4), (x + s * 0.83, y + s * 0.17), CYAN, s * 0.05, s * 0.2)


def icon_release(img, x, y, s):
    k = s / 215
    draw_hand(img, open_hand((x + s * 0.58, y + s * 0.92), k), k, glow=False)


def corner_glyph(img, x, y, s, corner, active=True):
    d = ImageDraw.Draw(img)
    i = s * 0.16
    d.rounded_rectangle(box((x + i, y + i, x + s - i, y + s - i)), radius=int(3 * S),
                        outline=mix(CHALK, 0.28), width=max(1, int(1.2 * S)))
    col = MAIZE if active else mix(MAIZE, 0.55)
    L, lw = s * 0.34, max(1, int(round(s * 0.075 * S)))
    cx = x + i * 0.6 if corner[1] == "l" else x + s - i * 0.6
    cy = y + i * 0.6 if corner[0] == "t" else y + s - i * 0.6
    sx = 1 if corner[1] == "l" else -1
    sy = 1 if corner[0] == "t" else -1
    d.line(box((cx, cy, cx + sx * L, cy)), fill=col, width=lw)
    d.line(box((cx, cy, cx, cy + sy * L)), fill=col, width=lw)


# ---------------------------------------------------------------------------
# text blocks

def header(img, kicker, x, y, icon, size, icon_px):
    put(img, icon.resize((icon_px * S, icon_px * S), Image.LANCZOS), x * S, (y - icon_px * 0.78) * S)
    text(img, (x + icon_px + 14, y), kicker, MONO, size, MAIZE)


def fit_size(lines, spec, size, max_w):
    widest = max(sum(text_width(s, spec, size) for s, _ in segs) for segs in lines)
    return size if widest <= max_w else size * max_w / widest


def headline(img, lines, x, baselines, size):
    for segs, by in zip(lines, baselines):
        cx = x
        for s, col in segs:
            text(img, (cx, by), s, DISPLAY, size, col)
            cx += text_width(s, DISPLAY, size)


def step_rows(img, rows, x, top, gap, tsize, csize, icon_px):
    icons = (icon_frame, icon_resize, icon_release)
    for i, (title, cap) in enumerate(rows):
        y = top + i * gap
        icons[i](img, x, y, icon_px)
        tx, mid = x + icon_px + 22, y + icon_px / 2
        if cap:
            text(img, (tx, mid - 4), title, BODY_BOLD, tsize, CHALK)
            text(img, (tx, mid + csize * 1.15), cap, BODY, csize, mix(CHALK, 0.6))
        else:
            text(img, (tx, mid + tsize * 0.36), title, BODY_BOLD, tsize, CHALK)


def card(img, rect):
    ImageDraw.Draw(img).rounded_rectangle(box(rect), radius=int(8 * S), fill=CARD, outline=CARD_LINE,
                                          width=max(1, S))


# ---------------------------------------------------------------------------
# compositions

def hero(c, photo, icon):
    W, H = 1920, 1080
    img = canvas(W, H)
    photo_panel(img, photo, (0, 0, 1080, 1080), 1080 / photo.height, 330, 0)
    x, colw = 1150, 680
    header(img, c["kicker"], x, 196, icon, 17, 34)
    size = fit_size(c["head"], DISPLAY, 104, colw)
    b2 = 322 + size * 1.08
    headline(img, c["head"], x, (322, b2), size)
    y = b2 + 74
    for line in wrap(c["sub"], BODY, 28, colw):
        text(img, (x, y), line, BODY, 28, mix(CHALK, 0.76))
        y += 40
    y += 34
    text(img, (x, y), c["label"], MONO, 15, MAIZE)
    step_rows(img, c["steps"], x, y + 30, 96, 27, 19, 48)
    text(img, (x, 1002), c["facts"], BODY, 19, mix(CHALK, 0.62))
    text(img, (x, 1034), c["credit"], BODY, 15, mix(CHALK, 0.44))
    return finish(img, W, H)


def square(c, photo, icon):
    W = H = 1080
    img = canvas(W, H)
    photo_panel(img, photo, (0, 0, 1080, 600), 1080 / photo.width, 0, 30)
    x, colw = 72, 936
    header(img, c["kicker"], x, 668, icon, 16, 30)
    line = c["head"][0] + [(" " + c["head"][1][0][0], c["head"][1][0][1])]
    size = fit_size([line], DISPLAY, 82, colw)
    headline(img, [line], x, (756,), size)
    step_rows(img, [(t, None) for t, _ in c["steps"]], x, 800, 58, 25, 0, 38)
    text(img, (x, 1010), c["facts"], BODY, 19, mix(CHALK, 0.62))
    text(img, (x, 1040), c["credit"], BODY, 15, mix(CHALK, 0.44))
    return finish(img, W, H)


def story(c, photo, icon):
    W, H = 1080, 1920
    img = canvas(W, H)
    photo_panel(img, photo, (0, 0, 1080, 1000), 1000 / photo.height, 250, 0)
    x, colw = 80, 920
    header(img, c["kicker"], x, 1078, icon, 18, 34)
    size = fit_size(c["head"], DISPLAY, 116, colw)
    b2 = 1200 + size * 1.07
    headline(img, c["head"], x, (1200, b2), size)
    y = b2 + 70
    for line in wrap(c["sub"], BODY, 31, colw):
        text(img, (x, y), line, BODY, 31, mix(CHALK, 0.76))
        y += 43
    y += 22
    text(img, (x, y), c["label"], MONO, 17, MAIZE)
    step_rows(img, c["steps"], x, y + 30, 92, 30, 21, 52)
    text(img, (x, 1850), c["facts"], BODY, 21, mix(CHALK, 0.62))
    text(img, (x, 1884), c["credit"], BODY, 16.5, mix(CHALK, 0.44))
    return finish(img, W, H)


def how_scene(img, i, cx, cy, icon):
    k = 0.85
    if i == 0:  # show both hands
        draw_window(img, window_rect(cx, cy - 70, 170), icon)
        draw_hand(img, open_hand((cx - 100, cy + 200), 0.8, "left"), 0.8)
        draw_hand(img, open_hand((cx + 100, cy + 200), 0.8, "right"), 0.8)
    elif i == 1:  # frame two opposite corners
        win = window_rect(cx, cy, 170)
        draw_window(img, win, icon)
        frame_pair(img, win, k, 9)
    elif i == 2:  # move them together
        ghost = window_rect(cx - 34, cy - 22, 170)
        win = window_rect(cx + 14, cy + 20, 170)
        dashed_rect(img, ghost, mix(CHALK, 0.42), 1.6, 8, 6, 6)
        draw_window(img, win, icon)
        arrow(img, (ghost[2] + 6, ghost[1] - 6), (win[2] + 6, win[1] - 6), CYAN, 2.4, 10)
        frame_pair(img, win, k, 9)
    elif i == 3:  # pull apart or closer
        big, small = window_rect(cx, cy, 200), window_rect(cx, cy, 140)
        draw_window(img, big, icon)
        dashed_rect(img, small, mix(CHALK, 0.62, WIN_BODY), 1.6, 8, 6, 6)
        grow_arrows(img, small, big, CYAN, 2.2, 9, 3)
        frame_pair(img, big, k, 9)
    else:  # open a hand
        big = window_rect(cx, cy, 200)
        draw_window(img, big, icon)
        draw_hand(img, frame_hand("tl", (big[0], big[1]), k), k)
        draw_hand(img, open_hand((cx + 104, cy + 226), 0.75), 0.75)
        lock_pin(img, (big[0], big[1]), 9, closed=False)
        lock_pin(img, (big[2], big[3]), 9, closed=False)


def how_it_works(c, icon):
    W, H = 1920, 1080
    img = canvas(W, H)
    header(img, c["how_kicker"], 96, 112, icon, 17, 34)
    text(img, (96, 196), c["how_head"], DISPLAY, 60, CHALK)
    gap, y0, y1 = 20.0, 250.0, 966.0
    cw = (W - 192 - 4 * gap) / 5
    for i, (title, cap) in enumerate(c["how"]):
        x0 = 96 + i * (cw + gap)
        card(img, (x0, y0, x0 + cw, y1))
        text(img, (x0 + 26, y0 + 50), f"0{i + 1}", MONO, 19, MAIZE)
        ty = y0 + 96
        for line in wrap(title, BODY_BOLD, 27, cw - 52):
            text(img, (x0 + 26, ty), line, BODY_BOLD, 27, CHALK)
            ty += 35
        ty += 4
        for line in wrap(cap, BODY, 20, cw - 52):
            text(img, (x0 + 26, ty), line, BODY, 20, mix(CHALK, 0.62, CARD))
            ty += 28
        how_scene(img, i, x0 + cw / 2, y0 + 455, icon)
    text(img, (96, 1022), c["how_note"], BODY, 20, mix(CHALK, 0.62))
    return finish(img, W, H)


def four_signs(c, icon):
    W, H = 1920, 1080
    img = canvas(W, H)
    x, colw = 96, 640
    header(img, c["signs_kicker"], x, 112, icon, 17, 34)
    size = fit_size(c["signs_head"], DISPLAY, 92, colw)
    b2 = 236 + size * 1.07
    headline(img, c["signs_head"], x, (236, b2), size)
    y = b2 + 66
    for line in wrap(c["signs_sub"], BODY, 24, colw):
        text(img, (x, y), line, BODY, 24, mix(CHALK, 0.76))
        y += 35
    y += 26
    for (name, where), corner in zip(c["signs"], ("tl", "bl", "tr", "br")):
        corner_glyph(img, x, y, 40, corner, active=corner in ("tl", "br"))
        text(img, (x + 62, y + 17), name, BODY_BOLD, 24, CHALK)
        text(img, (x + 62, y + 45), where, BODY, 19, mix(CHALK, 0.6))
        y += 70
    y += 14
    lock_pin(img, (x + 13, y + 12), 13)
    ty = y + 19
    for line in wrap(c["signs_pairs"], BODY_BOLD, 20, colw - 44):
        text(img, (x + 40, ty), line, BODY_BOLD, 20, mix(CHALK, 0.86))
        ty += 29
    text(img, (x, 1034), c["facts"], BODY, 19, mix(CHALK, 0.62))

    win = window_rect(1352, 552, 560)
    x0, y0, x1, y1 = win
    draw_window(img, win, icon)
    dashed_line(img, (x0, y1), (x1, y0), mix(CHALK, 0.38, WIN_BODY), 1.6, 10, 9)
    dashed_line(img, (x0, y0), (x1, y1), MAIZE, 2.2, 12, 9)
    k = 1.5
    draw_hand(img, frame_hand("bl", (x0, y1), k), k, strength=0.42)
    draw_hand(img, frame_hand("tr", (x1, y0), k), k, strength=0.42)
    draw_hand(img, frame_hand("tl", (x0, y0), k), k)
    draw_hand(img, frame_hand("br", (x1, y1), k), k)
    lock_pin(img, (x0, y1), 13, closed=False)
    lock_pin(img, (x1, y0), 13, closed=False)
    lock_pin(img, (x0, y0), 13)
    lock_pin(img, (x1, y1), 13)
    tags = c["tags"]
    text(img, (x0 - 150, y0 - 130), tags["tl"], MONO, 16, MAIZE)
    text(img, (x1 + 150, y0 - 130), tags["tr"], MONO, 16, mix(CHALK, 0.5), "rs")
    text(img, (x0 - 150, y1 + 146), tags["bl"], MONO, 16, mix(CHALK, 0.5))
    text(img, (x1 + 150, y1 + 146), tags["br"], MONO, 16, MAIZE, "rs")
    return finish(img, W, H)


def contact_sheet(langs):
    th, gap = 260, 24
    rows = []
    for lang in langs:
        thumbs = []
        for name in NAMES.values():
            p = HERE / lang / name
            if p.exists():
                im = Image.open(p)
                thumbs.append(im.resize((round(im.width * th / im.height), th), Image.LANCZOS))
        if thumbs:
            rows.append((lang, thumbs))
    if not rows:
        return
    width = max(sum(t.width for t in thumbs) + gap * (len(thumbs) + 1) for _, thumbs in rows) + 60
    sheet = Image.new("RGB", (width, len(rows) * (th + gap) + gap), OBSIDIAN)
    d = ImageDraw.Draw(sheet)
    label = ImageFont.truetype(str(FONT_DIR / "CascadiaMono.ttf"), 22)
    for r, (lang, thumbs) in enumerate(rows):
        y = gap + r * (th + gap)
        d.text((16, y + 8), lang.upper(), font=label, fill=MAIZE)
        x = 60 + gap
        for t in thumbs:
            sheet.paste(t, (x, y))
            x += t.width + gap
    out = HERE / "contact-sheet.png"
    sheet.save(out, optimize=True)
    print(f"wrote {out.name}", flush=True)


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--lang", choices=("en", "es", "all"), default="all")
    ap.add_argument("--only", default="hero,square,story,how,signs")
    args = ap.parse_args()
    langs = ["en", "es"] if args.lang == "all" else [args.lang]
    only = {s.strip() for s in args.only.split(",") if s.strip()}
    open_photo = Image.open(PORTRAITS / "handgi-sign-open.png").convert("RGB")
    peace_photo = Image.open(PORTRAITS / "handgi-sign-peace.png").convert("RGB")
    icon = Image.open(PORTRAITS / "xt.png").convert("RGBA")
    try:
        print("display font axes:", font(DISPLAY, 40).get_variation_axes(), flush=True)
    except (OSError, AttributeError) as exc:
        print("display font has no axes:", exc, flush=True)
    jobs = {
        "hero": lambda c: hero(c, open_photo, icon),
        "square": lambda c: square(c, peace_photo, icon),
        "story": lambda c: story(c, open_photo, icon),
        "how": lambda c: how_it_works(c, icon),
        "signs": lambda c: four_signs(c, icon),
    }
    t0 = time.time()
    for lang in langs:
        folder = HERE / lang
        folder.mkdir(parents=True, exist_ok=True)
        print(f"[{lang}]", flush=True)
        for key, make in jobs.items():
            if key in only:
                out = folder / NAMES[key]
                make(COPY[lang]).save(out, optimize=True)
                print(f"  wrote {out.name}  {out.stat().st_size:,} bytes", flush=True)
    contact_sheet(["en", "es"])
    print(f"done in {time.time() - t0:.1f} s", flush=True)


if __name__ == "__main__":
    main()
