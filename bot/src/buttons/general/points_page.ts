import config from "@config";
import translate from "@functions/javascript/translations/translate";
import GlobalButtons from "@interfaces/globalButtons";
import ServerPointsSchema from "@schemas/lutex/server/points/points.schema";
import { ActionRowBuilder, ButtonBuilder, ButtonStyle, EmbedBuilder, GuildMember } from "discord.js";

export default {
    id: "points_page",
    cooldown: "3s",
    run: async function ({ client: _client, interaction, language }: GlobalButtons) {
        try {

            const { guild, member } = interaction;
            if (!guild || !member || !(member instanceof GuildMember)) return;

            let page = parseInt(interaction.customId.split("_")[2])

            const totalMembers = await ServerPointsSchema.countDocuments({ guild: guild.id });
            const totalPages = Math.ceil(totalMembers / 10);
            page = Math.max(1, Math.min(page, totalPages));

            const list = await ServerPointsSchema.find({ guild: guild.id })
                .sort({ points: -1 })
                .skip((page - 1) * 10)
                .limit(10);


            const nextButton = new ButtonBuilder()
                .setCustomId(`points_page_${page + 1}`)
                .setStyle(ButtonStyle.Secondary)
                .setEmoji("⏩");

            const beforeButton = new ButtonBuilder()
                .setCustomId(`points_page_${page - 1}`)
                .setStyle(ButtonStyle.Secondary)
                .setEmoji("⏪");

            const startingRank = page === 1 ? 1 : (page - 1) * 10 + 1;
            const embed = new EmbedBuilder()
                .setTitle(translate({ to: language, key: "commands.moderation.points.title" }) + ` ${page}/${totalPages}`)
                .setThumbnail(guild.iconURL({ size: 2048 }))
                .setDescription(
                    list.map((user, index) =>
                        `**#${startingRank + index}** <@${user.user}> | ${user.points}`
                    ).join("\n")
                )
                .setTimestamp()
                .setFooter({
                    text: member.user.globalName ?? member.user.username,
                    iconURL: member.displayAvatarURL({ size: 2048 })
                })
                .setColor(config.defaultEmbedColor);

            const msgOptions = {
                embeds: [embed],
                components: [] as ActionRowBuilder<ButtonBuilder>[]
            }

            const actionRow = new ActionRowBuilder<ButtonBuilder>();
            let hasButtons = false;

            if (page > 1) {
                actionRow.addComponents(beforeButton);
                hasButtons = true;
            }
            if (totalPages > page) {
                actionRow.addComponents(nextButton);
                hasButtons = true;
            }

            if (hasButtons) {
                msgOptions.components.push(actionRow);
            }

            interaction.message.edit(msgOptions).catch(() => { });
        } catch (err) {
            interaction.message.edit({
                content: translate({ to: language, key: "commands.moderation.points.failed" })
            }).catch(() => { })
        }
    }
}