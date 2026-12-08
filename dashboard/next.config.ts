import type { NextConfig } from "next";
import createNextIntlPlugin from "next-intl/plugin";
import fs from "fs";
import path from "path";

const workspaceEnvFile = path.resolve(__dirname, "../.env");
if (fs.existsSync(workspaceEnvFile)) {
    process.loadEnvFile(workspaceEnvFile);
}

const withNextIntl = createNextIntlPlugin();
const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";

function remoteImagePattern(value: string | undefined) {
    if (!value) return undefined;

    const url = new URL(value);
    if (url.protocol !== "http:" && url.protocol !== "https:") return undefined;

    return {
        protocol: url.protocol.slice(0, -1) as "http" | "https",
        hostname: url.hostname,
        ...(url.port ? { port: url.port } : {}),
        pathname: "/**",
    };
}

const configuredImagePatterns = [
    remoteImagePattern(siteUrl),
    remoteImagePattern(process.env.NEXT_PUBLIC_CDN_URL),
].filter((pattern) => pattern !== undefined);

const nextConfig: NextConfig = {
    env: {
        NEXT_PUBLIC_BOT_ID:
            process.env.NEXT_PUBLIC_BOT_ID ?? process.env.BOT_ID ?? "",
        NEXT_PUBLIC_SUPPORT_SERVER_URL:
            process.env.NEXT_PUBLIC_SUPPORT_SERVER_URL ??
            process.env.SUPPORT_SERVER_URL ??
            "https://discord.gg/yawXm42XEX",
    },
    serverExternalPackages: ["@lutex/rpc"],
    transpilePackages: ["@lutex/config", "@lutex/contracts"],
    images: {
        remotePatterns: [
            {
                protocol: "https",
                hostname: "cdn.discordapp.com",
                pathname: "/**",
            },
            {
                protocol: "https",
                hostname: "images-ext-1.discordapp.net",
                pathname: "/**",
            },
            ...configuredImagePatterns,
        ],
    },
    headers: async () => [
        {
            source: "/:all*(svg|jpg|png|webp|avif|woff2)",
            headers: [
                {
                    key: "Cache-Control",
                    value: "public, max-age=31536000, immutable",
                },
            ],
        },
    ],
};

module.exports = withNextIntl(nextConfig);
