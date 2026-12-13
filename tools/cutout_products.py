#!/usr/bin/env python3
"""Crop + remove background from selected WhatsApp product photos."""

from __future__ import annotations

from pathlib import Path

import numpy as np
import onnxruntime as ort
from PIL import Image, ImageFilter

ASSETS = Path(
    "/Users/MAC/.cursor/projects/Users-MAC-Desktop-next-nadon-importation/assets"
)
OUT = Path("/Users/MAC/Desktop/next/nadon-importation/public/media/approval/cutouts")
MODEL = Path("/Users/MAC/Desktop/next/nadon-importation/tools/models/u2net.onnx")

# (filename, crop box left/top/right/bottom, output stem)
JOBS = [
    (
        "WhatsApp_Image_2026-12-13_at_17.23.29-cc1e9eb0-dd2f-4871-8c9e-86e252a3e2a2.jpg",
        (8, 175, 760, 990),
        "generator-13ls-side",
    ),
    (
        "WhatsApp_Image_2026-12-13_at_17.27.58-5d2d0d9e-18ea-493d-874d-7a8d78718183.jpg",
        (30, 130, 740, 990),
        "generator-13ls-front",
    ),
    (
        "WhatsApp_Image_2026-12-13_at_17.23.30-c9bcf11b-9b09-40f4-93c1-18bc665897d3.jpg",
        (10, 165, 755, 745),
        "hiace-rear",
    ),
    (
        "WhatsApp_Image_2026-12-13_at_17.23.30__1_-e3c91dcc-cb01-4ca7-91fe-a35539e54639.jpg",
        (0, 150, 700, 845),
        "hiace-front",
    ),
    (
        "WhatsApp_Image_2026-12-13_at_17.28.34-8e27c82a-e0a2-4c9d-8745-c62055e17006.jpg",
        (20, 155, 510, 955),
        "golf-bags-pair",
    ),
    (
        "WhatsApp_Image_2026-12-13_at_17.28.33__4_-b89f3a2e-7bec-46ae-b522-cf6872050722.jpg",
        (35, 30, 630, 1005),
        "golf-bag-mizuno",
    ),
    (
        "WhatsApp_Image_2026-12-13_at_17.28.33__2_-d4a2bd2f-c596-407a-a320-d23dfd9141bb.jpg",
        (40, 40, 700, 990),
        "golf-clubs-r9",
    ),
    (
        "WhatsApp_Image_2026-12-13_at_17.27.59-3e61c39f-b44a-4452-bedd-87b8a3042c86.jpg",
        (0, 75, 768, 920),
        "sewing-cases-lot",
    ),
]


def load_session() -> ort.InferenceSession:
    return ort.InferenceSession(str(MODEL), providers=["CPUExecutionProvider"])


def u2net_mask(rgb: Image.Image, session: ort.InferenceSession) -> Image.Image:
    w, h = rgb.size
    im = rgb.resize((320, 320), Image.BILINEAR)
    arr = np.asarray(im).astype(np.float32) / 255.0
    mean = np.array([0.485, 0.456, 0.406], dtype=np.float32)
    std = np.array([0.229, 0.224, 0.225], dtype=np.float32)
    arr = (arr - mean) / std
    arr = np.transpose(arr, (2, 0, 1))[None, ...]
    inp = session.get_inputs()[0].name
    pred = session.run(None, {inp: arr})[0]
    mask = pred[0][0]
    mask = (mask - mask.min()) / (mask.max() - mask.min() + 1e-8)
    mask_im = Image.fromarray((mask * 255).astype(np.uint8), mode="L")
    mask_im = mask_im.resize((w, h), Image.BILINEAR)
    mask_im = mask_im.filter(ImageFilter.GaussianBlur(radius=0.8))
    return mask_im


def trim_alpha(im: Image.Image, pad: int = 28) -> Image.Image:
    alpha = im.split()[-1]
    bbox = alpha.point(lambda p: 255 if p > 18 else 0).getbbox()
    if not bbox:
        return im
    cropped = im.crop(bbox)
    canvas = Image.new("RGBA", (cropped.width + pad * 2, cropped.height + pad * 2), (0, 0, 0, 0))
    canvas.paste(cropped, (pad, pad), cropped)
    return canvas


def on_white(im: Image.Image, size: int = 1200) -> Image.Image:
    bg = Image.new("RGB", (size, size), (255, 255, 255))
    scale = min((size * 0.9) / im.width, (size * 0.9) / im.height)
    nw, nh = max(1, int(im.width * scale)), max(1, int(im.height * scale))
    resized = im.resize((nw, nh), Image.LANCZOS)
    x = (size - nw) // 2
    y = (size - nh) // 2
    bg.paste(resized, (x, y), resized)
    return bg


def main() -> None:
    OUT.mkdir(parents=True, exist_ok=True)
    session = load_session()
    for name, box, stem in JOBS:
        src = ASSETS / name
        print(f"processing {stem} ...")
        img = Image.open(src).convert("RGB").crop(box)
        mask = u2net_mask(img, session)
        rgba = img.convert("RGBA")
        rgba.putalpha(mask)
        cut = trim_alpha(rgba)
        cut.save(OUT / f"{stem}.png")
        on_white(cut).save(OUT / f"{stem}-white.jpg", quality=92)
        print(f"  saved {stem}.png and {stem}-white.jpg")


if __name__ == "__main__":
    main()
