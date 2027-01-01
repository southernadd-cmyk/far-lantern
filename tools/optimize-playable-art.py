"""Compress only the staged Pages copy of station/room art; keep masters intact.

The offline manifest must be generated from this same staged directory AFTER
this step, so online files and offline downloads have identical bytes.
"""
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
import argparse
import io
import math

import numpy as np
from PIL import Image

MIN_SSIM = .985
MIN_PSNR = 35.5
MIN_SAVING = .05
RENDER_CAP = 700


def composite(image, background=32):
    pixels = np.asarray(image).astype(np.float32)
    if image.mode == "RGB":
        return pixels
    alpha = pixels[:, :, 3:4] / 255
    return pixels[:, :, :3] * alpha + background * (1 - alpha)


def similarity(a, b):
    """Mean non-overlapping 8px luminance window structural similarity."""
    def windows(x):
        y = x[:, :, 0] * .2126 + x[:, :, 1] * .7152 + x[:, :, 2] * .0722
        h, w = y.shape[0] // 8 * 8, y.shape[1] // 8 * 8
        return y[:h, :w].reshape(h // 8, 8, w // 8, 8).transpose(0, 2, 1, 3).reshape(-1, 64)
    a, b = windows(a), windows(b)
    ma, mb = a.mean(1), b.mean(1)
    da, db = a - ma[:, None], b - mb[:, None]
    va, vb, cov = (da * da).mean(1), (db * db).mean(1), (da * db).mean(1)
    return float((((2 * ma * mb + 6.5025) * (2 * cov + 58.5225)) /
                  ((ma * ma + mb * mb + 6.5025) * (va + vb + 58.5225))).mean())


def choose(original, choices):
    with Image.open(io.BytesIO(original)) as im:
        # Never discard animation, unexpected colour metadata, or tiny artwork.
        if (im.format != "WEBP" or im.mode not in ("RGB", "RGBA")
                or getattr(im, "n_frames", 1) != 1 or min(im.size) < 8
                or any(im.info.get(k) for k in ("icc_profile", "exif", "xmp"))):
            return original
        target = im.copy()
        target.thumbnail((RENDER_CAP, RENDER_CAP), Image.Resampling.LANCZOS)
        a = composite(target)
        for cap, quality in choices:
            resized = im.copy()
            resized.thumbnail((cap, cap), Image.Resampling.LANCZOS)
            if min(resized.size) < 8:
                continue
            buffer = io.BytesIO()
            resized.save(buffer, format="WEBP", quality=quality, method=5, exact=True)
            data = buffer.getvalue()
            if len(data) >= len(original) * (1 - MIN_SAVING):
                continue
            with Image.open(io.BytesIO(data)) as decoded:
                if decoded.size != resized.size or decoded.mode != resized.mode:
                    continue
                # Lossy colour is acceptable only with lossless alpha at target size.
                if im.mode == "RGBA" and decoded.getchannel("A").tobytes() != resized.getchannel("A").tobytes():
                    continue
                d = composite(decoded.resize(target.size, Image.Resampling.LANCZOS))
            error = float(np.mean((a - d) ** 2))
            psnr = 99 if error == 0 else 10 * math.log10(255 ** 2 / error)
            if similarity(a, d) >= MIN_SSIM and psnr >= MIN_PSNR:
                return data
    return original


def optimise(source, stage, jobs=4):
    source, stage = Path(source).resolve(), Path(stage).resolve()
    if source == stage or source.is_relative_to(stage):
        raise ValueError("Stage must be separate from source")
    source_assets, stage_assets = source / "assets", stage / "assets"
    groups = [
        ("clay", "station-*.webp", ((720, 72), (768, 78))),
        ("rooms", "*.webp", ((960, 72), (1024, 78))),
    ]
    total_before = total_after = 0
    for folder, pattern, choices in groups:
        files = sorted((source_assets / folder).glob(pattern))
        staged = sorted((stage_assets / folder).glob(pattern))
        if not files or [f.name for f in files] != [f.name for f in staged]:
            raise ValueError(f"Missing or mismatched {folder} release artwork")

        def convert(path):
            destination = stage_assets / path.relative_to(source_assets)
            if destination.is_symlink() or not destination.resolve().is_relative_to(stage_assets):
                raise ValueError(f"Unexpected staged link: {destination}")
            original = path.read_bytes()
            if destination.read_bytes() != original:
                raise ValueError(f"Stage must contain original bytes: {destination}")
            result = choose(original, choices)
            if result != original:
                destination.write_bytes(result)
            return len(original), len(result)

        with ThreadPoolExecutor(max_workers=jobs) as pool:
            results = list(pool.map(convert, files))
        before, after = map(sum, zip(*results))
        total_before += before
        total_after += after
        print(f"{folder}: {len(files)} images, {sum(a != b for a, b in results)} changed, {before:,} → {after:,} bytes", flush=True)
    print(f"Playable art saved {total_before - total_after:,} bytes", flush=True)
    return total_before, total_after


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--source", type=Path, default=Path(__file__).resolve().parents[1])
    parser.add_argument("--stage", type=Path, required=True)
    parser.add_argument("--jobs", type=int, default=4)
    args = parser.parse_args()
    optimise(args.source, args.stage, args.jobs)
