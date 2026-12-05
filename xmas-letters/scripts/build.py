#!/usr/bin/env python3
"""Rebuild the distributable template and both self-contained example letters."""
import argparse
import base64
import json
import re
import subprocess
import sys
import tempfile
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
SKILL = ROOT
sys.path.insert(0, str(SKILL / "scripts"))
from make_letter import PALETTE, inject, make_payload, photo_slots


def read(path):
    return path.read_text(encoding="utf-8")


def write(path, content):
    path.write_bytes(content.encode("utf-8"))


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--esbuild", help="Use an external esbuild executable")
    args = parser.parse_args()
    with tempfile.TemporaryDirectory() as tmp:
        output = Path(tmp) / "bundle.js"
        if args.esbuild:
            command = [args.esbuild, "src/app.js", "--bundle", "--minify",
                       "--legal-comments=inline", "--format=iife", "--loader:.mp3=dataurl",
                       "--loader:.png=dataurl", "--alias:three=./src/vendor/three.module.js",
                       "--outfile=" + str(output)]
        else:
            command = ["node", "scripts/bundle.cjs", str(output)]
        subprocess.run(command, cwd=ROOT, check=True)
        source = read(output)

    html = read(ROOT / "src/page.html")
    css = read(ROOT / "src/style.css")
    for name in ("cover", "tree"):
        image = (ROOT / "src/posters" / (name + ".jpg")).read_bytes()
        css = css.replace("__POSTER_" + name.upper() + "__",
                          "data:image/jpeg;base64," + base64.b64encode(image).decode("ascii"))
    notices = [read(ROOT / "LICENSE")]
    notices.extend(read(path) for path in sorted((ROOT / "licenses").glob("*.txt")))
    js = "/*\n" + "\n".join(notices) + "\n*/\n" + re.sub(
        r"</script", lambda _: r"<\/script", source, flags=re.I)
    html = html.replace("/*__CSS__*/", css).replace("/*__APP__*/", js)

    starter = {"recipient": "", "sender": "", "body": "", "photos": [], "locale": "zh-CN"}
    blank = {key: starter[key] for key in ("recipient", "sender", "body", "locale")}
    blank.update(id="xmas-letters-blank-v1", theme=PALETTE, gifts=photo_slots([], "zh-CN"))
    authoring = inject(html, blank)
    write(SKILL / "assets/letter.html", authoring)
    write(ROOT / "docs/write.html", authoring)
    write(SKILL / "assets/example.json", json.dumps(starter, ensure_ascii=False, indent=2) + "\n")

    for config, target, identifier in (
        ("examples/cats/letter.json", "docs/index.html", "xmas-letters-five-cats-v1"),
        ("examples/letter.json", "docs/seaside.html", "xmas-letters-seaside-v1"),
    ):
        path = ROOT / config
        payload = make_payload(json.loads(read(path)), path.parent)
        payload["id"] = identifier
        write(ROOT / target, inject(html, payload))


if __name__ == "__main__":
    main()
