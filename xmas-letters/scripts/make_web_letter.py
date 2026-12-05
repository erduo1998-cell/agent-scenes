#!/usr/bin/env python3
"""Prepare a finished Xmas Letters page for an HTTPS static host."""
import argparse
import base64
import json
from html import escape
from html.parser import HTMLParser
from pathlib import Path
import re
import secrets
from urllib.parse import urlsplit, urljoin
import zipfile

TREE_COVER = re.compile(r'body\[data-view=gift\] #fallback\{background-image:url\("data:image/jpeg;base64,([A-Za-z0-9+/=]+)"\)')

class LetterTitle(HTMLParser):
    def __init__(self):
        super().__init__()
        self.in_title = False
        self.parts = []

    def handle_starttag(self, tag, attrs):
        if tag == "title":
            self.in_title = True

    def handle_endtag(self, tag):
        if tag == "title":
            self.in_title = False

    def handle_data(self, data):
        if self.in_title:
            self.parts.append(data)

def prepare(source, out, key, origin, *, zip_bundle=True):
    if not re.fullmatch(r"[a-zA-Z0-9_-]{12,64}", key):
        raise ValueError("分享路径标识须为 12 到 64 个英文字母、数字、下划线或短横线")
    parts = urlsplit(origin or "")
    if origin and (parts.scheme != "https" or not parts.hostname or parts.username or parts.password or parts.query or parts.fragment):
        raise ValueError("站点地址应为 HTTPS 网址，可包括挂载路径")
    page = source.read_text(encoding="utf-8")
    head, marker, body = page.partition("</head>")
    if not marker or 'id="app-code"' not in body or 'id="card-data"' not in body:
        raise ValueError("请选择已经生成的完整圣诞来信 HTML")
    title = LetterTitle()
    title.feed(head)
    name = "".join(title.parts).strip() or "一封圣诞来信"
    languages = json.loads((Path(__file__).resolve().parents[1] / "assets/locales.json").read_text(encoding="utf-8"))
    language = re.search(r'<html lang="([^"]+)"', head)
    labels = languages.get(language[1] if language else "zh-CN", languages["zh-CN"])
    description = labels["shareDescription"]
    meta = [("name","description",description),("name","robots","noindex, nofollow, noarchive"),
            ("name","referrer","no-referrer"),("property","og:type","website"),
            ("property","og:title",name),("property","og:description",description)]
    path = Path("christmas") / key
    cover_url = "./cover.jpg"
    if origin:
        address = urljoin(origin.rstrip("/")+"/",path.as_posix()+"/")
        meta.append(("property","og:url",address))
        cover_url = urljoin(address,"cover.jpg")
    meta.append(("property","og:image",cover_url))
    tags = "".join(f'<meta {kind}="{key}" content="{escape(value,quote=True)}">\n' for kind,key,value in meta)
    directory = out / path
    directory.mkdir(parents=True,exist_ok=True)
    (directory / "index.html").write_text(head+tags+marker+body,encoding="utf-8")
    cover = TREE_COVER.search(head)
    if not cover:
        raise ValueError("当前贺信缺少树顶封面")
    (directory / "cover.jpg").write_bytes(base64.b64decode(cover[1],validate=True))
    if not zip_bundle:
        return directory / "index.html"

    archive = out / "微信网页发布包.zip"
    with zipfile.ZipFile(archive,"w",zipfile.ZIP_DEFLATED,compresslevel=7) as bundle:
        for filename in ("index.html","cover.jpg"):
            bundle.write(directory/filename,path/filename)
    print(archive)
    print("页面路径 /"+path.as_posix()+"/")

if __name__=="__main__":
    cli=argparse.ArgumentParser(description=__doc__)
    cli.add_argument("letter",type=Path)
    cli.add_argument("--out",type=Path,required=True)
    cli.add_argument("--key",default=None,help="保留已有分享路径时传入原标识")
    cli.add_argument("--origin",help="已选定的 HTTPS 站点地址")
    args=cli.parse_args()
    try:
        prepare(args.letter,args.out,args.key or secrets.token_urlsafe(18),args.origin)
    except (OSError,ValueError) as error:
        cli.exit(1,f"生成失败 · {error}\n")

