#!/usr/bin/env python3
"""Build a single offline Christmas letter using the bundled HTML template."""
import argparse
import base64
import json
import re
import uuid
from html import escape
from pathlib import Path

SKILL = Path(__file__).resolve().parents[1]
LANGUAGES = json.loads((SKILL / "assets/locales.json").read_text(encoding="utf-8"))
TYPES = {".jpg":"image/jpeg", ".jpeg":"image/jpeg", ".png":"image/png", ".webp":"image/webp", ".gif":"image/gif", ".avif":"image/avif", ".mp4":"video/mp4", ".webm":"video/webm", ".mov":"video/quicktime"}
PALETTE = {"pine":"#245345","red":"#a93d39","gold":"#d5a045"}
MARKER = re.compile(r'(<script id="card-data" type="application/json">).*?(</script>)', re.S)

def read_text(value, label):
    if not isinstance(value, str) or not value.strip():
        raise ValueError(label + " 需要文字")
    return value.strip()

def photo_slots(photos, locale):
    if not isinstance(photos, list) or len(photos)>6:
        raise ValueError("photos 应为最多六张照片的列表，可用 null 留空")
    titles = [LANGUAGES[locale]["gift"].format(n=i + 1) for i in range(6)]
    gifts = []
    for i, title in enumerate(titles):
        photo = photos[i] if i < len(photos) else None
        media = []
        if photo:
            path = read_text(photo, "照片路径")
            if not TYPES.get(Path(path).suffix.lower(), "").startswith("image/"):
                raise ValueError("photos 仅接受图片文件")
            media.append({"path": path, "presentation": "poster"})
        gifts.append({"title": title, "note": "", "media": media})
    return gifts

def make_payload(config, folder):
    data = {k: read_text(config.get(k), k) for k in ("recipient", "sender", "body")}
    locale = config.get("locale", "zh-CN")
    if locale not in LANGUAGES:
        raise ValueError("locale must be one of " + ", ".join(LANGUAGES))
    data["locale"] = locale
    theme = {**PALETTE, **config.get("theme", {})}
    for k, v in theme.items():
        if k not in PALETTE or not isinstance(v,str) or not re.fullmatch(r"#[0-9a-fA-F]{6}",v):
            raise ValueError("配色字段或色值无效 " + k)
    data.update(id=str(uuid.uuid4()), theme=theme, gifts=[])
    if "photos" in config and "gifts" in config:
        raise ValueError("请选择 photos 或已有的 gifts 配置")
    gifts = config["gifts"] if "gifts" in config else photo_slots(config.get("photos", []), locale)
    if not isinstance(gifts, list) or len(gifts) != 6:
        raise ValueError("请提供 6 个礼盒，每个均可只放文字")
    for obj in gifts:
        gift = {"title":read_text(obj.get("title"), "礼物名称"), "note":obj.get("note", ""), "media":[]}
        if not isinstance(gift["note"], str) or not isinstance(obj.get("media",[]), list):
            raise ValueError("礼物说明应为文字，媒体应为列表")
        for entry in obj.get("media", []):
            if isinstance(entry,str):
                entry = {"path":entry}
            path = folder / read_text(entry.get("path"),"媒体路径")
            mime = TYPES.get(path.suffix.lower())
            if not mime:
                raise ValueError("不支持的媒体格式 " + path.name)
            content = base64.b64encode(path.read_bytes()).decode("ascii")
            item = {"name":read_text(entry.get("name",path.name),"媒体名称"), "type":mime, "data":"data:"+mime+";base64,"+content}
            if entry.get("presentation") == "poster" and mime.startswith("image/"):
                item["presentation"] = "poster"
            gift["media"].append(item)
        data["gifts"].append(gift)
    return data

def inject(template, payload):
    # Photos and videos live once in native HTML, also readable by a scriptless viewer.
    manifest = {**payload, "gifts": []}
    sections = []
    for i, gift in enumerate(payload["gifts"]):
        nodes = []
        media = []
        for j, m in enumerate(gift["media"]):
            element = f"paper-media-{i}-{j}"
            src, name = escape(m["data"], quote=True), escape(m["name"], quote=True)
            if m["type"].startswith("video/"):
                node = f'<video id="{element}" controls playsinline preload="none" aria-label="{name}" src="{src}"></video>'
            else:
                node = f'<img id="{element}" alt="{name}" loading="lazy" decoding="async" src="{src}">'
            nodes.append(node)
            media.append({**{k:v for k,v in m.items() if k!="data"}, "element":element})
        manifest["gifts"].append({**gift, "media":media})
        sections.append('<section><h3>'+escape(gift["title"])+'</h3><p>'+escape(gift["note"])+'</p>'+''.join(nodes)+'</section>')
    recipient, body, sender = (escape(payload[k]) for k in ("recipient","body","sender"))
    locale = payload.get("locale", "zh-CN")
    labels = LANGUAGES[locale]
    title = labels["title"].format(name=recipient) if recipient else labels["write"]
    greeting = labels["dear"].format(name=recipient)
    signature = labels["signed"].format(name=sender)
    edition = (f'<header><h1>{title}</h1></header><div class="paper-page">'
               f'<p class="paper-to">{greeting}</p><p class="paper-body">{body}</p>'
               f'<p class="paper-from">{signature}</p></div><h2>{labels["gifts"]}</h2>'
               '<div class="paper-gifts">'+''.join(sections)+'</div>')
    template = re.sub(r'<html lang="[^"]*"', f'<html lang="{locale}"', template, count=1)
    shell = re.compile(r'(<article id="paper-edition">).*?(</article>)', re.S)
    template, count = shell.subn(lambda m:m[1]+edition+m[2], template, count=1)
    if count!=1:
        raise ValueError("模板缺少手机阅读版")
    template = re.sub(r'<title>[^<]*</title>', lambda _:f'<title>{title} · Xmas Letters</title>',template,count=1)
    encoded = json.dumps(manifest,ensure_ascii=False,separators=(",",":")).replace("<",r"\u003c")
    result,count = MARKER.subn(lambda m:m[1]+encoded+m[2], template, count=1)
    if count!=1:
        raise ValueError("模板缺少信件数据位置")
    return result

def main():
    ap=argparse.ArgumentParser(description=__doc__)
    ap.add_argument("--config",type=Path,required=True)
    ap.add_argument("--out",type=Path,required=True)
    args=ap.parse_args()
    try:
        config=json.loads(args.config.read_text(encoding="utf-8"))
        payload=make_payload(config,args.config.resolve().parent)
        html=inject((SKILL/"assets"/"letter.html").read_text(encoding="utf-8"),payload)
        args.out.parent.mkdir(parents=True,exist_ok=True)
        args.out.write_text(html,encoding="utf-8")
    except (OSError,ValueError,AttributeError,TypeError) as e:
        ap.exit(1,"制作失败 · "+str(e)+"\n")
    print(args.out.resolve())
if __name__ == "__main__":
    main()

