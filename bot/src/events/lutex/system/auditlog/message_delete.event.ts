import type { BotRuntime } from "@classes/custom/botRuntime";
import config from "@config";
import "@functions/discord/embeds/sendEmbed";
import translate, { TranslationKey } from "@functions/javascript/translations/translate";
import AvailableLanguages from "@interfaces/AvailableLanguages";
import { LutexEventsConfig } from "@interfaces/LutexEvents";
import ServersSchema from "@schemas/lutex/server/servers.schema";
import { ChannelType, EmbedBuilder, TextChannel, APIEmbed } from "discord.js";

export default {
    event: "logMessageDelete",
    target: "internal",
    run: eventHandler,
} as LutexEventsConfig;

async function eventHandler(runtime: BotRuntime, message, guild, channel, _executor, log) {
    try {
        const serverConfig = await ServersSchema.findOne({ serverId: guild.id });
        const lang = (serverConfig?.language as AvailableLanguages) ?? "en";

        const embedData: APIEmbed = {
            title: `**${translate({ to: lang, key: `audit-logs.list.${log.type}.title` as TranslationKey })}**`,
            timestamp: new Date().toISOString(),
            color: log.color ? parseInt(log.color.replace("#", ""), 16) : undefined,
            thumbnail: guild.iconURL()
                ? {
                    url: guild.iconURL() as string,
                }
                : undefined,
            author:
            {
                name: message.author.globalName || message.author.username,
                icon_url: message.author.displayAvatarURL(),
                url: `https://discord.com/users/${message.author.id}`,
            },
            footer: {
                text:
                    translate({ to: lang, key: "audit-logs.title" }) +
                    " - " +
                    translate({ to: lang, key: `audit-logs.list.${log.type}.title` as TranslationKey }),
                icon_url: runtime.discord.user?.displayAvatarURL(),
            },
            fields: [
            ],
            description: `${translate({ to: lang, key: "audit-logs.actions.message_delete.channel" })}: ${message.channel}\n${translate({ to: lang, key: "audit-logs.actions.message_delete.content" })}:\n${message.content}`,
        };

        if (message.attachments.size > 0) {
            embedData.fields?.push(
                {
                    name: translate({ to: lang, key: "audit-logs.actions.message_delete.noattach" }),
                    value: `${message.attachments?.size ?? 0}`,
                    inline: true,
                },
            )
        }
        if (message.embeds.length > 0) {
            embedData.fields?.push(
                {
                    name: translate({ to: lang, key: "audit-logs.actions.message_delete.noembeds" }),
                    value: `${message.embeds.length}`,
                    inline: true,
                },
            )
        }

        const images: APIEmbed[] = [embedData];
        message.attachments.forEach((image) => {
            const embed3 = new EmbedBuilder()
                .setURL(config.utilities.website)
                .setImage(`${image.url}`)
                .toJSON();
            images.push(embed3);
        });

        const logChannel = guild.channels.cache.get(channel.id);
        if (!logChannel || logChannel.type !== ChannelType.GuildText) return;

        await (logChannel as TextChannel).send({ embeds: images }).catch((_err) => {});
    } catch (err) {
        console.error("Error handling logMessageDelete event:", err);
    }
}
