FROM node:22-bookworm-slim

ENV DEBIAN_FRONTEND=noninteractive \
    PORT=7860 \
    HOST=0.0.0.0 \
    HOME=/home/node \
    NUR_STUDIO_DATA_DIR=/home/node/.islamicreels_jobs \
    ISLAMIC_REELS_JOBS_DIR=/home/node/.islamicreels_jobs \
    ISLAMIC_REELS_SECRETS_DIR=/home/node/.islamicreels_secrets \
    PLAYWRIGHT_BROWSERS_PATH=/ms-playwright \
    PATH="/opt/venv/bin:${PATH}"

# 1. System multimedia, fontconfig & Python runtime (ffmpeg includes both ffmpeg & ffprobe)
RUN apt-get update && apt-get install -y --no-install-recommends \
      ffmpeg \
      python3 \
      python3-pip \
      python3-venv \
      fontconfig \
      fonts-dejavu-core \
      fonts-noto-core \
      fonts-noto-color-emoji \
      ca-certificates \
      curl \
      xz-utils \
      libxi6 \
      libxrender1 \
      libxfixes3 \
      libxkbcommon0 \
      libgl1 \
      libsm6 \
      libice6 \
    && mkdir -p /opt/blender \
    && curl -fsSL https://download.blender.org/release/Blender4.2/blender-4.2.9-linux-x64.tar.xz | tar -xJ --strip-components=1 -C /opt/blender \
    && python3 -m venv /opt/venv \
    && /opt/venv/bin/pip install --no-cache-dir --upgrade pip \
    && /opt/venv/bin/pip install --no-cache-dir \
      edge-tts \
      fastapi \
      uvicorn \
      pydantic \
      faster-whisper \
      onnxruntime \
      numpy \
      pillow \
      huggingface-hub \
      playwright \
    && /opt/venv/bin/playwright install --with-deps chromium \
    && chmod -R a+rX /ms-playwright /opt/venv \
    && apt-get clean \
    && rm -rf /var/lib/apt/lists/*

WORKDIR /app

# 2. Install Node dependencies first for optimal Docker layer caching
COPY package.json package-lock.json ./
RUN npm install --no-audit --no-fund

# 3. Copy Studio source & register custom Cyrillic / 3D fonts for Canvas & FFmpeg libass
COPY . .
RUN mkdir -p /usr/local/share/fonts/nur-studio \
    && cp -f public/fonts/*.ttf /usr/local/share/fonts/nur-studio/ 2>/dev/null || true \
    && fc-cache -f \
    && chmod +x scripts/hf-entrypoint.sh \
    && npm run build \
    && mkdir -p /home/node/.islamicreels_jobs /home/node/.islamicreels_secrets \
    && chown -R node:node /app /home/node

ENV NODE_ENV=production

# Hugging Face Spaces runs containers as UID 1000 (`node` user in node:22-bookworm-slim is UID 1000)
USER node

EXPOSE 7860

CMD ["bash", "scripts/hf-entrypoint.sh"]
