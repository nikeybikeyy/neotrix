# ──────────────────────────────────────────────────────────────────────
# Stage 1: Builder — Install dependencies and build all packages
# ──────────────────────────────────────────────────────────────────────
FROM node:20-bullseye-slim AS builder

WORKDIR /usr/src/app

RUN apt-get update && apt-get install -y \
    python3 \
    g++ \
    build-essential \
    git \
    ca-certificates \
    && rm -rf /var/lib/apt/lists/*

COPY package.json package-lock.json ./
RUN npm ci --legacy-peer-deps

COPY . .
RUN npx nx run neotrix-frontend:build:production
RUN npx nx run server-api:build:production
RUN npm prune --production --legacy-peer-deps

# ──────────────────────────────────────────────────────────────────────
# Stage 2: Nginx — Serve the built frontend
# ──────────────────────────────────────────────────────────────────────
FROM nginx:1.25-alpine AS frontend

COPY nginx.react.conf /etc/nginx/nginx.conf
COPY --from=builder /usr/src/app/dist/packages/react-ui /usr/share/nginx/html

EXPOSE 80

CMD ["nginx", "-g", "daemon off;"]

# ──────────────────────────────────────────────────────────────────────
# Stage 3: Runner — Node.js backend server
# ──────────────────────────────────────────────────────────────────────
FROM node:20-bullseye-slim AS runner

WORKDIR /usr/src/app

ENV NODE_ENV=production

# Install only what's needed at runtime
RUN apt-get update && apt-get install -y \
    ca-certificates \
    && rm -rf /var/lib/apt/lists/*

COPY --from=builder /usr/src/app/package.json /usr/src/app/package-lock.json ./
COPY --from=builder /usr/src/app/node_modules ./node_modules
COPY --from=builder /usr/src/app/dist ./dist

# Prisma client generation
COPY prisma ./prisma
RUN npx prisma generate

RUN groupadd -r neotrix && useradd -r -g neotrix neotrix
USER neotrix

EXPOSE 3000

HEALTHCHECK --interval=30s --timeout=5s --start-period=15s --retries=3 \
    CMD node -e "require('http').get('http://localhost:3000/v1/health', r => { process.exit(r.statusCode === 200 ? 0 : 1) }).on('error', () => process.exit(1))"

CMD ["node", "--enable-source-maps", "dist/packages/server/api/main.cjs"]
