import type { BotRuntime } from "@classes/custom/botRuntime";
import sendEmbedToChannel from "@functions/discord/embeds/sendEmbed";
import translate, { TranslationKey } from "@functions/javascript/translations/translate";
import AvailableLanguages from "@interfaces/AvailableLanguages";
import { LutexEventsConfig } from "@interfaces/LutexEvents";
import ServersSchema from "@schemas/lutex/server/servers.schema";
import { ChannelType, Embed, TextChannel } from "discord.js";

export default {
    event: "logMessagePin",
    target: "internal",
    run: eventHandler,
} as LutexEventsConfig;

async function eventHandler(runtime: BotRuntime, auditLog, guild, channel, executor, log) {
    try {
        const serverConfig = await ServersSchema.findOne({ serverId: guild.id });
        const lang = (serverConfig?.language as AvailableLanguages) ?? "en";

        // Safely access the extra property
        if (!auditLog.extra || !("channel" in auditLog.extra) || !("messageId" in auditLog.extra)) {
            console.error("Audit log extra data is invalid or missing required properties.");
            return;
        }

        const { channel: auditChannel, messageId } = auditLog.extra;

        // Fetch the message to get its author
        const targetChannel = guild.channels.cache.get(auditChannel.id) as TextChannel;
        if (!targetChannel || targetChannel.type !== ChannelType.GuildText) {
            console.error("Target channel is not a text channel.");
            return;
        }

        const message = await targetChannel.messages.fetch(messageId).catch(() => null);
        if (!message) {
            console.error("Pinned message could not be fetched.");
            return;
        }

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
                    name: translate({ to: lang, key: "audit-logs.actions.message_pin.message" }),
                    value: `[${translate({ to: lang, key: "audit-logs.actions.message_pin.link" })}](https://discord.com/channels/${guild.id}/${auditChannel.id}/${messageId})`,
                    inline: true,
                },
                {
                    name: translate({ to: lang, key: "audit-logs.actions.message_pin.channel" }),
                    value: `<#${auditChannel.id}>`,
                    inline: true,
                },
                {
                    name: translate({ to: lang, key: "audit-logs.actions.message_pin.by" }),
                    value: `${message.author}`,
                    inline: true,
                },
            ],
        };

        const data = {
            embed: embedData,
        };

        await sendEmbedToChannel(runtime, channel.id, data);
    } catch (err) {
        console.error("Error in logMessagePin:", err);
    }
}
