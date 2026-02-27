FROM node:20-alpine

WORKDIR /app

# Server
COPY server/package*.json ./
RUN npm ci --only=production

COPY server/prisma ./prisma/
RUN npx prisma generate

COPY server/src ./src/

# Client (static files served by Express)
COPY client ./client/

RUN mkdir -p uploads

ENV NODE_ENV=production
EXPOSE 3000

CMD ["node", "src/server.js"]
