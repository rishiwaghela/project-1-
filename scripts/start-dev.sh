#!/usr/bin/env bash
set -euo pipefail

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
BACKEND_DIR="$ROOT_DIR/backend"
FRONTEND_DIR="$ROOT_DIR/frontend"
BACKEND_PORT="${BACKEND_PORT:-8000}"
FRONTEND_PORT="${FRONTEND_PORT:-3000}"

cleanup() {
  if [[ -n "${BACKEND_PID:-}" ]] && kill -0 "$BACKEND_PID" 2>/dev/null; then
    kill "$BACKEND_PID" || true
  fi
}
trap cleanup EXIT

command -v python3 >/dev/null || { echo "python3 is required"; exit 1; }
command -v npm >/dev/null || { echo "npm is required"; exit 1; }

echo "[1/4] Preparing backend virtual environment..."
cd "$BACKEND_DIR"
if [[ ! -d .venv ]]; then
  python3 -m venv .venv
fi
# shellcheck source=/dev/null
source .venv/bin/activate
pip install --upgrade pip >/dev/null
pip install -r requirements.txt

echo "[2/4] Starting backend on http://localhost:${BACKEND_PORT} ..."
uvicorn app.main:app --reload --port "$BACKEND_PORT" &
BACKEND_PID=$!

echo "[3/4] Installing frontend dependencies..."
cd "$FRONTEND_DIR"
npm install

echo "[4/4] Starting frontend on http://localhost:${FRONTEND_PORT} ..."
NEXT_PUBLIC_API_URL="http://localhost:${BACKEND_PORT}" npm run dev -- --port "$FRONTEND_PORT"
