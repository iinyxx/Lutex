import { CommandInteraction, InteractionEditReplyOptions, InteractionReplyOptions } from "discord.js";

export default async function handleClientInteractionReply(interaction: CommandInteraction, options: InteractionReplyOptions) {
    if (interaction.deferred || interaction.replied) {
        return interaction.editReply(options as InteractionEditReplyOptions)
    } else {
        return interaction.reply(options)
    }
}