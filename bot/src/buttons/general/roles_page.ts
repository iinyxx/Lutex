import config from "@config";
import translate from "@functions/javascript/translations/translate";
import GlobalButtons from "@interfaces/globalButtons";
import { ActionRowBuilder, ButtonBuilder, ButtonStyle, EmbedBuilder, GuildMember } from "discord.js";

export default {
    id: "roles_page",
    cooldown: "3s",
    run: async function ({ client: _client, interaction, language }: GlobalButtons) {
        try {
            const { guild, member } = interaction;
            if (!guild || !member || !(member instanceof GuildMember)) return;
            let page = parseInt(interaction.customId.split("_")[2])

            const roles = guild.roles.cache.sort((a, b) => b.position - a.position).toJSON().slice((page - 1) * 10, page * 10);
            const totalPages = Math.ceil(guild.roles.cache.size / 10);
            page = Math.max(1, Math.min(page, totalPages));

            const startingRank = page === 1 ? 1 : (page - 1) * 10 + 1;
            const membersString = `${translate({ to: language, key: "commands.moderation.roles.members" })}`
            const embed = new EmbedBuilder()
                .setTitle(translate({ to: language, key: "commands.moderation.roles.title" }) + ` ${page}/${totalPages}`)
                .setThumbnail(guild.iconURL({ size: 2048 }))
                .setDescription(
                    roles.map((role, index) => {
                        return `- **#${startingRank + index}** <@&${role.id}> | ${role.members.size} ${membersString} | #${(role.color).toString(16).toUpperCase().padStart(6, '0')}`
                    }).join(`\n`)
                )
                .setTimestamp()
                .setFooter({
                    text: member.user.globalName ?? member.user.username,
                    iconURL: member.displayAvatarURL({ size: 2048 })
                })
                .setColor(config.defaultEmbedColor);

            const nextButton = new ButtonBuilder()
                .setCustomId(`roles_page_${page + 1}`)
                .setStyle(ButtonStyle.Secondary)
                .setEmoji("⏩");

            const beforeButton = new ButtonBuilder()
                .setCustomId(`roles_page_${page - 1}`)
                .setStyle(ButtonStyle.Secondary)
                .setEmoji("⏪");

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

            await interaction.deferUpdate()
            await interaction.message.edit(msgOptions);
        } catch (err) {

        }
    }
}