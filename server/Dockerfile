# Build from the repository root: docker compose build
FROM node:22-bookworm-slim

# Prisma's query engine needs OpenSSL, which the slim image leaves out
RUN apt-get update \
  && apt-get install -y --no-install-recommends openssl \
  && rm -rf /var/lib/apt/lists/*

ENV NODE_ENV=production
WORKDIR /app

# Dependencies first: this layer is reused until package files or the schema change
COPY server/package.json server/package-lock.json ./
COPY server/prisma ./prisma
RUN npm ci --omit=dev && npx prisma generate

COPY server/src ./src
COPY server/docker-entrypoint.sh ./
COPY client ./client

# The app runs as an unprivileged user and may write only to uploads
RUN mkdir -p uploads && chown node:node uploads
USER node

EXPOSE 3000

HEALTHCHECK --interval=10s --timeout=3s --start-period=30s --retries=5 \
  CMD ["node", "-e", "fetch('http://127.0.0.1:' + (process.env.PORT || 3000) + '/health').then(r => process.exit(r.ok ? 0 : 1), () => process.exit(1))"]

ENTRYPOINT ["sh", "./docker-entrypoint.sh"]
CMD ["node", "src/server.js"]
