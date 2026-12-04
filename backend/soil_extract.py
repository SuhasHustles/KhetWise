"""Extract candidate N, P, K and pH readings from a Soil Health Card (PDF or photo).

Design rules
------------
* Nothing is written to disk by this module; uploads are processed in memory.
* The result is a list of CANDIDATES. The frontend shows them to the farmer, who
  must confirm or correct each one before anything reaches the prediction model.
* Layouts differ between states and labs, so the parser is label-driven (it looks
  for words such as "Nitrogen" or "pH") and never relies on fixed positions.
* The units found on the card (usually kg/ha) are returned as-is. No conversion is
  done here because the training dataset does not state its own NPK units.
"""
from __future__ import annotations

import io
import re

MAX_BYTES = 8 * 1024 * 1024
MAX_PDF_PAGES = 5
MAX_PIXELS = 40_000_000
OCR_TIMEOUT_S = 40


class ExtractError(Exception):
    def __init__(self, message: str, status: int = 400, code: str = "bad_file"):
        super().__init__(message)
        self.status = status
        self.code = code


# --------------------------------------------------------------------------- parsing

LABELS = {
    "N": re.compile(r"\bnitrogen\b|\bavail\w*\.?\s+N\b|\(\s*N\s*\)|\bKMnO4\b", re.I),
    "P": re.compile(r"\bphosph\w*|\bavail\w*\.?\s+P\b|\(\s*P\s*\)|\bP2O5\b|\bolsen\b", re.I),
    "K": re.compile(r"\bpotass\w*|\bavail\w*\.?\s+K\b|\(\s*K\s*\)|\bK2O\b", re.I),
    "ph": re.compile(r"\bp\.?\s?H\b|\bsoil\s+reaction\b", re.I),
}
# Lines that describe other tests and must not be mistaken for N/P/K/pH.
NOISE = re.compile(r"organic\s+carbon|electrical|conductiv|\bEC\b|sulph|sulfur|zinc|boron|iron|copper|manganese", re.I)
UNIT = re.compile(r"kg\s*/\s*ha|kg\s*per\s*ha|kg/hect\w*|ppm|mg\s*/\s*kg|meq|ds\s*/\s*m|%", re.I)
RATING = re.compile(
    r"\b(very\s+low|very\s+high|low|medium|moderate|sufficient|adequate|high|deficient|acidic|neutral|alkaline|saline)\b", re.I)
NUMBER = re.compile(r"(?<![\w.])(\d{1,4}(?:[.,]\d{1,3})?)(?![\w])")
RATIO = re.compile(r"\b\d+\s*:\s*\d+(?:\.\d+)?\b")
PAREN = re.compile(r"\([^)]*[A-Za-z:][^)]*\)")
FORMULA = re.compile(r"\b(?:P2O5|K2O|KMnO4|NH4OAc|NaHCO3|N-NO3)\b", re.I)

PLAUSIBLE = {"N": (0, 2000), "P": (0, 2000), "K": (0, 5000), "ph": (3.0, 10.5)}


def _to_float(token: str) -> float | None:
    try:
        return float(token.replace(",", "."))
    except ValueError:
        return None


def _first_number(text: str) -> float | None:
    cleaned = FORMULA.sub(" ", RATIO.sub(" ", PAREN.sub(" ", text)))
    for m in NUMBER.finditer(cleaned):
        value = _to_float(m.group(1))
        if value is not None:
            return value
    return None


def _candidate(key: str, value: float, unit_src: str, line: str, layout: str) -> dict:
    lo, hi = PLAUSIBLE[key]
    plausible = lo <= value <= hi
    unit = UNIT.search(unit_src)
    rating = RATING.search(unit_src)
    return {
        "value": value,
        "unit": re.sub(r"\s+", "", unit.group(0)).lower() if unit else None,
        "rating": rating.group(1).lower() if rating else None,
        "line": line.strip()[:160],
        "confidence": "high" if (plausible and layout == "same_line") else "low",
        "plausible": plausible,
    }


def parse_soil_text(text: str) -> dict:
    """Return {"N": candidate|None, "P": ..., "K": ..., "ph": ...} from OCR/PDF text."""
    lines = [ln for ln in (text or "").splitlines() if ln.strip()]
    found: dict[str, dict | None] = {k: None for k in LABELS}
    for key, pattern in LABELS.items():
        best = None
        for i, line in enumerate(lines):
            if NOISE.search(line) and not LABELS[key].search(NOISE.sub("", line)):
                continue
            m = pattern.search(line)
            if not m:
                continue
            after = line[m.end():]
            value = _first_number(after)
            layout = "same_line"
            src = after
            if value is None:  # some layouts break the row; look at the next two lines
                for nxt in lines[i + 1:i + 3]:
                    if any(p.search(nxt) for p in LABELS.values()):
                        break
                    value = _first_number(nxt)
                    if value is not None:
                        layout, src = "next_line", nxt
                        break
            if value is None:
                continue
            cand = _candidate(key, value, src + " " + after, line, layout)
            # Prefer a high-confidence candidate; otherwise keep the first one seen.
            if best is None or (cand["confidence"] == "high" and best["confidence"] != "high"):
                best = cand
            if best["confidence"] == "high":
                break
        found[key] = best
    return found


