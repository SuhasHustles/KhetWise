"""Run from backend/:  python -m unittest discover -s tests -v

All sample text below is SYNTHETIC test data written to exercise different layouts.
It is not a real farmer's report and is never shown in the app.
"""
import io
import sys
import unittest
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent.parent))
import soil_extract as se  # noqa: E402


class ParserTests(unittest.TestCase):
    def test_table_with_serial_numbers_and_units(self):
        text = """Soil Test Results
1 pH (1:2.5) 6.8 Neutral
2 Electrical Conductivity 0.35 dS/m Normal
3 Organic Carbon (OC) 0.42 % Medium
4 Available Nitrogen (N) 215.5 kg/ha Low
5 Available Phosphorus (P2O5) 18.2 kg/ha Medium
6 Available Potassium (K2O) 260 kg/ha High
"""
        f = se.parse_soil_text(text)
        self.assertEqual(f["ph"]["value"], 6.8)
        self.assertEqual(f["N"]["value"], 215.5)
        self.assertEqual(f["N"]["unit"], "kg/ha")
        self.assertEqual(f["N"]["rating"], "low")
        self.assertEqual(f["P"]["value"], 18.2)   # the 2 and 5 in P2O5 must not be read
        self.assertEqual(f["K"]["value"], 260)    # the 2 in K2O must not be read
        self.assertTrue(all(f[k]["confidence"] == "high" for k in f))

    def test_different_wording_and_comma_decimal(self):
        f = se.parse_soil_text("Soil reaction  7,4\nNitrogen 120 ppm\nPhosphorus 30 ppm\nPotassium 90 ppm")
        self.assertEqual(f["ph"]["value"], 7.4)
        self.assertEqual(f["N"]["unit"], "ppm")

    def test_value_on_next_line_is_low_confidence(self):
        f = se.parse_soil_text("Available Nitrogen\n240\nPotassium 100 kg/ha")
        self.assertEqual(f["N"]["value"], 240)
        self.assertEqual(f["N"]["confidence"], "low")

    def test_missing_values_stay_none(self):
        f = se.parse_soil_text("pH 6.1\nNothing else here")
        self.assertIsNone(f["N"])
        self.assertIsNone(f["P"])
        self.assertEqual(f["ph"]["value"], 6.1)

    def test_implausible_ph_is_flagged(self):
        f = se.parse_soil_text("pH 68")
        self.assertFalse(f["ph"]["plausible"])
        self.assertEqual(f["ph"]["confidence"], "low")

    def test_other_nutrients_are_not_mistaken(self):
        f = se.parse_soil_text("Sulphur (S) 12 ppm\nZinc (Zn) 0.6 ppm\nOrganic Carbon 0.5 %")
        self.assertTrue(all(v is None for v in f.values()))

    def test_empty_text(self):
        self.assertTrue(all(v is None for v in se.parse_soil_text("").values()))


class UploadValidationTests(unittest.TestCase):
    def test_rejects_empty_unknown_and_oversized(self):
        with self.assertRaises(se.ExtractError):
            se.extract_from_bytes(b"")
        with self.assertRaises(se.ExtractError) as c:
            se.extract_from_bytes(b"MZ\x90\x00 not an image")
        self.assertEqual(c.exception.status, 415)
        with self.assertRaises(se.ExtractError) as c:
            se.extract_from_bytes(b"%PDF-" + b"0" * (se.MAX_BYTES + 1))
        self.assertEqual(c.exception.status, 413)

    def test_filename_is_never_trusted_only_content(self):
        # A text file renamed .pdf has no %PDF header and is refused.
        with self.assertRaises(se.ExtractError):
            se.extract_from_bytes(b"hello world")

    def test_corrupt_pdf_gives_clear_error(self):
        with self.assertRaises(se.ExtractError) as c:
            se.extract_from_bytes(b"%PDF-1.4 garbage")
        self.assertIn(c.exception.status, (422, 503))


@unittest.skipUnless(se.ocr_status()["available"], "Tesseract not installed")
class OcrPipelineTests(unittest.TestCase):
    CARD = ["SOIL TEST RESULT (synthetic test image)",
            "pH 6.8 Neutral",
            "Available Nitrogen (N) 215 kg/ha Low",
            "Available Phosphorus (P) 18 kg/ha Medium",
            "Available Potassium (K) 260 kg/ha High"]

    def _card_image(self):
        from PIL import Image, ImageDraw, ImageFont
        img = Image.new("RGB", (1400, 520), "white")
        draw = ImageDraw.Draw(img)
        font = ImageFont.load_default(size=44)
        for i, line in enumerate(self.CARD):
            draw.text((40, 30 + i * 90), line, fill="black", font=font)
        return img

    def test_png_image(self):
        buf = io.BytesIO()
        self._card_image().save(buf, "PNG")
        r = se.extract_from_bytes(buf.getvalue())
        self.assertEqual(r["method"], "ocr")
        self.assertEqual(r["fields"]["ph"]["value"], 6.8)
        self.assertEqual(r["fields"]["N"]["value"], 215)
        self.assertEqual(r["fields"]["P"]["value"], 18)
        self.assertEqual(r["fields"]["K"]["value"], 260)

    def test_scanned_pdf_falls_back_to_ocr(self):
        buf = io.BytesIO()
        self._card_image().save(buf, "PDF")  # image-only PDF: no text layer
        r = se.extract_from_bytes(buf.getvalue())
        self.assertIn("ocr", r["method"])
        self.assertEqual(r["fields"]["K"]["value"], 260)

    def test_blank_image_reports_nothing_found(self):
        from PIL import Image
        buf = io.BytesIO()
        Image.new("RGB", (800, 600), "white").save(buf, "PNG")
        r = se.extract_from_bytes(buf.getvalue())
        self.assertTrue(all(v is None for v in r["fields"].values()))
        self.assertTrue(r["warnings"])


if __name__ == "__main__":
    unittest.main()
