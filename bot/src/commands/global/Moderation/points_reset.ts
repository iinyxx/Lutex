import config from "@config";
import translate from "@functions/javascript/translations/translate";
import type { CommandContext } from "@classes/commands/commandContext";
import GlobalCommandsConfig from "@interfaces/globalCommandsConfig";
import ServerPointsSchema from "@schemas/lutex/server/points/points.schema";
import { PermissionFlagsBits, ApplicationCommandOptionType, ButtonBuilder, ButtonStyle, EmbedBuilder, ActionRowBuilder } from "discord.js";

export const runner = {
    config: {
        name: "points-reset",
        description: "Reset global server points or points of specific member ",
        type: 1,
        usages: ["/points-reset", "/points-reset [member]"],
        examples: ["/points-reset", "/points-reset @youseif"],
    },
    options: [
        {
            name: "member",
            description: "The member to reset his points",
            required: false,
            type: ApplicationCommandOptionType.User,
        }
    ],
    category: "moderation",
    plugin: null,
    permissions: [PermissionFlagsBits.ModerateMembers],
    cooldown: "5s",
    ephemeralReply: false,
    autoReply: true,
    run: async function ({ guild, member, args, language, deleteAfter, reply }: CommandContext) {
        if (!guild || !member) return;
        try {
            const target = await args.getMember("member");
            if (target) {
                await ServerPointsSchema.findOneAndDelete({ user: target.id, guild: guild.id });
                const sentMessage = await reply({
                        content: translate({ to: language, key: "commands.moderation.points_reset.reset" }).split("[user]").join(`${target}`) + " :star:"
                });
                if (deleteAfter && sentMessage) {
                    setTimeout(() => {
                        if (sentMessage.deletable) sentMessage.delete().catch(() => {});
                    }, deleteAfter * 1000 + 100);
                }
                return;
            }

            const cancelButton = new ButtonBuilder()
                    .setCustomId("points_reset_cancel")
                    .setStyle(ButtonStyle.Secondary)
                    .setLabel(translate({ to: language, key: "commands.moderation.points_reset.cancel" }));

                const confirmButton = new ButtonBuilder()
                    .setCustomId("points_reset_confirm")
                    .setStyle(ButtonStyle.Danger)
                    .setLabel(translate({ to: language, key: "commands.moderation.points_reset.confirm" }));


                const embed = new EmbedBuilder()
                    .setDescription(translate({ to: language, key: "commands.moderation.points_reset.description" }))
                    .setAuthor({
                        name: guild.name,
                        iconURL: guild.iconURL({ size: 2048 }) ?? undefined
                    })
                    .setTimestamp()
                    .setFooter({
                        text: member.user.globalName ?? member.user.username,
                        iconURL: member.displayAvatarURL({ size: 2048 })
                    })
                    .setColor(config.defaultEmbedColor);

                const actionRow = new ActionRowBuilder<ButtonBuilder>()
                    .addComponents(cancelButton)
                    .addComponents(confirmButton);

            const sentMessage = await reply({ embeds: [embed], components: [actionRow] });
            if (deleteAfter && sentMessage) {
                setTimeout(() => {
                    if (sentMessage.deletable) sentMessage.delete().catch(() => {});
                }, deleteAfter * 1000 + 100);
            }
            return;
        } catch (err) {
            console.log(err);
        }
    }
} as GlobalCommandsConfig;
