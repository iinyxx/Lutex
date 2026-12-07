import GlobalButtons from "@interfaces/globalButtons";
import UsersSettingsSchema from "@schemas/lutex/user/user_settings.schema";
import config from "@config";
import { MessageFlags } from "discord.js";

export default {
  id: "disable_lvlupnotification",
  cooldown: "10s",
  allowInDms: true,
  run: async function ({
    client: _client,
    interaction,
    language: _language,
  }: GlobalButtons) {
    await interaction.deferReply({ flags: MessageFlags.Ephemeral });
    const userData = await UsersSettingsSchema.findOneAndUpdate(
      { user: interaction.user.id },
      { $set: { levelup: false } },
      { upsert: true, returnDocument: "before", projection: { levelup: 1 } },
    );

    try {
      await interaction.message.edit({ components: [] });
    } catch {}
    if (userData && userData.levelup === false)
      return interaction.editReply({
        content: "Leveling up notifications were already disabled!",
      });

      return interaction.editReply({
        content: `Leveling up notifications has been disabled, Feel free to enable it anytime from the [dashboard](<${config.utilities.website}/dashboard/settings>)`
      })
  },
};
