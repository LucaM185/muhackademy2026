#!/usr/bin/env bash
# Riavvia il server locale del talk: chiude quello precedente sulla stessa porta e lo fa ripartire.
set -euo pipefail
PORT="${PORT:-8000}"
cd "$(dirname "$0")"

PIDS=$(lsof -ti tcp:"$PORT" -sTCP:LISTEN || true)
if [ -n "$PIDS" ]; then
  echo "Chiudo il server precedente (pid $PIDS)"
  kill $PIDS 2>/dev/null || true
  for _ in 1 2 3 4 5 6 7 8 9 10; do lsof -ti tcp:"$PORT" -sTCP:LISTEN >/dev/null || break; sleep 0.2; done
  lsof -ti tcp:"$PORT" -sTCP:LISTEN | xargs kill -9 2>/dev/null || true
fi

# Server statico senza cache: dopo ogni build il browser ricarica sempre i file nuovi.
nohup python3 -c '
import sys
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
class NoCache(SimpleHTTPRequestHandler):
    def end_headers(self):
        self.send_header("Cache-Control", "no-store")
        super().end_headers()
ThreadingHTTPServer(("127.0.0.1", int(sys.argv[1])), NoCache).serve_forever()
' "$PORT" > .server.log 2>&1 &
sleep 0.5
URL="http://localhost:$PORT/muhackademy-standalone.html"
echo "Server avviato (pid $!, log in .server.log)"
echo "$URL"
