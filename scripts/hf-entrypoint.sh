#!/usr/bin/env bash
set -e

export PORT="${PORT:-7860}"
export HOST="${HOST:-0.0.0.0}"
export NUR_STUDIO_DATA_DIR="${NUR_STUDIO_DATA_DIR:-$HOME/.islamicreels_jobs}"
export ISLAMIC_REELS_JOBS_DIR="$NUR_STUDIO_DATA_DIR"
export ISLAMIC_REELS_SECRETS_DIR="${ISLAMIC_REELS_SECRETS_DIR:-$HOME/.islamicreels_secrets}"

mkdir -p "$NUR_STUDIO_DATA_DIR" "$ISLAMIC_REELS_SECRETS_DIR"
chmod 700 "$ISLAMIC_REELS_SECRETS_DIR" 2>/dev/null || true

echo "=================================================="
echo "🕌 Nur Islamic Reels Studio — Hugging Face Spaces"
echo "   Host: ${SPACE_HOST:-$HOST:$PORT} | Port: $PORT"
echo "   Data Dir: $NUR_STUDIO_DATA_DIR"
echo "=================================================="

# Start local Python FastAPI Direct TikTok Uploader microservice on 127.0.0.1:8787
if [ -f "/app/scripts/tiktok_uploader_api.py" ] && command -v uvicorn >/dev/null 2>&1; then
  (
    cd /app/scripts
    while true; do
      uvicorn tiktok_uploader_api:app --host 127.0.0.1 --port 8787 --log-level warning || true
      sleep 5
    done
  ) &
  echo "✅ Started local TikTok Direct Uploader daemon (127.0.0.1:8787)"
  for i in 1 2 3 4 5 6 7 8; do
    if command -v curl >/dev/null 2>&1 && curl -sf http://127.0.0.1:8787/health >/dev/null 2>&1; then
      echo "✅ TikTok Direct Uploader daemon healthy on 127.0.0.1:8787"
      break
    fi
    sleep 1
  done
fi

exec node /app/.output/server/index.mjs
