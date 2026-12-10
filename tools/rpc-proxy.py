#!/usr/bin/env python3
"""Local plain-HTTP -> Onyx testnet RPC reverse proxy.

Why this exists: gnokey v1.8.0's tm2 RPC client uses a custom DialContext
that dials raw TCP and ignores the HTTPS_PROXY/HTTP_PROXY environment
variables. This VM has no direct internet egress (direct TLS to the Onyx
RPC fails), so gnokey cannot reach https://rpc.onyx.testnets.gno.land:443
on its own -- it dies with "tls: first record does not look like a TLS
handshake". curl works because it honours the egress proxy.

This proxy listens on 127.0.0.1:26657 (plain HTTP, which gnokey speaks)
and forwards every request to the Onyx RPC over HTTPS via urllib, which
does honour the proxy env vars. No credentials are involved: the Onyx
RPC is a public, unauthenticated JSON-RPC endpoint.

Usage:
    python3 tools/rpc-proxy.py            # foreground, :26657
    python3 tools/rpc-proxy.py 127.0.0.1:26658
Then point gnokey at it:
    gnokey maketx addpkg ... -remote 127.0.0.1:26657 ...
"""
import json
import os
import sys
import urllib.request
import urllib.error
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer

UPSTREAM = os.environ.get(
    "GNO_RPC_URL", "https://rpc.onyx.testnets.gno.land:443"
).rstrip("/")

HOP_BY_HOP = {
    "connection", "keep-alive", "proxy-authenticate", "proxy-authorization",
    "te", "trailer", "transfer-encoding", "upgrade",
}


class ProxyHandler(BaseHTTPRequestHandler):
    protocol_version = "HTTP/1.1"

    def _forward(self):
        length = int(self.headers.get("Content-Length") or 0)
        body = self.rfile.read(length) if length else None
        url = UPSTREAM + self.path
        req = urllib.request.Request(url, data=body, method=self.command)
        for k, v in self.headers.items():
            if k.lower() not in HOP_BY_HOP and k.lower() != "host":
                req.add_header(k, v)
        try:
            with urllib.request.urlopen(req, timeout=60) as resp:
                data = resp.read()
                self.send_response(resp.status)
                for k, v in resp.headers.items():
                    if k.lower() not in HOP_BY_HOP:
                        self.send_header(k, v)
                self.send_header("Content-Length", str(len(data)))
                self.end_headers()
                self.wfile.write(data)
        except urllib.error.HTTPError as e:
            data = e.read()
            self.send_response(e.code)
            self.send_header("Content-Type", "application/json")
            self.send_header("Content-Length", str(len(data)))
            self.end_headers()
            self.wfile.write(data)
        except Exception as e:  # noqa: BLE001 - report as 502 JSON
            payload = json.dumps({"error": str(e)}).encode()
            self.send_response(502)
            self.send_header("Content-Type", "application/json")
            self.send_header("Content-Length", str(len(payload)))
            self.end_headers()
            self.wfile.write(payload)

    do_GET = _forward
    do_POST = _forward

    def log_message(self, fmt, *args):
        sys.stderr.write("%s - %s\n" % (self.address_string(), fmt % args))


if __name__ == "__main__":
    bind = sys.argv[1] if len(sys.argv) > 1 else "127.0.0.1:26657"
    host, port = bind.rsplit(":", 1)
    server = ThreadingHTTPServer((host, int(port)), ProxyHandler)
    print(f"onyx rpc proxy: http://{host}:{port} -> {UPSTREAM}", flush=True)
    server.serve_forever()
