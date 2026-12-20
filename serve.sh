#!/bin/sh
# Serves the game at http://localhost:8123 (browsers won't load modules from file://).
# Caching is off, so a reload always gets the latest version.
cd "$(dirname "$0")" && exec python3 -c '
import sys
from http.server import SimpleHTTPRequestHandler as H, ThreadingHTTPServer as S
class N(H):
    def end_headers(self):
        self.send_header("Cache-Control", "no-store"); super().end_headers()
port = int(sys.argv[1]); print(f"Super Maximum Shrimpmaxxing!  http://localhost:{port}", flush=True)
try: S(("127.0.0.1", port), N).serve_forever()
except KeyboardInterrupt: pass
' "${1:-8123}"
