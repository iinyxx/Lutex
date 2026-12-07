import type { BotRuntime } from "@classes/custom/botRuntime";
import sendEmbedToChannel from "@functions/discord/embeds/sendEmbed";
import "@functions/discord/logs/logs.changesmessage";
import translate, { TranslationKey } from "@functions/javascript/translations/translate";
import AvailableLanguages from "@interfaces/AvailableLanguages";
import { LutexEventsConfig } from "@interfaces/LutexEvents";
import ServersSchema from "@schemas/lutex/server/servers.schema";
import { Embed } from "discord.js";

export default {
    event: "logVcSwitch",
    target: "internal",
    run: eventHandler
} as LutexEventsConfig;

async function eventHandler(runtime: BotRuntime, data, guild, channel, executor, log) {
    try {
        const serverConfig = await ServersSchema.findOne({ serverId: guild.id });
        const lang = serverConfig?.language as AvailableLanguages ?? "en";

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
                    name: translate({ to: lang, key: "audit-logs.actions.member_vc_move.user" }),
                    value: `${data.user}`,
                    inline: true
                },
                {
                    name: translate({ to: lang, key: "audit-logs.actions.member_vc_move.oldChannel" }),
                    value: `${data.oldChannel}`,
                    inline: true
                },
                {
                    name: translate({ to: lang, key: "audit-logs.actions.member_vc_move.newChannel" }),
                    value: `${data.newChannel}`,
                    inline: true
                },
            ]
        };

        const dataToSend = {
            embed: embedData,
        };

        await sendEmbedToChannel(runtime, channel.id, dataToSend);
    } catch (err) {
        console.log(err)
    }
}
