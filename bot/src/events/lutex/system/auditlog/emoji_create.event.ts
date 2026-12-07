import type { BotRuntime } from "@classes/custom/botRuntime";
import sendEmbedToChannel from "@functions/discord/embeds/sendEmbed";
import "@functions/discord/logs/logs.changesmessage";
import translate, { TranslationKey } from "@functions/javascript/translations/translate";
import AvailableLanguages from "@interfaces/AvailableLanguages";
import { LutexEventsConfig } from "@interfaces/LutexEvents";
import ServersSchema from "@schemas/lutex/server/servers.schema";
import { Embed } from "discord.js";
import "path/posix";

export default {
    event: "logEmojiCreate",
    target: "internal",
    run: eventHandler
} as LutexEventsConfig;

async function eventHandler(runtime: BotRuntime, auditLog, guild, channel, executor, log) {
    try {
        const serverConfig = await ServersSchema.findOne({ serverId: guild.id });
        const lang = serverConfig?.language as AvailableLanguages ?? "en";

        const { changes, targetId } = auditLog;

        const name = changes.find((z) => z.key === "name")?.new
        const id = targetId

        const embedData: Partial<Embed> = {
            title: `**${translate({ to: lang, key: `audit-logs.list.${log.type}.title` as TranslationKey })}**`,
            timestamp: new Date().toISOString(),
            color: log.color ? parseInt(log.color.replace("#", ""), 16) : null,
            thumbnail: guild.iconURL() ? {
                url: guild.iconURL() as string
            } : undefined,
            author: log.executor && executor?.user
                ? {
                    name: executor.user.globalName || executor.user.username,
                    iconURL: executor.user.displayAvatarURL(),
                    url: `https://discord.com/users/${executor.user.id}`,
                }
                : null,
            footer: {
                text: translate({ to: lang, key: "audit-logs.title" }) + " - " + translate({ to: lang, key: `audit-logs.list.${log.type}.title` as TranslationKey }),
                iconURL: runtime.discord.user?.displayAvatarURL()
            },
            fields: [
                {
                    name: translate({ to: lang, key: "audit-logs.actions.emoji_create.emoji" }),
                    value: `<:${name}:${id}>`,
                    inline: true
                },
                {
                    name: translate({ to: lang, key: "audit-logs.actions.emoji_create.name" }),
                    value: `${name}`,
                    inline: true
                },
                {
                    name: translate({ to: lang, key: "audit-logs.actions.emoji_create.id" }),
                    value: `${id}`,
                    inline: true
                },
            ]
        };

        const data = {
            embed: embedData,
        };

        await sendEmbedToChannel(runtime, channel.id, data);
    } catch (err) {
        console.log(err)
    }
}
