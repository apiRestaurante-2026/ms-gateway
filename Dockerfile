# --- Etapa 1: Build ---
FROM node:20-alpine AS builder

WORKDIR /app

COPY ms-contracts/package*.json ./ms-contracts/
COPY ms-contracts/ ./ms-contracts/
RUN cd /app/ms-contracts && npm ci && npm run build

COPY ms-gateway/package*.json ./ms-gateway/
RUN cd /app/ms-gateway && npm ci

COPY ms-gateway/ ./ms-gateway/
RUN cd /app/ms-gateway \
  && rm -rf dist tsconfig.tsbuildinfo \
  && npm run build \
  && npm prune --omit=dev

# --- Etapa 2: Runtime endurecido (sin root) ---
FROM node:20-alpine

WORKDIR /app

ENV NODE_ENV=production

RUN apk add --no-cache dumb-init

COPY --chown=node:node --from=builder /app/ms-gateway/package*.json ./
COPY --chown=node:node --from=builder /app/ms-gateway/node_modules ./node_modules
COPY --chown=node:node --from=builder /app/ms-gateway/dist ./dist
COPY --chown=node:node --from=builder /app/ms-contracts ./ms-contracts

RUN rm -rf /app/node_modules/@apirestaurante/contracts \
  && cp -r /app/ms-contracts /app/node_modules/@apirestaurante/contracts \
  && chown -R node:node /app/node_modules/@apirestaurante/contracts

USER node

EXPOSE 3000

ENTRYPOINT ["dumb-init", "--"]
CMD ["node", "dist/main.js"]