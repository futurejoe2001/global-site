#!/usr/bin/env python3
"""本地启动脚本：启动静态服务器并打印本机/局域网地址，方便手机扫码访问。
用法： python3 serve.py [端口]   （默认端口 8000）
"""
import http.server
import socket
import socketserver
import sys
import os

PORT = int(sys.argv[1]) if len(sys.argv) > 1 else 8000
ROOT = os.path.dirname(os.path.abspath(__file__))


def lan_ip():
    """尽力获取本机局域网 IP。"""
    s = socket.socket(socket.AF_INET, socket.SOCK_DGRAM)
    try:
        s.connect(("8.8.8.8", 80))
        return s.getsockname()[0]
    except Exception:
        return "127.0.0.1"
    finally:
        s.close()


class Server(socketserver.TCPServer):
    allow_reuse_address = True  # 允许快速重启，避免 TIME_WAIT 占用端口


class Handler(http.server.SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=ROOT, **kwargs)

    def end_headers(self):
        # 禁用缓存，便于调试
        self.send_header("Cache-Control", "no-store")
        super().end_headers()


def main():
    os.chdir(ROOT)
    ip = lan_ip()
    with Server(("", PORT), Handler) as httpd:
        print("=" * 52)
        print("  网站已启动  (Ctrl+C 停止)")
        print(f"  本机访问:   http://localhost:{PORT}/")
        print(f"  手机扫码:   http://{ip}:{PORT}/   (需同一 Wi-Fi)")
        print("=" * 52)
        try:
            httpd.serve_forever()
        except KeyboardInterrupt:
            print("\n已停止。")


if __name__ == "__main__":
    main()