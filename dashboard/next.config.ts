import type { NextConfig } from "next";
import createNextIntlPlugin from "next-intl/plugin";
import type JavaScriptObfuscator from "javascript-obfuscator";
import fs from "fs";
import path from "path";
import { execSync } from "child_process";
import type { Compiler, WebpackPluginInstance } from "webpack";

const workspaceEnvFile = path.resolve(__dirname, "../.env");
if (fs.existsSync(workspaceEnvFile)) {
    process.loadEnvFile(workspaceEnvFile);
}

const withNextIntl = createNextIntlPlugin();
const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";
const siteHostname = new URL(siteUrl).hostname;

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

const obfuscationOptions: JavaScriptObfuscator.ObfuscatorOptions = {
    compact: true,
    controlFlowFlattening: false, // Disabled for performance
    deadCodeInjection: false, // Disabled for performance
    debugProtection: true, // Retained
    debugProtectionInterval: 15000, // Increased interval to reduce frequency
    disableConsoleOutput: true,
    identifierNamesGenerator: "mangled", // Keeps minimal obfuscation of variable names
    log: false,
    numbersToExpressions: false, // Disabled for performance
    renameGlobals: false, // Keeping global names untouched
    reservedNames: [],
    rotateStringArray: false, // Disabled to improve performance
    selfDefending: false, // Disabled to improve performance
    shuffleStringArray: false, // Disabled to improve performance
    simplify: true, // Keeps simplification for performance
    splitStrings: true, // Keeps string splitting
    splitStringsChunkLength: 4, // Small chunk size for performance
    stringArray: false, // Disabled for performance
    target: "browser",
    transformObjectKeys: false, // Disabled to improve performance
    unicodeEscapeSequence: false,
    domainLock: [siteHostname],
    sourceMap: false,
    stringArrayWrappersCount: 0, // No wrappers for better performance
    stringArrayCallsTransform: false, // Disabled to improve performance
    stringArrayCallsTransformThreshold: 0.3, // Lowered threshold for performance
    stringArrayIndexShift: false, // Disabled for performance
    stringArrayShuffle: false, // Disabled for performance
};

function obfuscateFile(filePath: string): void {
    const JavaScriptObfuscator = require("javascript-obfuscator");
    const code = fs.readFileSync(filePath, "utf8");
    const obfuscatedCode = JavaScriptObfuscator.obfuscate(
        code,
        obfuscationOptions,
    ).getObfuscatedCode();
    fs.writeFileSync(filePath, obfuscatedCode);
}

function obfuscateFolder(folderPath: string): void {
    const files = fs.readdirSync(folderPath);

    files.forEach((file) => {
        const filePath = path.join(folderPath, file);
        const stat = fs.statSync(filePath);

        if (stat.isDirectory()) {
            obfuscateFolder(filePath);
        } else if (stat.isFile() && path.extname(filePath) === ".js") {
            obfuscateFile(filePath);
        }
    });
}

function compileTypeScript(folderPath: string): void {
    try {
        execSync(`npx tsc -p ${folderPath}/tsconfig.json`, {
            stdio: "inherit",
        });
        console.log(`TypeScript files in ${folderPath} compiled successfully.`);
    } catch (error) {
        console.error(
            `Failed to compile TypeScript files in ${folderPath}:`,
            error,
        );
        process.exit(1);
    }
}

function deleteJavaScriptFiles(folderPath: string): void {
    const files = fs.readdirSync(folderPath);

    files.forEach((file) => {
        const filePath = path.join(folderPath, file);
        const stat = fs.statSync(filePath);

        if (stat.isDirectory()) {
            deleteJavaScriptFiles(filePath);
        } else if (stat.isFile() && path.extname(filePath) === ".js") {
            fs.unlinkSync(filePath);
        }
    });
}

const foldersToObfuscate: string[] = [
    path.join(__dirname, "src", "obfuscation"),
];

class PostBuildCleanupPlugin implements WebpackPluginInstance {
    apply(compiler: Compiler) {
        compiler.hooks.afterEmit.tap("PostBuildCleanupPlugin", () => {
            console.log("Build completed. Running post-build cleanup...");
            foldersToObfuscate.forEach((folder) => {
                if (fs.existsSync(folder)) {
                    deleteJavaScriptFiles(folder);
                } else {
                    console.warn(`Folder not found: ${folder}`);
                }
            });
        });
    }
}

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
    // experimental: {
    //   gzipSize: true,
    // },
    webpack: (config, { isServer }) => {
        config.resolve = {
            ...config.resolve,
            alias: {
                ...config.resolve.alias,
            },
        };

        // if (!isServer) {
        //   config.optimization.splitChunks = {
        //     ...config.optimization.splitChunks,
        //     chunks: "all",
        //     maxSize: 200000,
        //   };
        // }

        if (!isServer) {
            foldersToObfuscate.forEach((folder) => {
                if (fs.existsSync(folder)) {
                    compileTypeScript(folder);
                    obfuscateFolder(folder);
                }
            });

            config.module.rules.push({
                test: /\.ts$/,
                include: foldersToObfuscate,
                use: "ignore-loader",
            });

            config.plugins.push(new PostBuildCleanupPlugin());
        }

        return config;
    },
};

module.exports = withNextIntl(nextConfig);
