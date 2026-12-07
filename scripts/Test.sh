#!/usr/bin/env bash
# ---------------------------------------------------------------------------
# Local end-to-end test for the online CV (classic view + modern React app).
#
# Usage:
#   bash scripts/Test.sh              # build + validate + smoke-serve
#   bash scripts/Test.sh --serve      # keep serving afterwards (Ctrl+C to stop)
#   bash scripts/Test.sh --skip-npm   # skip the React app rebuild (classic only)
#
# Steps:
#   1. Build the modern React app (lint with the warning budget, then vite).
#   2. Build the classic view from the data files into dist/.
#   3. Validate the whole build (data counts, links, service worker, sitemap).
#   4. Smoke-test the local server with curl (both views return 200).
#   5. Optionally keep serving for manual browser testing.
# ---------------------------------------------------------------------------
set -euo pipefail

# Resolve the project root from this script location.
PROJECT_ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$PROJECT_ROOT"

# Use the project Python when configured, otherwise the system Python.
PYTHON_BIN="${PYTHON_BIN:-python3}"

# The React app build can be skipped with --skip-npm.
SKIP_NPM=0
if [ "${1:-}" = "--skip-npm" ]; then
  SKIP_NPM=1
fi

echo "== 1/4 Building the modern React app =="
if [ "$SKIP_NPM" = "1" ]; then
  echo "Skipped (--skip-npm)."
else
  npm --prefix modern install --no-audit --no-fund
  npm --prefix modern run lint
  npm --prefix modern run build
fi

echo ""
echo "== 2/4 Building the classic view =="
"$PYTHON_BIN" scripts/Build.py

echo ""
echo "== 3/4 Validating the build =="
"$PYTHON_BIN" scripts/Validate.py

echo ""
echo "== 4/4 Smoke-testing the local server =="
PORT="${TEST_PORT:-8099}"
"$PYTHON_BIN" scripts/Serve.py --port "$PORT" &
SERVER_PID=$!

# Always stop the background server when the script exits.
cleanup() {
  kill "$SERVER_PID" 2>/dev/null || true
}
trap cleanup EXIT

# Wait for the server to accept connections (up to ~10 seconds).
for _ in $(seq 1 40); do
  if curl -s -o /dev/null "http://127.0.0.1:$PORT/"; then
    break
  fi
  sleep 0.25
done

# Both views must return HTTP 200, including the modern app's PWA assets.
for path in "/" "/modern/" "/modern/avatar.jpg" "/modern/sw.js" "/modern/manifest.webmanifest" "/assets/css/styles.min.css" "/sw.js"; do
  status="$(curl -s -o /dev/null -w '%{http_code}' "http://127.0.0.1:$PORT$path")"
  if [ "$status" != "200" ]; then
    echo "FAIL: GET $path returned $status"
    exit 1
  fi
  echo "OK: GET $path -> 200"
done

echo ""
echo "All local tests passed."

if [ "${1:-}" = "--serve" ]; then
  echo "Serving for manual testing at http://127.0.0.1:$PORT/ (Ctrl+C to stop)."
  echo "Modern app: http://127.0.0.1:$PORT/modern/"
  wait "$SERVER_PID"
else
  echo "Tip: run 'bash scripts/Test.sh --serve' to preview in your browser,"
  echo "     or 'python3 scripts/Serve.py --watch' to edit data and rebuild live."
fi
