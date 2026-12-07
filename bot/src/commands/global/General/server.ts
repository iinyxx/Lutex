import config from "@config";
import translate from "@functions/javascript/translations/translate";
import type { CommandContext } from "@classes/commands/commandContext";
import GlobalCommandsConfig from "@interfaces/globalCommandsConfig";
import { ChannelType, EmbedBuilder } from "discord.js";

export const runner = {
    config: {
        name: "server",
        description: "Get information about the server",
        type: 1,
        usages: ["/server"],
        examples: [],
    },
    options: [],
    category: "general",
    plugin: null,
    permissions: [],
    cooldown: "3s",
    ephemeralReply: false,
    autoReply: true,
    run: async function ({ client, guild, language, deleteAfter, reply }: CommandContext) {
        if (!guild) return;
        try {
            const embed = new EmbedBuilder()
                .setAuthor({ name: guild.name, iconURL: guild.iconURL({ size: 2048 }) ?? undefined })
                .setImage(guild.bannerURL({ size: 2048 }))
                .setThumbnail(client.user.avatarURL({ size: 2048 }))
                .setColor(config.defaultEmbedColor)
                .setFields([
                    {
                        name: translate({ to: language, key: "commands.general.server.full_name" }),
                        value: guild.name,
                        inline: true
                    },
                    {
                        name: translate({ to: language, key: "commands.general.server.identification" }),
                        value: guild.id,
                        inline: true
                    },
                    {
                        name: translate({ to: language, key: "commands.general.server.roles" }),
                        value: `${guild.roles.cache.size}`,
                        inline: true
                    },
                    {
                        name: translate({ to: language, key: "commands.general.server.channels" }),
                        value: `${guild.channels.cache.size}`,
                        inline: true
                    },
                    {
                        name: translate({ to: language, key: "commands.general.server.created" }),
                        value: `<t:${Math.round(guild.joinedTimestamp / 1000)}>`,
                        inline: true
                    },
                    {
                        name: translate({ to: language, key: "commands.general.server.member_count" }),
                        value: `${guild.memberCount.toString()}`,
                        inline: true
                    },
                    {
                        name: translate({ to: language, key: "commands.general.server.bots_count" }),
                        value: `${guild.members.cache.filter((member) => member.user.bot).size}`,
                        inline: true
                    },
                    {
                        name: translate({ to: language, key: "commands.general.server.verification_level" }),
                        value: `${guild.verificationLevel}`,
                        inline: true
                    },
                    {
                        name: translate({ to: language, key: "commands.general.server.boosts_count" }),
                        value: `${guild.premiumSubscriptionCount}`,
                        inline: true
                    },
                    {
                        name: translate({ to: language, key: "commands.general.server.emoji_count" }),
                        value: `${guild.emojis.cache.size}`,
                        inline: true
                    },
                    {
                        name: translate({ to: language, key: "commands.general.server.sticker_count" }),
                        value: `${guild.stickers.cache.size}`,
                        inline: true
                    },
                    {
                        name: translate({ to: language, key: "commands.general.server.owner" }),
                        value: `<@${guild.ownerId}>`,
                        inline: true
                    },
                    {
                        name: `${translate({ to: language, key: "commands.general.server.channels" })}[${guild.channels.cache.size}]`,
                        value: `${guild.channels.cache.filter(channel => channel.type === ChannelType.GuildText).size} ${translate({ to: language, key: "commands.general.server.text_channels" })}\n${guild.channels.cache.filter(m => m.type == ChannelType.GuildVoice).size} ${translate({ to: language, key: "commands.general.server.voice_channels" })}`,
                        inline: true
                    },
                    {
                        name: translate({ to: language, key: "commands.general.server.description" }),
                        value: guild.description ?? translate({ to: language, key: "commands.general.server.no_description" }),
                        inline: true
                    },

                ]);

            const sentMessage = await reply({ embeds: [embed] });

            if (deleteAfter && sentMessage) {
                setTimeout(() => {
                    if (!sentMessage || !sentMessage.deletable) return;
                    sentMessage.delete().catch(() => { });
                }, (deleteAfter * 1000) + 100);
            }
            return;
        } catch (err) {
            console.log(err);
        }
    }
} as GlobalCommandsConfig;
