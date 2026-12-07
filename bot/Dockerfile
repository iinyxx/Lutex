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
RUN bun install --filter lutex-bot --omit=dev \
    && rm -rf api storage dashboard \
    && rm -f package.json bun.lock

FROM oven/bun:alpine
WORKDIR /workspace
COPY --from=dependencies /workspace/node_modules ./node_modules
COPY --from=dependencies /workspace/bot ./bot
COPY --from=dependencies /workspace/packages/config ./packages/config
COPY --from=dependencies /workspace/packages/contracts ./packages/contracts
COPY --from=dependencies /workspace/packages/rpc ./packages/rpc
COPY bot/src ./bot/src
COPY bot/tsconfig.json ./bot/tsconfig.json
COPY packages/config/src ./packages/config/src
COPY packages/contracts/src ./packages/contracts/src
COPY packages/rpc/src ./packages/rpc/src
COPY packages/rpc/proto ./packages/rpc/proto
WORKDIR /workspace/bot
ENV NODE_ENV=production
ENV BOT_MODE=production
EXPOSE 50051
CMD ["bun", "src/shards.ts"]
