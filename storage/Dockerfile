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
RUN bun install --filter lutex-cdn --omit=dev \
    && rm -rf api bot dashboard \
    && rm -f package.json bun.lock

FROM oven/bun:alpine
WORKDIR /workspace
COPY --from=dependencies /workspace /workspace
COPY packages/rpc/src ./packages/rpc/src
COPY packages/rpc/proto ./packages/rpc/proto
COPY storage/src ./storage/src
COPY storage/public ./storage/public
COPY storage/tsconfig.json ./storage/tsconfig.json
COPY packages/config/src ./packages/config/src
WORKDIR /workspace/storage
ENV NODE_ENV=production
ENV STORAGE_MODE=production
EXPOSE 5000
CMD ["bun", "src/app.ts"]
