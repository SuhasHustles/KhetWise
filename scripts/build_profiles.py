"""Rebuild src/data/cropProfiles.json from a labelled crop dataset.

Usage:  python scripts/build_profiles.py path/to/Crop_recommendation.csv
Expected columns: N, P, K, temperature, ph, rainfall, label (humidity optional).
"""
import csv, json, statistics, sys
from collections import defaultdict
from pathlib import Path

FEATURES = ["N", "P", "K", "temperature", "humidity", "ph", "rainfall"]


def quantile(values, q):
    pos = (len(values) - 1) * q
    lo = int(pos)
    hi = min(lo + 1, len(values) - 1)
    return values[lo] + (values[hi] - values[lo]) * (pos - lo)


def summarise(values):
    v = sorted(values)
    return {
        "min": round(v[0], 2),
        "low": round(quantile(v, 0.05), 2),
        "median": round(quantile(v, 0.5), 2),
        "high": round(quantile(v, 0.95), 2),
        "max": round(v[-1], 2),
        "mean": round(statistics.fmean(v), 3),
        "std": round(statistics.pstdev(v), 3),
    }


def main(path):
    with open(path, newline="") as fh:
        rows = list(csv.DictReader(fh))
    features = [f for f in FEATURES if f in rows[0]]
    by_crop = defaultdict(list)
    for row in rows:
        by_crop[row["label"].strip().lower()].append(row)

    out = {
        "meta": {"records": len(rows), "crops": len(by_crop), "features": features},
        "overall": {f: summarise([float(r[f]) for r in rows]) for f in features},
        "crops": {
            name: {"count": len(group), **{f: summarise([float(r[f]) for r in group]) for f in features}}
            for name, group in sorted(by_crop.items())
        },
    }
    target = Path(__file__).resolve().parent.parent / "src" / "data" / "cropProfiles.json"
    target.write_text(json.dumps(out, indent=1))
    print(f"Wrote {target}: {len(rows)} records, {len(by_crop)} crops")


if __name__ == "__main__":
    if len(sys.argv) != 2:
        sys.exit(__doc__)
    main(sys.argv[1])
