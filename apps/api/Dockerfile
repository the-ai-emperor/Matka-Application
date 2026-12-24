# ==============================================================================
# Royal Kalyan API — Multi-stage Dockerfile (Node 24 builder -> Deno runtime)
# ------------------------------------------------------------------------------
# Build from the MONOREPO ROOT (/), NOT from apps/api:
#   docker build -f apps/api/Dockerfile -t royal-kalyan-api .
#
# Coolify settings:
#   - Build Pack / Strategy : Dockerfile
#   - Base Directory        : /
#   - Dockerfile Location   : /apps/api/Dockerfile
#   - Ports Exposes         : 3004  (hardcoded in apps/api/src/index.ts)
#   - Healthcheck Path      : /api/health  (or /api/ready to verify Postgres)
#
# Run locally with an env file:
#   docker run --rm -p 3004:3004 --env-file apps/api/.env.local royal-kalyan-api
# ==============================================================================

# ------------------------------------------------------------------------------
# Stage 1: Bundle apps/api + workspace packages into dist/index.mjs
# ------------------------------------------------------------------------------
FROM node:24-slim AS builder

ENV PNPM_HOME="/pnpm"
ENV PATH="$PNPM_HOME:$PATH"

RUN npm install -g pnpm@11.25.0

WORKDIR /app

# Copy workspace manifests first for Docker layer caching
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./
COPY apps/api/package.json ./apps/api/
COPY packages/auth/package.json ./packages/auth/
COPY packages/bonuses/package.json ./packages/bonuses/
COPY packages/common/package.json ./packages/common/
COPY packages/config/package.json ./packages/config/
COPY packages/core/package.json ./packages/core/
COPY packages/database/package.json ./packages/database/
COPY packages/markets/package.json ./packages/markets/
COPY packages/referrals/package.json ./packages/referrals/
COPY packages/settings/package.json ./packages/settings/
COPY packages/transactions/package.json ./packages/transactions/
COPY packages/ui/package.json ./packages/ui/
COPY toolings/eslint-config/package.json ./toolings/eslint-config/
COPY toolings/tailwind-config/package.json ./toolings/tailwind-config/
COPY toolings/typescript-config/package.json ./toolings/typescript-config/

# Install api and its workspace dependencies (includes devDeps for esbuild via tsx)
RUN pnpm install --frozen-lockfile --prod=false --filter api...

# Copy source code needed to bundle the API
COPY apps/api ./apps/api
COPY packages ./packages
COPY toolings ./toolings

# Produce single standalone ESM bundle: apps/api/dist/index.mjs (+ .map)
RUN pnpm --filter api build

# ------------------------------------------------------------------------------
# Stage 2: Minimal Deno runtime (no node_modules, no pnpm, no tsx)
# ------------------------------------------------------------------------------
FROM denoland/deno:alpine AS runner

LABEL org.opencontainers.image.title="royal-kalyan-api" \
      org.opencontainers.image.description="Royal Kalyan Hono API server running on Deno" \
      org.opencontainers.image.source="https://github.com/the-ai-emperor/Matka-Application"

WORKDIR /app

# ------------------------------------------------------------------------------
# Environment variables (pass real secrets at runtime via Coolify / -e / --env-file)
# ------------------------------------------------------------------------------
# Core runtime
# SITE_URL: public base URL for the app/API (optional)
# API_CORS_ORIGINS: comma-separated origins; if empty, CORS falls back to "*"
ENV NODE_ENV="production" \
    APP_ENV="production" \
    SITE_URL="" \
    API_CORS_ORIGINS=""

# Database (PostgreSQL)
# DB_URL: REQUIRED (load-env skips .env files when NODE_ENV=production & DB_URL is set)
# DB_POOL_MAX: max PG pool connections (integer 1-100; default 10)
ENV DB_URL="" \
    DB_POOL_MAX="10"

# Auth — ALL REQUIRED (JWT_SECRET must be at least 32 characters)
ENV JWT_SECRET="" \
    ADMIN_USERNAME="" \
    ADMIN_PASSWORD=""

# OTP via BlackSMS (https://blacksms.in/sms) — required for OTP endpoints
ENV BLACKSMS_API_KEY="" \
    BLACKSMS_SENDER_ID="" \
    BLACKSMS_ROUTE=""

# Payments via MXPay
# MXPAY_API_KEY (or legacy MXPAY_API): required for payment endpoints
# MXPAY_FALLBACK_URL: optional fallback URL
ENV MXPAY_API_KEY="" \
    MXPAY_SECRET="" \
    MXPAY_BASE_URL="https://mxpay.vip" \
    MXPAY_FALLBACK_URL=""

# Firebase Cloud Messaging (Server) — optional; enables push notifications when all 3 are set
# FIREBASE_PRIVATE_KEY supports escaped "\n" newlines
ENV FIREBASE_PROJECT_ID="" \
    FIREBASE_CLIENT_EMAIL="" \
    FIREBASE_PRIVATE_KEY=""

# Copy only the bundled executable server artifact and sourcemap
COPY --from=builder --chown=deno:deno /app/apps/api/dist/index.mjs ./dist/index.mjs
COPY --from=builder --chown=deno:deno /app/apps/api/dist/index.mjs.map ./dist/index.mjs.map

USER deno

# Note: port 3004 is currently hardcoded in apps/api/src/index.ts
EXPOSE 3004

HEALTHCHECK --interval=30s --timeout=5s --start-period=10s --retries=3 \
  CMD ["deno", "eval", "const r = await fetch('http://127.0.0.1:3004/api/health'); if (!r.ok) Deno.exit(1);"]

CMD ["run", "--allow-net", "--allow-env", "--allow-read", "--allow-sys", "dist/index.mjs"]
