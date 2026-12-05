#!/usr/bin/env python3
"""Stage or anonymously verify an approved letter in an owner's dedicated Sites checkout."""
import argparse
import hashlib
import json
import sys
import urllib.request
from pathlib import Path
from urllib.parse import urlsplit
from make_web_letter import prepare

DEFAULT = Path.home()/".config"/"xmas-letters"/"site.json"

def main():
    ap=argparse.ArgumentParser(description=__doc__)
    ap.add_argument("action",choices=["stage","verify"])
    ap.add_argument("letter",type=Path)
    ap.add_argument("--config",type=Path,default=DEFAULT)
    args=ap.parse_args()
    cfg=json.loads(args.config.read_text())
    origin=cfg["origin"].rstrip("/")
    parsed=urlsplit(origin)
    if parsed.scheme!="https" or not parsed.hostname or parsed.path or parsed.query or parsed.fragment or parsed.username or parsed.password:
        raise ValueError("配置的 origin 应为独立站点 HTTPS 域名")
    if args.action=="stage" and cfg.get("wechat_status")=="blocked":
        raise ValueError("此入口已在手机微信被拦截，请先通过新入口的公开样片验收")
    checkout=Path(cfg["checkout"]).expanduser().resolve()
    manifest=json.loads((checkout/".openai/hosting.json").read_text())
    if cfg["project_id"]!=manifest["project_id"] or manifest.get("static",{}).get("directory")!="dist":
        raise ValueError("配置与独立静态站点不一致")
    key=hashlib.sha256(args.letter.read_bytes()).hexdigest()[:32]
    relative=f"christmas/{key}/index.html"
    dist=checkout/"dist"
    page=dist/relative
    url=f"{origin}/{relative}"
    if args.action=="stage":
        dist.mkdir(exist_ok=True)
        if not (dist/"index.html").exists():
            (dist/"index.html").write_text('<!doctype html><html lang="zh-CN"><meta charset="utf-8"><meta name="robots" content="noindex,nofollow"><meta name="viewport" content="width=device-width,initial-scale=1"><title>冬日圣诞来信</title><p>请打开寄信人发给你的完整贺信链接。</p></html>')
        prepare(args.letter,dist,key,origin,zip_bundle=False)
    else:
        expected=page.read_bytes()
        for address,content,kind in [(url,expected,'text/html'),(url.rsplit('/',1)[0]+'/cover.jpg',page.with_name('cover.jpg').read_bytes(),'image/jpeg')]:
            # Check both the workstation route and a fresh connection without a local proxy.
            # A successful upload is not a successful delivery if anonymous visitors get a CDN denial.
            routes=[("默认网络",urllib.request.build_opener()),("无代理直连",urllib.request.build_opener(urllib.request.ProxyHandler({})))]
            for label,opener in routes:
                req=urllib.request.Request(address,headers={"User-Agent":"WinterPost-Anonymous-Delivery/1.0","Accept-Encoding":"identity"})
                try:
                    with opener.open(req,timeout=20) as res:
                        remote=res.read(len(content)+256*1024)
                        if urlsplit(res.geturl()).hostname!=parsed.hostname or res.status!=200 or res.headers.get_content_type()!=kind:
                            raise ValueError("匿名访问未返回预期的成品类型")
                        if remote!=content:
                            # Allow host-injected head markup only when the actual letter body is preserved.
                            if kind!='text/html' or expected.split(b'</head>',1)[1].split(b'</body>',1)[0] not in remote:
                                raise ValueError("线上内容与已认可的本地版本不一致")
                except (ValueError,OSError) as err:
                    raise ValueError(f"{label}回验未通过 · {err}") from err
    print(json.dumps({"action":args.action,"project_id":cfg["project_id"],"checkout":str(checkout),"url":url,"html_sha256":hashlib.sha256(page.read_bytes()).hexdigest()},ensure_ascii=False))

if __name__=="__main__":
    try:
        main()
    except (ValueError,KeyError,OSError) as err:
        sys.exit(f"微信链接交付失败 · {err}")

