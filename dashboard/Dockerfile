FROM oven/bun:alpine AS build-dependencies
WORKDIR /workspace
COPY package.json bun.lock ./
COPY api/package.json ./api/package.json
COPY bot/package.json ./bot/package.json
COPY storage/package.json ./storage/package.json
COPY dashboard/package.json ./dashboard/package.json
COPY packages/config/package.json ./packages/config/package.json
COPY packages/contracts/package.json ./packages/contracts/package.json
COPY packages/rpc/package.json ./packages/rpc/package.json
RUN bun install --filter my-app

FROM oven/bun:alpine AS runtime-dependencies
WORKDIR /workspace
COPY package.json bun.lock ./
COPY api/package.json ./api/package.json
COPY bot/package.json ./bot/package.json
COPY storage/package.json ./storage/package.json
COPY dashboard/package.json ./dashboard/package.json
COPY packages/config/package.json ./packages/config/package.json
COPY packages/contracts/package.json ./packages/contracts/package.json
COPY packages/rpc/package.json ./packages/rpc/package.json
RUN bun install --filter my-app --omit=dev \
    && rm -rf api bot storage \
    && rm -f bun.lock

FROM node:alpine AS build
WORKDIR /workspace
COPY --from=build-dependencies /workspace /workspace
COPY dashboard ./dashboard
COPY packages/config/src ./packages/config/src
COPY packages/contracts/src ./packages/contracts/src
COPY packages/rpc/src/dashboard-client.cjs ./packages/rpc/src/dashboard-client.cjs
COPY packages/rpc/src/dashboard-client.d.cts ./packages/rpc/src/dashboard-client.d.cts
COPY packages/rpc/proto ./packages/rpc/proto
ARG NEXT_PUBLIC_SITE_URL=http://localhost:3000
ARG NEXT_PUBLIC_API_URL=http://localhost:2025
ARG NEXT_PUBLIC_CDN_URL=http://localhost:5000
ARG NEXT_PUBLIC_BOT_ID
ARG NEXT_PUBLIC_SUPPORT_SERVER_URL
ENV NEXT_PUBLIC_SITE_URL=${NEXT_PUBLIC_SITE_URL}
ENV NEXT_PUBLIC_API_URL=${NEXT_PUBLIC_API_URL}
ENV NEXT_PUBLIC_CDN_URL=${NEXT_PUBLIC_CDN_URL}
ENV NEXT_PUBLIC_BOT_ID=${NEXT_PUBLIC_BOT_ID}
ENV NEXT_PUBLIC_SUPPORT_SERVER_URL=${NEXT_PUBLIC_SUPPORT_SERVER_URL}
RUN cd dashboard && \
    DASHBOARD_MODE=production \
    API_SERVER_AUTHORIZATION=build-time-placeholder \
    npm run build

FROM node:alpine
WORKDIR /workspace
COPY --from=runtime-dependencies /workspace /workspace
COPY --from=build /workspace/dashboard/.next ./dashboard/.next
COPY --from=build /workspace/dashboard/public ./dashboard/public
COPY dashboard/next.config.ts ./dashboard/next.config.ts
COPY packages/config/src ./packages/config/src
COPY packages/contracts/src ./packages/contracts/src
COPY packages/rpc/src/dashboard-client.cjs ./packages/rpc/src/dashboard-client.cjs
COPY packages/rpc/src/dashboard-client.d.cts ./packages/rpc/src/dashboard-client.d.cts
COPY packages/rpc/proto ./packages/rpc/proto
WORKDIR /workspace/dashboard
ENV NODE_ENV=production
ENV DASHBOARD_MODE=production
EXPOSE 3000
CMD ["node", "node_modules/next/dist/bin/next", "start", "-p", "3000"]
