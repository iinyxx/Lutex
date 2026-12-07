import type { BotRuntime } from "@classes/custom/botRuntime";
import sendEmbedToChannel from "@functions/discord/embeds/sendEmbed";
import "@functions/discord/logs/logs.changesmessage";
import translate, { TranslationKey } from "@functions/javascript/translations/translate";
import AvailableLanguages from "@interfaces/AvailableLanguages";
import { LutexEventsConfig } from "@interfaces/LutexEvents";
import ServersSchema from "@schemas/lutex/server/servers.schema";
import { Embed, User } from "discord.js";

export default {
    event: "logBotAdd",
    target: "internal",
    run: eventHandler
} as LutexEventsConfig;

async function eventHandler(runtime: BotRuntime, auditLog, guild, channel, _executor, log) {
    try {
        const serverConfig = await ServersSchema.findOne({ serverId: guild.id });
        const lang = serverConfig?.language as AvailableLanguages ?? "en";

        const { target, executor } = auditLog

        if (!(executor instanceof User) || !(target instanceof User)) return

        const embedData: Partial<Embed> = {
            title: `**${translate({ to: lang, key: `audit-logs.list.${log.type}.title` as TranslationKey })}**`,
            timestamp: new Date().toISOString(),
            color: log.color ? parseInt(log.color.replace("#", ""), 16) : null,
            thumbnail: guild.iconURL() ? {
                url: guild.iconURL() as string
            } : undefined,
            author: log.executor && executor
                ? {
                    name: executor.globalName || executor.username,
                    iconURL: executor.displayAvatarURL(),
                    url: `https://discord.com/users/${executor.id}`,
                }
                : null,
            footer: {
                text: translate({ to: lang, key: "audit-logs.title" }) + " - " + translate({ to: lang, key: `audit-logs.list.${log.type}.title` as TranslationKey }),
                iconURL: runtime.discord.user?.displayAvatarURL()
            },
            fields: [
                {
                    name: translate({ to: lang, key: "audit-logs.actions.bot_add.bot" }),
                    value: `${target}`,
                    inline: true
                },
                {
                    name: translate({ to: lang, key: "audit-logs.actions.bot_add.added_by" }),
                    value: `${executor}`,
                    inline: true
                }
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
