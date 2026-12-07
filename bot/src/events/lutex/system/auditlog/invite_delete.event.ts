import type { BotRuntime } from "@classes/custom/botRuntime";
import sendEmbedToChannel from "@functions/discord/embeds/sendEmbed";
import "@functions/discord/logs/logs.changesmessage";
import translate, { TranslationKey } from "@functions/javascript/translations/translate";
import AvailableLanguages from "@interfaces/AvailableLanguages";
import { LutexEventsConfig } from "@interfaces/LutexEvents";
import ServersSchema from "@schemas/lutex/server/servers.schema";
import { Embed, Invite } from "discord.js";

export default {
    event: "logInviteDelete",
    target: "internal",
    run: eventHandler
} as LutexEventsConfig;

async function eventHandler(runtime: BotRuntime, auditLog, guild, channel, executor, log) {
    try {
        const serverConfig = await ServersSchema.findOne({ serverId: guild.id });
        const lang = serverConfig?.language as AvailableLanguages ?? "en";

        const { target } = auditLog;

        if (!(target instanceof Invite)) return;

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
                    name: translate({ to: lang, key: "audit-logs.actions.invite_create.code" }),
                    value: target.code,
                    inline: true
                },
                {
                    name: translate({ to: lang, key: "audit-logs.actions.invite_create.channel" }),
                    value: `${target.channel}`,
                    inline: true
                },
                {
                    name: translate({ to: lang, key: "audit-logs.actions.invite_create.maxUses" }),
                    value: `${target.maxUses}`,
                    inline: true
                },
                {
                    name: translate({ to: lang, key: "audit-logs.actions.invite_create.maxAge" }),
                    value: `${target.maxAge}`,
                    inline: true
                },
                {
                    name: translate({ to: lang, key: "audit-logs.actions.invite_create.temporary" }),
                    value: `${target.temporary}`,
                    inline: true
                },
                {
                    name: translate({ to: lang, key: "audit-logs.actions.invite_create.inviter" }),
                    value: `${target.inviter}`,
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
