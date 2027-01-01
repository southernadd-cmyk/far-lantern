"""Quality/release-scope regression checks (no production assets modified)."""
import importlib.util
import io
from pathlib import Path
import tempfile
import unittest

from PIL import Image, ImageDraw

spec = importlib.util.spec_from_file_location("art", Path(__file__).resolve().parents[1] / "tools/optimize-playable-art.py")
art = importlib.util.module_from_spec(spec)
spec.loader.exec_module(art)


def sample():
    img = Image.new("RGBA", (960, 640), (60, 35, 20, 255))
    draw = ImageDraw.Draw(img)
    for x in range(0, 960, 32):
        draw.rectangle((x, 30, x + 20, 500), fill=(160, 100, 70, 200))
    buffer = io.BytesIO()
    img.save(buffer, format="WEBP", lossless=True, exact=True)
    return buffer.getvalue()


class ArtTests(unittest.TestCase):
    def test_scope_and_source_unchanged(self):
        with tempfile.TemporaryDirectory() as tmp:
            source, stage = Path(tmp) / "src", Path(tmp) / "site"
            for root in (source, stage):
                for folder, name in (("clay", "station-test.webp"), ("rooms", "test.webp")):
                    f = root / "assets" / folder / name
                    f.parent.mkdir(parents=True)
                    f.write_bytes(sample())
                (root / "assets/clay/person.webp").write_bytes(b"unchanged")
            before, after = art.optimise(source, stage, jobs=1)
            self.assertLessEqual(after, before)
            for relative in ("clay/station-test.webp", "rooms/test.webp"):
                s = source / "assets" / relative
                t = stage / "assets" / relative
                self.assertEqual(s.read_bytes(), sample())
                with Image.open(t) as im:
                    self.assertEqual(im.mode, "RGBA")
                    self.assertEqual(im.width / im.height, 1.5)
            self.assertEqual((stage / "assets/clay/person.webp").read_bytes(), b"unchanged")

    def test_known_release_images_shrink_and_keep_mode(self):
        root = Path(__file__).resolve().parents[1] / "assets"
        for relative, choices in (("clay/station-about-1.webp", [(720, 72), (768, 78)]),
                                   ("rooms/cabin.webp", [(960, 72), (1024, 78)])):
            original = (root / relative).read_bytes()
            result = art.choose(original, choices)
            self.assertLess(len(result), len(original) * .95)
            with Image.open(io.BytesIO(original)) as a, Image.open(io.BytesIO(result)) as b:
                self.assertEqual(a.mode, b.mode)
                self.assertAlmostEqual(a.width / a.height, b.width / b.height, places=2)

    def test_reject_source_as_stage(self):
        with tempfile.TemporaryDirectory() as tmp:
            with self.assertRaises(ValueError):
                art.optimise(tmp, tmp)

    def test_small_and_animated_retained(self):
        buffer = io.BytesIO()
        Image.new("RGB", (4, 4)).save(buffer, format="WEBP")
        original = buffer.getvalue()
        self.assertEqual(art.choose(original, [(720, 72)]), original)
        buffer = io.BytesIO()
        Image.new("RGB", (24, 24)).save(buffer, format="WEBP", save_all=True,
            append_images=[Image.new("RGB", (24, 24), (255, 0, 0))], duration=100)
        original = buffer.getvalue()
        self.assertEqual(art.choose(original, [(720, 72)]), original)


if __name__ == "__main__":
    unittest.main()
