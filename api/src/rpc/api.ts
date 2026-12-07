import config, { sessionStore } from "@config";
import { parseCookie } from "cookie";
import { unsign } from "cookie-signature";
import { registerDashboardService } from "@lutex/rpc/dashboard-server";
import { createGuildUpdateRpcServer } from "@lutex/rpc/guild-updates";
import { discordSnowflakeSchema } from "@lutex/contracts/guild-commands";
import fetchDiscordGuild from "@functions/discord/guild/fetchGuild";
import getGuildDashboardAccess from "@functions/databases/lutex/permissions/getGuildDashboardAccess";
import { publishGuildUpdateToStreams } from "../sse/guildUpdates";

async function sessionMemberId(cookie: string): Promise<string | undefined> {
    const signed = parseCookie(cookie)[config.session.name];
    if (!signed?.startsWith("s:")) return;
    const id = unsign(signed.slice(2), config.session.secret);
    if (!id) return;
    return new Promise((resolve, reject) => {
        sessionStore.get(id, (err, session) => {
            if (err) reject(err);
            else resolve(session?.user?.id);
        });
    });
}

export const guildUpdateServer = createGuildUpdateRpcServer(
    config.bot.token,
    publishGuildUpdateToStreams,
    server => registerDashboardService(server, config.authentications.api_server, {
        async fetchGuild(guildId, cookie) {
            if (!discordSnowflakeSchema.safeParse(guildId).success) return null;
            const memberId = await sessionMemberId(cookie);
            if (!memberId) return null;
            const guild = await fetchDiscordGuild(guildId);
            if (!guild) return null;
            const { access } = await getGuildDashboardAccess({ guildId, memberId, guild });
            return access > 0 ? guild : null;
        },
        async canUpload(guildId, page, cookie) {
            if (!discordSnowflakeSchema.safeParse(guildId).success ||
                (page !== "welcomerandgoodbye" && page !== "embeds")) return false;
            const memberId = await sessionMemberId(cookie);
            if (!memberId) return false;
            const { access } = await getGuildDashboardAccess({ guildId, memberId, page });
            return access === 2;
        },
    }),
);
