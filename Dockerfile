FROM node:22-bookworm-slim

# LibreOffice  -> PDFs identical to the Word file
# Chromium     -> HTML/PDF fallback (puppeteer)
# fonts        -> Times-compatible (Liberation) + Devanagari/Latin coverage (Noto)
RUN apt-get update && apt-get install -y --no-install-recommends \
      libreoffice-writer chromium \
      fonts-liberation fonts-noto-core fonts-dejavu-core \
    && rm -rf /var/lib/apt/lists/*

ENV PUPPETEER_SKIP_DOWNLOAD=true \
    PUPPETEER_EXECUTABLE_PATH=/usr/bin/chromium \
    NODE_ENV=production

WORKDIR /app
COPY package*.json ./
RUN npm ci --omit=dev

COPY . .

# Render sets PORT automatically
EXPOSE 5000
CMD ["node", "server.js"]
