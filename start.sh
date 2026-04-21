#!/usr/bin/env bash
set -euo pipefail

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"

cleanup() {
  if [[ -n "${BACKEND_PID:-}" ]] && kill -0 "$BACKEND_PID" 2>/dev/null; then
    kill "$BACKEND_PID" 2>/dev/null || true
  fi
  if [[ -n "${FRONTEND_PID:-}" ]] && kill -0 "$FRONTEND_PID" 2>/dev/null; then
    kill "$FRONTEND_PID" 2>/dev/null || true
  fi
}

trap cleanup EXIT INT TERM

(
  cd "$ROOT_DIR/backend"
  if [[ -x ".venv/bin/python" ]]; then
    .venv/bin/python -m uvicorn main:app --reload --port 8000
  elif [[ -x ".venv/Scripts/python.exe" ]]; then
    .venv/Scripts/python.exe -m uvicorn main:app --reload --port 8000
  else
    uvicorn main:app --reload --port 8000
  fi
) &
BACKEND_PID=$!

(
  cd "$ROOT_DIR/frontend"
  npm run dev
) &
FRONTEND_PID=$!

echo "Backend: http://localhost:8000"
echo "Frontend: http://localhost:3000"

wait "$BACKEND_PID" "$FRONTEND_PID"
