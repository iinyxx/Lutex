import config from "@config";
import { extractDiscordIdFromImage } from "@functions/discord/utils";
import translate from "@functions/javascript/translations/translate";
import GlobalButtons from "@interfaces/globalButtons";
import ServerWarningsModel from "@schemas/lutex/server/actions/warnings.schema";
import { ActionRowBuilder, ButtonBuilder, ButtonStyle, EmbedBuilder, GuildMember, MessageFlags } from "discord.js";

export default {
    id: "warnings_page",
    cooldown: "3s",
    run: async function ({ client: _client, interaction, language }: GlobalButtons) {
        const { guild, member } = interaction;
        if (!guild || !member || !(member instanceof GuildMember)) return;

        let commandOwner = interaction.message.interactionMetadata?.user.id
        const referenceMessage = await interaction.channel?.messages.fetch(interaction.message.reference?.messageId ?? "").catch(() => { })
        if (!commandOwner) {
            const idFromImage = extractDiscordIdFromImage(`${interaction.message.embeds[0].footer?.iconURL}`)
            const searchResult = idFromImage ? idFromImage : (await guild.members.search({ query: interaction.message.embeds[0].footer?.text ?? "" })).first()?.id;
            commandOwner = referenceMessage ? referenceMessage.author?.id : searchResult;
        }

        if (commandOwner !== member.user.id) {
            return interaction.reply({ flags: MessageFlags.Ephemeral, content: translate({ to: language, key: "commands.moderation.warnings.not_same_user" }) })
        }
        let page = parseInt(interaction.customId.split("_")[2])
        const target = interaction.customId.split("_")[3]

        let totalWarnings = 0;
        if (target) {
            totalWarnings = await ServerWarningsModel.countDocuments({ guild: guild.id, to: target });
        } else {
            totalWarnings = await ServerWarningsModel.countDocuments({ guild: guild.id });
        }

        const totalPages = Math.ceil(totalWarnings / 10);
        page = Math.max(1, Math.min(page, totalPages));

        let list;
        if (target) {
            list = await ServerWarningsModel.find({ guild: guild.id, to: target })
                .skip((page - 1) * 10)
                .limit(10);
        } else {
            list = await ServerWarningsModel.find({ guild: guild.id })
                .skip((page - 1) * 10)
                .limit(10);
        }

        const nextButton = new ButtonBuilder()
            .setCustomId(`warnings_page_${page + 1}${target ? `_${target}` : ""}`)
            .setStyle(ButtonStyle.Secondary)
            .setEmoji("⏩");

        const beforeButton = new ButtonBuilder()
            .setCustomId(`warnings_page_${page - 1}${target ? `_${target}` : ""}`)
            .setStyle(ButtonStyle.Secondary)
            .setEmoji("⏪");

        const embed = new EmbedBuilder()
            .setTitle(translate({ to: language, key: "commands.moderation.warnings.title" }) + ` ${page}/${totalPages}`)
            .setThumbnail(guild.iconURL({ size: 2048 }))
            .setDescription(
                list.map((user: any) => {
                    const time = new Date(user.date).getTime()
                    return `**#${user.id}** :stopwatch: <t:${Math.floor(time / 1000)}>\n${translate({ to: language, key: "commands.moderation.warnings.by" })}: <@${user.from}>\n${translate({ to: language, key: "commands.moderation.warnings.to" })}: <@${user.to}>\n\`\`\`${user.reason}\`\`\``
                }).join(`\n`)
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

        await interaction.deferUpdate()
        interaction.message.edit(msgOptions);
    }
}