import botSettingsSchema from "@schemas/lutex/bot_settings_schema";

export default async function botInformations() {
    return await botSettingsSchema.findOne({})
}