import type { BotRuntime } from "@classes/custom/botRuntime";
import sendEmbedToChannel from "@functions/discord/embeds/sendEmbed";
import getPermissionNames from "@functions/discord/permissions/getPermissionsNames";
import translate, { TranslationKey } from "@functions/javascript/translations/translate";
import AvailableLanguages from "@interfaces/AvailableLanguages";
import { LutexEventsConfig } from "@interfaces/LutexEvents";
import ServersSchema from "@schemas/lutex/server/servers.schema";
import { ChannelFlagsBitField, ChannelType, Embed, GuildChannel } from "discord.js";

interface CustomPermissionOverwrite {
    id: string;
    deny: string;
    allow: string;
    type: number;  // Type 0 for user, 1 for role
}

interface CustomGuildChannel extends GuildChannel {
    permission_overwrites: CustomPermissionOverwrite[];
    id: string;
    name: string;
    type: number;
    nsfw: boolean;
    rate_limit_per_user: number;
    flags: ChannelFlagsBitField;
}

export default {
    event: "logChannelDelete",
    target: "internal",
    run: eventHandler
} as LutexEventsConfig;

async function eventHandler(runtime: BotRuntime, auditLog, guild, channel, executor, log) {
try {
    const target = auditLog.target as CustomGuildChannel;

    if (!(target && 'id' in target && 'type' in target && "name" in target)) return;

    const serverConfig = await ServersSchema.findOne({ serverId: guild.id });
    const lang = serverConfig?.language as AvailableLanguages ?? "en";

    const channelTypeIcon = (() => {
        switch (target.type) {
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
                value: target?.id ? `${target.name}` : translate({ to: lang, key: "audit-logs.global.channel.unknown" }),
                inline: true
            },
            {
                name: ":id:" + " " + translate({ to: lang, key: "audit-logs.global.channel.id" }),
                value: target?.id ?? translate({ to: lang, key: "audit-logs.global.channel.unknown" }),
                inline: true
            },
            {
                name: ":grey_question:" + " " + translate({ to: lang, key: "audit-logs.global.channel.type" }),
                value: translate({ to: lang, key: `audit-logs.global.channel.types.${target?.type}` as TranslationKey }),
                inline: true
            }
        ]
    };

    if (target.permission_overwrites && target.permission_overwrites.length > 0) {
        embedData.fields?.push(
            {
                name: translate({ to: lang, key: "audit-logs.global.channel.perms.title" }),
                value: translate({ to: lang, key: "audit-logs.global.channel.perms.desc" }) + ": " + target.permission_overwrites.length,
                inline: false
            }
        );
        target.permission_overwrites.forEach((perms: CustomPermissionOverwrite) => {
            const allowPermissions = getPermissionNames(parseFloat(perms.allow)).length > 0 ? `${translate({ to: lang, key: "audit-logs.global.channel.perms.allow" })}: ${getPermissionNames(parseFloat(perms.allow))}` : "";
            const denyPermissions = getPermissionNames(parseFloat(perms.deny)).length > 0 ? `${translate({ to: lang, key: "audit-logs.global.channel.perms.deny" })}: ${getPermissionNames(parseFloat(perms.deny))}` : "";
            const permissions = [allowPermissions, denyPermissions].filter(Boolean).join("\n");

            embedData.fields?.push({
                name: "",
                value: `<${perms.type === 1 ? "@" : "@&"}${perms.id}>\n${permissions}`,
                inline: true
            });
        });
    }

    const data = {
        embed: embedData,
    };

    await sendEmbedToChannel(runtime, channel.id, data);
} catch (err) {
    console.log(err)
}
}
