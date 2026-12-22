"""Make the web reading copy: python prepare-reading-pdf.py original.pdf.

Requires pypdf and Pillow. Preserves page order, geometry, and vector content;
only the oversized raster images are resized and encoded as JPEGs.
"""

import argparse
from pathlib import Path

from PIL import Image
from pypdf import PdfWriter

parser = argparse.ArgumentParser(description=__doc__)
parser.add_argument("source", type=Path)
args = parser.parse_args()
output = Path(__file__).resolve().parents[1] / "assets/kids-earthly-path-reading.pdf"
writer = PdfWriter(clone_from=args.source)
for number, page in enumerate(writer.pages, 1):
    for image in page.images:
        resized = image.image.convert("RGB")
        resized.thumbnail((1754, 1754), Image.Resampling.LANCZOS)
        image.replace(resized, quality=88, optimize=True, subsampling=0)
    print(f"Prepared page {number} of {len(writer.pages)}", flush=True)
writer.add_metadata({
    "/Title": "Kids Earthly Path - Reading edition",
    "/Author": "Ovadiah Benjamin Myrgorod",
    "/Subject": "Web reading copy of the illustrated book",
})
writer.write(output)
print(f"Created {output}: {len(writer.pages)} pages, {output.stat().st_size:,} bytes")
