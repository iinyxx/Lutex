import type { BotRuntime } from "@classes/custom/botRuntime";
import sendEmbedToChannel from "@functions/discord/embeds/sendEmbed";
import translate, { TranslationKey } from "@functions/javascript/translations/translate";
import AvailableLanguages from "@interfaces/AvailableLanguages";
import { LutexEventsConfig } from "@interfaces/LutexEvents";
import ServersSchema from "@schemas/lutex/server/servers.schema";
import { ChannelType, Embed } from "discord.js";

export default {
    event: "logChannelCreate",
    target: "internal",
    run: eventHandler
} as LutexEventsConfig;

async function eventHandler(runtime: BotRuntime, auditLog, guild, channel, executor, log) {
    try {
        const serverConfig = await ServersSchema.findOne({ serverId: guild.id });
        const lang = serverConfig?.language as AvailableLanguages ?? "en";

        const createdChannel = await guild.channels.cache.get(auditLog?.targetId ?? "");

        const channelTypeIcon = (() => {
            switch (createdChannel?.type) {
                case ChannelType.GuildText:
                    return ":hash:";
                case ChannelType.GuildVoice:
                    return ":speaker:";
                case ChannelType.GuildAnnouncement:
                    return ":loudspeaker:";
                case ChannelType.GuildCategory:
                    return ":file_folder:";
                case ChannelType.GuildForum:
                    return ":speech_balloon:";
                default:
                    return "";
            }
        })();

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
                    name: `${channelTypeIcon} ${translate({ to: lang, key: "audit-logs.global.channel.name" })}`,
                    value: createdChannel?.id ? `<#${createdChannel.id}>` : translate({ to: lang, key: "audit-logs.global.channel.unknown" }),
                    inline: true
                },
                {
                    name: ":id:" + " " + translate({ to: lang, key: "audit-logs.global.channel.id" }),
                    value: createdChannel?.id ?? translate({ to: lang, key: "audit-logs.global.channel.unknown" }),
                    inline: true
                }
            ]
        };

        if (createdChannel?.type !== ChannelType.GuildCategory) {
            embedData.fields?.push(
                {
                    name: ":file_folder:" + " " + translate({ to: lang, key: "audit-logs.global.channel.parent" }),
                    value: createdChannel?.parent?.name ?? translate({ to: lang, key: "audit-logs.global.channel.unknown" }),
                    inline: true
                },
                {
                    name: ":file_folder::id:" + " " + translate({ to: lang, key: "audit-logs.global.channel.parentId" }),
                    value: createdChannel?.parent?.id ?? translate({ to: lang, key: "audit-logs.global.channel.unknown" }),
                    inline: true
                }
            );
        }

        embedData.fields?.push(
            {
                name: ":grey_question:" + " " + translate({ to: lang, key: "audit-logs.global.channel.type" }),
                value: translate({ to: lang, key: `audit-logs.global.channel.types.${createdChannel?.type}` as TranslationKey }),
                inline: true
            }
        );

        const data = {
            embed: embedData,
        };

        await sendEmbedToChannel(runtime, channel.id, data);
    } catch (err) {
        console.log(err)
    }
}
