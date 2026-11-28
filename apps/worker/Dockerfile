FROM node:24-slim AS builder
RUN npm install -g pnpm@11
WORKDIR /app

COPY . .
RUN --mount=type=secret,id=web_env,target=/app/apps/web/.env.local --mount=type=secret,id=server_env,target=/app/apps/server/.env.local --mount=type=secret,id=worker_env,target=/app/apps/worker/.env.local --mount=type=cache,target=/pnpm-store pnpm install --store-dir /pnpm-store --ignore-scripts && pnpm run env:generate

ENV NODE_ENV=production
RUN --mount=type=secret,id=web_env,target=/app/apps/web/.env.local --mount=type=secret,id=server_env,target=/app/apps/server/.env.local --mount=type=secret,id=worker_env,target=/app/apps/worker/.env.local cd apps/worker && pnpm run build

FROM node:24-slim AS runner
WORKDIR /app
ENV NODE_ENV=production
COPY --from=builder /app /app

WORKDIR /app/apps/worker
CMD ["node", "dist/index.mjs"]
