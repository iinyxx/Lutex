import translate from "@functions/javascript/translations/translate";
import GlobalButtons from "@interfaces/globalButtons";
import ServerMembersXpModel from "@schemas/lutex/server/messages/members_xp.schema";
import { GuildMember, MessageFlags, PermissionFlagsBits } from "discord.js";

export default {
    id: "xp-reset-but",
    cooldown: "3s",
    run: async function ({ client: _client, interaction, language }: GlobalButtons) {
        try {
            const { guild, member } = interaction;
            if (!guild || !member || !(member instanceof GuildMember)) return;

            const type = interaction.customId.split("_")[1]
            const user = interaction.customId.split("_")[2]

            if (user !== member.id) return interaction.reply({
                content: translate({ to: language, key: "commands.leveling.xp_reset.not_allowed" }),
                flags: MessageFlags.Ephemeral
            })

            if (!member.permissions.has(PermissionFlagsBits.ModerateMembers)) return interaction.reply({
                content: translate({ to: language, key: "commands.leveling.xp_reset.not_allowed" }),
                flags: MessageFlags.Ephemeral
            })

            if (!["text", "voice"].includes(type)) return interaction.message.edit({
                content: translate({ to: language, key: "commands.leveling.xp_reset.invalid_type" }).split("[types]").join(`\`\`text\`\` | \`\`voice\`\``),
                embeds: [],
                components: []
            })

            const reseting = await ServerMembersXpModel.updateMany({ guildId: guild.id }, { [type]: 0 })

            await interaction.deferUpdate()
            await interaction.message.edit({
                content: translate({ to: language, key: "commands.leveling.xp_reset.reset_server" }).split("[count]").join(reseting.modifiedCount.toString()),
                embeds: [],
                components: []
            })
        } catch (err) {
            console.log(err)
        }
    }
}