import config from "@config";
import translate from "@functions/javascript/translations/translate";
import type { CommandContext } from "@classes/commands/commandContext";
import GlobalCommandsConfig from "@interfaces/globalCommandsConfig";
import MutedUsersModel from "@schemas/lutex/server/actions/muted_members.schema";
import { ApplicationCommandOptionType, EmbedBuilder, PermissionFlagsBits } from "discord.js";

export const runner = {
    config: {
        name: "mute-check",
        description: "Check user mute status",
        type: 1,
        usages: ["/mute-check [member]"],
        examples: ["/mute-check @youseif"],
    },
    options: [
        {
            name: "user",
            description: "the user to mute",
            type: ApplicationCommandOptionType.User,
            required: true
        }
    ],
    category: "moderation",
    plugin: null,
    permissions: [PermissionFlagsBits.MuteMembers],
    cooldown: "5s",
    ephemeralReply: false,
    autoReply: true,
    run: async function ({ client: _client, guild, member, args, language, deleteAfter, reply }: CommandContext) {
        if (!guild || !member) return;
        try {
            const respond = async (options: Parameters<typeof reply>[0]) => {
                const sentMessage = await reply(options);
                if (deleteAfter && sentMessage) {
                    setTimeout(() => {
                        if (sentMessage.deletable) sentMessage.delete().catch(() => {});
                    }, deleteAfter * 1000 + 100);
                }
                return sentMessage;
            };
            const target = await args.getMember("user");
            if (!target) {
                await respond({
                        content: translate({ to: language, key: "commands.moderation.mute.no_target" })
                    });
                return;
            }

            if ((guild.members.me?.roles.highest.position ?? 0) <= target.roles.highest.position || !target.kickable) {
                    await respond({
                        content: translate({ to: language, key: "commands.moderation.mute.self_invalid_permissions" })
                    });
                return;
            }

            if (target.roles.highest.position >= member.roles.highest.position && guild.ownerId !== member.id) {
                    await respond({
                        content: translate({ to: language, key: "commands.moderation.mute.invalid_permissions" })
                    });
                return;
            }

            const mutedFromRole = target.roles.cache.find(role => role.name === "Muted");
                if (!mutedFromRole) {
                    await respond({
                        content: translate({ to: language, key: "commands.moderation.mute-check.not_muted" }).split("[user]").join(target.toString())
                    });
                return;
            }

            const mutedSchemas = await MutedUsersModel.find({ guildId: guild.id, user: target.id });

                const embed = new EmbedBuilder()
                    .setTitle(translate({ to: language, key: "commands.moderation.mute-check.title" }))
                    .setColor(config.defaultEmbedColor)
                    .setAuthor({
                        name: target.user.globalName ?? target.user.username,
                        iconURL: target.user.displayAvatarURL({ size: 2048 })
                    })
                    .setThumbnail(guild.iconURL({ size: 2048 }));

                mutedSchemas.forEach(mutedSchema => {
                    const remainingTime = mutedSchema ? mutedSchema.time - (Date.now() - mutedSchema.date) : 0;

                    const RemainintTime = remainingTime > 0
                        ? `<t:${Math.floor((Date.now() + remainingTime) / 1000)}:R> (<t:${Math.floor((Date.now() + remainingTime) / 1000)}>)`
                        : translate({ to: language, key: "commands.moderation.mute-check.unlimited" });

                    embed.addFields([
                        {
                            name: translate({ to: language, key: "commands.moderation.mute-check.type" }),
                            value: mutedSchema ? `${mutedSchema.type}` : translate({ to: language, key: "commands.moderation.mute-check.unknown" }),
                            inline: true
                        },
                        {
                            name: translate({ to: language, key: "commands.moderation.mute-check.user" }),
                            value: mutedSchema ? `<@${mutedSchema?.by}>` : translate({ to: language, key: "commands.moderation.mute-check.unknown" }),
                            inline: true
                        },
                        {
                            name: translate({ to: language, key: "commands.moderation.mute-check.time" }),
                            value: RemainintTime,
                            inline: true
                        },
                        {
                            name: translate({ to: language, key: "commands.moderation.mute-check.reason" }),
                            value: mutedSchema ? `${mutedSchema?.reason} ` : translate({ to: language, key: "commands.moderation.mute-check.unknown" }),
                            inline: false
                        }
                    ]);
                });

            await respond({ embeds: [embed] });
            return;
        } catch (err) {
            console.log(err);
        }
    }
} as GlobalCommandsConfig;
