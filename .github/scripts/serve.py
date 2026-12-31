"""Serve generated HTML locally with the site's actual global Netlify headers."""

from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
import sys

ROOT = Path(__file__).resolve().parents[2] / "public"


def global_headers():
    headers = []
    reading = False
    for line in (ROOT / "_headers").read_text().splitlines():
        if line and not line.startswith(" "):
            reading = line == "/*"
        elif reading and ":" in line:
            name, value = line.strip().split(":", 1)
            headers.append((name, value.strip()))
    return headers


class Handler(SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=str(ROOT), **kwargs)

    def end_headers(self):
        for name, value in global_headers():
            self.send_header(name, value)
        super().end_headers()


if __name__ == "__main__":
    port = int(sys.argv[1]) if len(sys.argv) > 1 else 4180
    server = ThreadingHTTPServer(("127.0.0.1", port), Handler)
    print(f"Serving HTTP on 127.0.0.1:{port}", flush=True)
    server.serve_forever()
