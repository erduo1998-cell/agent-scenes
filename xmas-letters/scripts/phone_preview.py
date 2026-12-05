#!/usr/bin/env python3
"""Preview one letter on the same Wi-Fi. Only its random URL serves content."""
import argparse
import ipaddress
import secrets
import shutil
import socket
import subprocess
import time
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.parse import urlsplit

def lan_address():
    ipconfig=shutil.which("ipconfig")
    if ipconfig and Path(ipconfig).name=="ipconfig" and Path("/System/Library").exists():
        for interface in ("en0","en1"):
            result=subprocess.run([ipconfig,"getifaddr",interface],capture_output=True,text=True)
            if result.returncode==0 and result.stdout.strip():
                return result.stdout.strip()
    with socket.socket(socket.AF_INET,socket.SOCK_DGRAM) as sock:
        sock.connect(("192.0.2.1",9))  # Route selection only. No datagram is sent.
        return sock.getsockname()[0]

def main():
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument("letter",type=Path)
    parser.add_argument("--bind",help="Wi-Fi IPv4 address")
    parser.add_argument("--port",type=int,default=0)
    parser.add_argument("--hours",type=float,default=4)
    args=parser.parse_args()
    if args.letter.suffix.lower() not in {".html",".htm"} or not 0 < args.hours <= 24:
        parser.error("请选择 HTML 文件，预览时长为 0 至 24 小时。")
    try:
        ip=ipaddress.IPv4Address(args.bind or lan_address())
        if not ip.is_private or ip.is_unspecified or ip.is_multicast:
            parser.error("请选择电脑的局域网 IPv4 地址。")
        html=args.letter.read_bytes()
        route="/"+secrets.token_urlsafe(24)+"/index.html"
        class LetterHandler(BaseHTTPRequestHandler):
            def send_letter(self, body):
                if urlsplit(self.path).path!=route:
                    self.send_error(404)
                    return
                self.send_response(200)
                self.send_header("Content-Type","text/html; charset=utf-8")
                self.send_header("Content-Length",str(len(html)))
                self.send_header("Cache-Control","private, no-store")
                self.send_header("Referrer-Policy","no-referrer")
                self.send_header("X-Content-Type-Options","nosniff")
                self.end_headers()
                if body: self.wfile.write(html)
            def do_HEAD(self): self.send_letter(False)
            def do_GET(self): self.send_letter(True)
            def log_message(self,format,*args): pass
        with ThreadingHTTPServer((str(ip),args.port),LetterHandler) as server:
            print(f"http://{ip}:{server.server_port}{route}",flush=True)
            server.timeout=1
            end=time.monotonic()+args.hours*3600
            while time.monotonic()<end: server.handle_request()
    except KeyboardInterrupt:
        pass
    except (ValueError,OSError) as err:
        parser.exit(1,f"手机预览未启动 · {err}\n")

if __name__=="__main__":
    main()

