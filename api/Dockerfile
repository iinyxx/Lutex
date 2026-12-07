FROM oven/bun:alpine AS dependencies
WORKDIR /workspace
COPY package.json bun.lock ./
COPY api/package.json ./api/package.json
COPY bot/package.json ./bot/package.json
COPY storage/package.json ./storage/package.json
COPY dashboard/package.json ./dashboard/package.json
COPY packages/config/package.json ./packages/config/package.json
COPY packages/contracts/package.json ./packages/contracts/package.json
COPY packages/rpc/package.json ./packages/rpc/package.json
RUN bun install --filter lutex-api --omit=dev \
    && rm -rf bot storage dashboard \
    && rm -f package.json bun.lock

FROM oven/bun:alpine
WORKDIR /workspace
COPY --from=dependencies /workspace /workspace
COPY api/src ./api/src
COPY api/tsconfig.json ./api/tsconfig.json
COPY packages/config/src ./packages/config/src
COPY packages/contracts/src ./packages/contracts/src
COPY packages/rpc/src ./packages/rpc/src
COPY packages/rpc/proto ./packages/rpc/proto
WORKDIR /workspace/api
ENV NODE_ENV=production
ENV API_MODE=production
EXPOSE 2025 50052
CMD ["bun", "src/server.ts"]