def _count(found: dict) -> int:
    return sum(1 for v in found.values() if v)


# --------------------------------------------------------------------------- engines

def ocr_status() -> dict:
    """Used by /health so the app can show whether OCR is available."""
    try:
        import pytesseract
        version = str(pytesseract.get_tesseract_version())
        langs = pytesseract.get_languages(config="")
        return {"available": True, "engine": f"Tesseract {version}", "languages": langs}
    except Exception as exc:  # missing package or missing tesseract binary
        return {"available": False, "engine": None, "languages": [], "reason": type(exc).__name__}


def _sniff(data: bytes) -> str:
    if data[:5] == b"%PDF-":
        return "pdf"
    if data[:8] == b"\x89PNG\r\n\x1a\n" or data[:3] == b"\xff\xd8\xff" or (data[:4] == b"RIFF" and data[8:12] == b"WEBP"):
        return "image"
    raise ExtractError("Unsupported file. Upload a PDF, JPG, PNG or WebP image.", 415, "unsupported_type")


def _ocr_image(img) -> tuple[str, dict]:
    """OCR a PIL image, trying two page-segmentation modes and keeping the better parse."""
    try:
        import pytesseract
    except ImportError as exc:
        raise ExtractError("OCR is not installed on the server.", 503, "ocr_unavailable") from exc
    from PIL import ImageOps

    img = ImageOps.exif_transpose(img).convert("L")
    if img.width < 1600:  # small photos OCR poorly; upscale
        scale = 1600 / img.width
        img = img.resize((1600, max(1, int(img.height * scale))))
    img = ImageOps.autocontrast(img)
    langs = [l for l in ("eng", "kan") if l in ocr_status().get("languages", [])] or ["eng"]
    best_text, best = "", {k: None for k in LABELS}
    for psm in (6, 4):
        try:
            text = pytesseract.image_to_string(img, lang="+".join(langs), config=f"--psm {psm}", timeout=OCR_TIMEOUT_S)
        except pytesseract.TesseractNotFoundError as exc:
            raise ExtractError("The Tesseract OCR program is not installed on the server.", 503, "ocr_unavailable") from exc
        except RuntimeError as exc:  # pytesseract raises RuntimeError on timeout
            raise ExtractError("Reading the image took too long. Try a smaller, clearer photo.", 408, "ocr_timeout") from exc
        parsed = parse_soil_text(text)
        if _count(parsed) > _count(best) or not best_text:
            best_text, best = text, parsed
    return best_text, best


def _extract_pdf(data: bytes) -> tuple[dict, str, int]:
    try:
        import pypdfium2 as pdfium
    except ImportError as exc:
        raise ExtractError("PDF support is not installed on the server.", 503, "pdf_unavailable") from exc
    try:
        pdf = pdfium.PdfDocument(data)
    except Exception as exc:
        raise ExtractError("This PDF could not be opened. It may be damaged or password protected.", 422, "bad_pdf") from exc
    pages = min(len(pdf), MAX_PDF_PAGES)
    if pages == 0:
        raise ExtractError("The PDF has no pages.", 422, "bad_pdf")

    layer = "\n".join(pdf[i].get_textpage().get_text_range() for i in range(pages))
    found, method = parse_soil_text(layer), "pdf_text"
    if _count(found) < 4:  # scanned card, or a text layer that is missing values: OCR the pages
        ocr_found: dict = {k: None for k in LABELS}
        for i in range(pages):
            image = pdf[i].render(scale=2.5).to_pil()
            _, parsed = _ocr_image(image)
            for k, v in parsed.items():
                if v and not ocr_found[k]:
                    ocr_found[k] = v
        for k, v in ocr_found.items():
            if v and not found[k]:
                found[k] = v
        method = "pdf_text+ocr" if layer.strip() else "ocr"
    return found, method, pages


def extract_from_bytes(data: bytes) -> dict:
    if not data:
        raise ExtractError("The file is empty.")
    if len(data) > MAX_BYTES:
        raise ExtractError("The file is larger than 8 MB.", 413, "too_large")
    kind = _sniff(data)

    if kind == "pdf":
        found, method, pages = _extract_pdf(data)
    else:
        from PIL import Image
        Image.MAX_IMAGE_PIXELS = MAX_PIXELS  # decompression-bomb guard
        try:
            img = Image.open(io.BytesIO(data))
            img.load()
        except Exception as exc:
            raise ExtractError("This image could not be read.", 422, "bad_image") from exc
        _, found = _ocr_image(img)
        method, pages = "ocr", 1

    warnings = []
    if _count(found) == 0:
        warnings.append("No readings were recognised. Enter the values manually from your card.")
    elif _count(found) < 4:
        warnings.append("Some readings were not found. Fill in the missing values from your card.")
    for key, cand in found.items():
        if cand and not cand["plausible"]:
            warnings.append(f"The value read for {key} looks unusual. Compare it with your card.")
    return {"fields": found, "method": method, "pages": pages, "warnings": warnings}
