import type { BotRuntime } from "@classes/custom/botRuntime";
import sendEmbedToChannel from "@functions/discord/embeds/sendEmbed";
import translate, { TranslationKey } from "@functions/javascript/translations/translate";
import AvailableLanguages from "@interfaces/AvailableLanguages";
import { LutexEventsConfig } from "@interfaces/LutexEvents";
import ServersSchema from "@schemas/lutex/server/servers.schema";
import { AuditLogEvent, Embed } from "discord.js";

export default {
    event: "logBulkDelete",
    target: "internal",
    run: eventHandler,
} as LutexEventsConfig;

async function eventHandler(runtime: BotRuntime, auditLog, guild, channel, executor, log) {
    try {
        const serverConfig = await ServersSchema.findOne({ serverId: guild.id });
        const lang = (serverConfig?.language as AvailableLanguages) ?? "en";

        const count =
            auditLog.action === AuditLogEvent.MessageBulkDelete &&
                auditLog.extra !== null &&
                typeof auditLog.extra === "object" &&
                "count" in auditLog.extra
                ? auditLog.extra.count
                : 0;

        const embedData: Partial<Embed> = {
            title: `**${translate({ to: lang, key: `audit-logs.list.${log.type}.title` as TranslationKey })}**`,
            timestamp: new Date().toISOString(),
            color: log.color ? parseInt(log.color.replace("#", ""), 16) : null,
            thumbnail: guild.iconURL()
                ? {
                    url: guild.iconURL() as string,
                }
                : undefined,
            author:
                log.executor && executor?.user
                    ? {
                        name: executor.user.globalName || executor.user.username,
                        iconURL: executor.user.displayAvatarURL(),
                        url: `https://discord.com/users/${executor.user.id}`,
                    }
                    : null,
            footer: {
                text:
                    translate({ to: lang, key: "audit-logs.title" }) +
                    " - " +
                    translate({ to: lang, key: `audit-logs.list.${log.type}.title` as TranslationKey }),
                iconURL: runtime.discord.user?.displayAvatarURL(),
            },
            fields: [
                {
                    name: translate({ to: lang, key: "audit-logs.actions.message_bulk_delete.channel" }),
                    value: `<#${auditLog.targetId}>`,
                    inline: true,
                },
                {
                    name: translate({ to: lang, key: "audit-logs.actions.message_bulk_delete.number" }),
                    value: `${count}`,
                    inline: true,
                },
            ],
        };

        const data = {
            embed: embedData,
        };

        await sendEmbedToChannel(runtime, channel.id, data);
    } catch (err) {
        console.error("Error in logBulkDelete:", err);
    }
}
