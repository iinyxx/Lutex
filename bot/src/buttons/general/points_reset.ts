import { extractDiscordIdFromImage } from "@functions/discord/utils";
import translate from "@functions/javascript/translations/translate";
import GlobalButtons from "@interfaces/globalButtons";
import ServerPointsSchema from "@schemas/lutex/server/points/points.schema";
import { GuildMember, MessageFlags } from "discord.js";

export default {
    id: "points_reset",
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

        if (commandOwner !== interaction.user.id) return interaction.reply({ flags: MessageFlags.Ephemeral, content: translate({ to: language, key: "commands.moderation.points_reset.not_same" }) })

        const type = interaction.customId.split("_")[2]
        if (type === "cancel") {
            return interaction.message.delete().catch(() => { })
        }

        if (type === "confirm") {
            const deleted = await ServerPointsSchema.deleteMany({ guild: guild.id })

            await interaction.deferUpdate()
            await interaction.message.edit({
                embeds: [],
                content: translate({ to: language, key: "commands.moderation.points_reset.global_reset" }).split("[count]").join(deleted.deletedCount.toString()),
                components: []
            })
        }
    }
}