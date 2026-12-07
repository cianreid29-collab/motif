"""Build the desktop icon containers from the rasterised SVGs (Pillow)."""
from base64 import b64encode
from io import BytesIO
from pathlib import Path
from PIL import Image

assets = Path(__file__).resolve().parents[1] / "assets" / "brand"
with Image.open(assets / "motif-icon.png") as icon:
    icon.save(assets / "icon.ico", sizes=[(n, n) for n in (16, 24, 32, 48, 64, 128, 256)])
    icon.save(assets / "icon.icns")
with Image.open(assets / "symbol-256.png") as icon:
    icon.save(assets / "favicon.ico", sizes=[(n, n) for n in (16, 32, 48)])
    buffer = BytesIO()
    icon.resize((48, 48), Image.Resampling.LANCZOS).save(buffer, "PNG", optimize=True)
    js = assets / "motif-brand.js"
    source = js.read_text(encoding="utf-8").split("window.motifSymbolPNG", 1)[0]
    js.write_text(source + 'window.motifSymbolPNG = "data:image/png;base64,'
                  + b64encode(buffer.getvalue()).decode("ascii") + '";\n', encoding="utf-8")
(assets / "symbol-256.png").unlink()
