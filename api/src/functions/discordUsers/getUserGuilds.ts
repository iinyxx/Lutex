import { sleep } from "@functions/javascript/utilities";
import axios from "axios";
import { Request } from "express";
import { refreshToken } from "@functions/auth/Auth";
import { setUserSession } from "@functions/session/SetUserSession";
import { redisClient } from "@server";
import config from "@config";
import getGuildDashboardAccess from "@functions/databases/lutex/permissions/getGuildDashboardAccess";
import fetchDiscordGuild from "@functions/discord/guild/fetchGuild";
import type { APIGuild } from "discord-api-types/v10";
import hasPermission from "@functions/discord/hasPermissions";

interface functionInterface {
    access_token: string;
    refresh_token?: string;
    req?: Request;
    id: string;
}

type UserGuild = APIGuild & { isInGuild: boolean };

export async function getUserGuilds({ access_token, req, refresh_token, id }: functionInterface): Promise<{ ok: boolean, guilds: UserGuild[] | null }> {
    try {
        const redisGuildsCacheKey = config.redis.guildsCache.structure.split("{id}").join(id);
        const guildsCacheExpires = config.redis.guildsCache.expires;

        const guildResponse = await axios.get('https://discord.com/api/users/@me/guilds?with_counts=true', {
            headers: {
                Authorization: `Bearer ${access_token}`
            }
        }).catch((error) => error.response);

        if (guildResponse?.status !== 200) {
            if (guildResponse?.status === 429) {
                let guildsCached = await redisClient.get(redisGuildsCacheKey);
                if (guildsCached) {
                    return {
                        ok: true,
                        guilds: JSON.parse(guildsCached)
                    };
                } else {
                    await sleep(guildResponse?.data?.retry_after * 1000);
                    return await getUserGuilds({ access_token, req, refresh_token, id });
                    // return { ok: false, guilds: null };
                }
            }

            else if (guildResponse?.status === 401 && req && refresh_token) {
                let { ok, data } = await refreshToken({ refresh_token });
                if (!ok || !data) return { ok: false, guilds: null };
                let newSession = await setUserSession({ data, req });
                return await getUserGuilds({ access_token: newSession.session?.access_token as string, id });
            }

            else if (guildResponse?.status === 401 && (!req || !refresh_token)) {
                return { ok: false, guilds: null };
            }

            return { ok: false, guilds: null };
        }


        const userGuilds: APIGuild[] = guildResponse.data;
        const canManageGuild = (guild: APIGuild) =>
            guild.owner ||
            hasPermission(["ADMINISTRATOR"], BigInt(guild.permissions ?? "0")) ||
            hasPermission(["MANAGE_GUILD"], BigInt(guild.permissions ?? "0"));
        const manageableGuilds = userGuilds.filter(canManageGuild);
        const roleAccessCandidates = userGuilds.filter(
            (guild) => !canManageGuild(guild),
        );
        const roleAccessibleGuilds: APIGuild[] = [];

        for (let offset = 0; offset < roleAccessCandidates.length; offset += 8) {
            const batch = roleAccessCandidates.slice(offset, offset + 8);
            const accessChecks = await Promise.all(batch.map(async (guild) => {
                try {
                    const { access } = await getGuildDashboardAccess({
                        guildId: guild.id,
                        memberId: id,
                    });
                    return access > 0 ? guild : null;
                } catch {
                    return null;
                }
            }));

            roleAccessibleGuilds.push(
                ...accessChecks.filter((guild): guild is APIGuild => guild !== null),
            );
        }

        const manageableGuildsWithStatus = await Promise.all(
            manageableGuilds.map(async (guild) => {
                const fetchedGuild = await fetchDiscordGuild(guild.id);
                return {
                    isInGuild: fetchedGuild !== null,
                    ...guild,
                };
            })
        );
        const roleAccessibleGuildsWithStatus = roleAccessibleGuilds.map(
            (guild) => ({ ...guild, isInGuild: true }),
        );
        const guildsUpdated = [
            ...manageableGuildsWithStatus,
            ...roleAccessibleGuildsWithStatus,
        ];
        await redisClient.setex(redisGuildsCacheKey, guildsCacheExpires, JSON.stringify(guildsUpdated));
        return {
            ok: true,
            guilds: guildsUpdated
        };

    } catch (err) {
        console.error("Unexpected error:", err);
        return {
            ok: false,
            guilds: null
        };
    }
}
