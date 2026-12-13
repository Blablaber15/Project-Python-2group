"""Build a standalone test artifact. Production Vite entry stays untouched."""
import json
from pathlib import Path
import subprocess
import sys

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT))
from backend.preview_catalog import catalog

if __name__ == "__main__":
    root = ROOT / "frontend/tests"
    out = root / "dist"
    out.mkdir(exist_ok=True)
    (out / "catalog.json").write_text(json.dumps(catalog(), ensure_ascii=False), encoding="utf8")
    for args in [
        ["typescript/bin/tsc", "--ignoreConfig", "--noEmit", "--strict", "--skipLibCheck", "--target", "es2022",
         "--module", "esnext", "--moduleResolution", "bundler", "--jsx", "react-jsx",
         "--resolveJsonModule", "--types", "vite/client", "preview.tsx"],
        ["vite/bin/vite.js", "build", "--emptyOutDir", "false"],
    ]:
        subprocess.run(["node", "../node_modules/" + args[0], *args[1:]], cwd=root, check=True)
    import re
    html = (out / "index.html").read_text(encoding="utf8")
    for tag, name in [('script', 'js'), ('style', 'css')]:
        pattern = r'<[^>]+"/assets/([^"]+\.' + name + r')"[^>]*>(?:</script>)?'
        asset = re.search(pattern, html)[1]
        data = (out / "assets" / asset).read_text(encoding="utf8")
        html = re.sub(pattern, lambda _: f"<{tag}>{data}</{tag}>", html)
    (out / "CS-HUB.html").write_text(html.replace("<script>", "<script type=\"module\">"), encoding="utf8")
