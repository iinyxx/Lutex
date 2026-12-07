import dotenv from "dotenv"
import { dirname, resolve } from "node:path"
import { fileURLToPath } from "node:url"
dotenv.config({ path: resolve(dirname(fileURLToPath(import.meta.url)), "../../.env") })
import { parseBotEnvironment } from "@lutex/config/bot";
import { ClientOptions, GatewayIntentBits, Partials } from "discord.js";
import { ClusterManagerOptions } from "discord-hybrid-sharding";


interface databaseOptions {
    link: string,
    user: string | undefined,
    pass: string | undefined
}

interface DatabaseConfig {
    lutex: databaseOptions;
}

interface BotConfig {
    token: string;
    id: string;
}

interface clusterHeartBeatConfig {
    maxMissedHeartbeats: number;
    interval: number;
}


interface utilitiesConfig {
    website: string;
    support: string;
    supportURL: string;
    commands: string;
    cdn: string;
    invite: string;
}

interface PluginsConfig {
    tickets: string;
    welcomer: string;
}

interface AppConfig {
    mode: "development" | "test" | "production";
    containerized: boolean;
    defaultEmbedColor: number;
    cluster: ClusterManagerOptions;
    sharding: {
        enabled: boolean;
    };
    database: DatabaseConfig;
    bot: BotConfig;
    clusterHeartBeat: clusterHeartBeatConfig;
    client: ClientOptions;
    utilities: utilitiesConfig;
    plugins: PluginsConfig;
    system: {
        antiRaid: {
            message: {
                msgPercentage: number;
            }
        }
    },
    emojies: {
        logo: string;
    };
}

const environment = parseBotEnvironment(process.env);
const IsContainerized = environment.containerized;
const removeTrailingSlashes = (url: string) => url.replace(/\/+$/, "");
const website = removeTrailingSlashes(
    process.env.DASHBOARD_PUBLIC_URL ??
        process.env.NEXT_PUBLIC_SITE_URL ??
        "http://localhost:3000",
);
const publicCdn = removeTrailingSlashes(
    process.env.CDN_PUBLIC_URL ??
        process.env.NEXT_PUBLIC_CDN_URL ??
        "http://localhost:5000",
);

const discordInviteUrl = new URL("https://discord.com/oauth2/authorize");
discordInviteUrl.searchParams.set("client_id", environment.clientId);
discordInviteUrl.searchParams.set("scope", "bot email identify guilds");
discordInviteUrl.searchParams.set("permissions", "8");
discordInviteUrl.searchParams.set(
    "redirect_uri",
    new URL("/en/dashboard", website).toString(),
);

const supportServerUrl =
    process.env.SUPPORT_SERVER_URL ?? "https://discord.gg/yawXm42XEX";
const config: AppConfig = {
    mode: environment.mode,
    containerized: IsContainerized,
    defaultEmbedColor: 0x663ccf,
    utilities: {
        website,
        cdn: publicCdn,
        support: supportServerUrl,
        supportURL: supportServerUrl,
        commands: "/commands",
        invite: discordInviteUrl.toString(),
    },
    plugins: {
        tickets: "tickets",
        welcomer: "welcomer"
    },
    cluster: {
        totalShards: "auto",
        shardsPerClusters: 2,
        mode: "process",
        token: environment.token,
        respawn: true,
        restarts: {
            max: 5,
            interval: 60000 * 60,
        },
        execArgv: []
    },
    sharding: {
        enabled: environment.shardingEnabled,
    },
    clusterHeartBeat: {
        interval: 1000,
        maxMissedHeartbeats: 3,
    },
    database: {
        lutex: {
            link: environment.mongoUrl,
            user: environment.mongoUser,
            pass: environment.mongoPassword,
        },
    },
    bot: {
        token: environment.token,
        id: environment.clientId,
    },
    client: {
        intents: [
            GatewayIntentBits.Guilds,
            GatewayIntentBits.GuildMessages,
            // GatewayIntentBits.GuildPresences,
            GatewayIntentBits.GuildMessageReactions,
            GatewayIntentBits.DirectMessages,
            GatewayIntentBits.MessageContent,
            GatewayIntentBits.GuildIntegrations,
            GatewayIntentBits.GuildModeration,
            GatewayIntentBits.GuildMembers,
            GatewayIntentBits.GuildInvites,
            GatewayIntentBits.GuildVoiceStates
        ],
        partials: [
            Partials.Channel,
            Partials.Message,
            Partials.User,
            Partials.GuildMember,
            Partials.Reaction,
            Partials.GuildScheduledEvent
        ],
        presence: {
            activities: [{
                name: "/help",
                type: 0
            }],
            status: 'online'
        },
        rest: {
            timeout: 30000
        },
    },
    system: {
        antiRaid: {
            message: {
                msgPercentage: 10
            }
        }
    },
    emojies: {
        logo: "<:brand_logo:1334867523308486679>"
    }
}

export default config
