import config from "@config";
import translate from "@functions/javascript/translations/translate";
import GlobalButtons from "@interfaces/globalButtons";
import { getLeaderboard } from "@functions/databases/lutex/leaderboard";
import { ActionRowBuilder, ButtonBuilder, ButtonStyle, EmbedBuilder, GuildMember, MessageFlags } from "discord.js";

export default {
    id: "lvl-page",
    cooldown: "3s",
    run: async function ({ client: _client, interaction, language }: GlobalButtons) {
        try {
            const { guild, member } = interaction;
            if (!guild || !member || !(member instanceof GuildMember)) return;
            let page = parseInt(interaction.customId.split("_")[1])
            const time = parseInt(interaction.customId.split("_")[2])
            const type = interaction.customId.split("_")[3]

            const embed = new EmbedBuilder()
                .setAuthor({
                    name: guild.name,
                    iconURL: guild.iconURL({ size: 2048 }) ?? undefined
                })
                .setThumbnail(guild.iconURL({ size: 2048 }))
                .setTimestamp()
                .setColor(config.defaultEmbedColor)
                .setFooter({
                    text: member.user.globalName ?? member.user.username,
                    iconURL: member.user.displayAvatarURL({ size: 2048 })
                })

            const leaderboard = await getLeaderboard(guild.id, time, String(type), page);
            page = leaderboard.page;
            const { totalPages, sections } = leaderboard;
            if (!sections.length) {
                await interaction.reply({ flags: MessageFlags.Ephemeral, content: translate({ to: language, key: "commands.leveling.top.no_record" }) });
                return;
            }
            const single = type === "text" || type === "voice";
            embed.setTitle(":sparkles: " + translate({ to: language, key: "commands.leveling.top.title" }) + (single ? ` ${page}/${totalPages}` : ""));
            const xpLabel = translate({ to: language, key: "commands.leveling.top.xp" });
            for (const { activity, rows, totalPages: sectionPages } of sections) {
                const label = translate({ to: language, key: `commands.leveling.top.${activity}` });
                const icon = activity === "text" ? ":speech_balloon:" : ":microphone2:";
                embed.addFields({
                    name: `${label} ${icon}` + (single ? "" : ` (${page}/${sectionPages})`),
                    value: rows.map(row => `**#${row.rank}** | <@${row.user}> ${xpLabel}: ${row.xp}`).join("\n"),
                    inline: true,
                });
            }

            const nextButton = new ButtonBuilder()
                .setCustomId(`lvl-page_${page + 1}_${time}_${type}`)
                .setStyle(ButtonStyle.Secondary)
                .setEmoji("⏩");

            const beforeButton = new ButtonBuilder()
                .setCustomId(`lvl-page_${page - 1}_${time}_${type}`)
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
            interaction.message.edit(msgOptions).catch(() => { });
        } catch (err) {
        }
    }
}
