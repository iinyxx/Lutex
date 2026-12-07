import AutoModSchema from "@schemas/lutex/server/server_automod.schema";
import PluginsSchema from "@schemas/lutex/server/server_plugins.schema";
import BadwordsController from "@controllers/system/automod/bad_words_controller";
import { Message } from "discord.js";
import CheckDuplicatedText from "./DuplicatedText.handler";
import CheckDuplicatedMessage from "./DuplicatedMessage.handler";
import CheckDiscordInvites from "./discord_invites.handler";
import ServersSchema from "@schemas/lutex/server/servers.schema";
import AvailableLanguages from "@interfaces/AvailableLanguages";
import CheckAutomodLinks from "./links.handler";
import CapsChecker from "./SpammedCaps.handler";
import EmojiSpamAutoMod from "./SpammedEmoji.handler";
import MentionsSpam from "./spammedMention.handler";
import LongMessages from "./LongMessages.handler";
import type { BotRuntime } from "@classes/custom/botRuntime";

export default async function AutomodHandler(runtime: BotRuntime, message: Message) {

    const { guild, author, member } = message
    if (!guild || !author || !member) return;
    if(member.id === guild.ownerId) return;

    const serverPlugin = await PluginsSchema.findOne({ guildId: guild.id, name: "automod", enabled: true })
    if (!serverPlugin) return;

    const serverAutomod = await AutoModSchema.findOne({ guildId: guild.id })
    if (!serverAutomod) return;

    const serverLanguage = await ServersSchema.findOne({ serverId: guild.id })
    const lang = serverLanguage?.language as AvailableLanguages ?? "en"

    if (serverAutomod.badwords.enabled) BadwordsController({ runtime, settings: serverAutomod.badwords, message, lang })

    if (serverAutomod.duplicated_text.enabled) CheckDuplicatedText({ runtime, settings: serverAutomod.duplicated_text, message, lang })

    if (serverAutomod.repeated_message.enabled) CheckDuplicatedMessage({ runtime, settings: serverAutomod.repeated_message, message, lang })

    if (serverAutomod.discord_invites.enabled) CheckDiscordInvites({ runtime, settings: serverAutomod.discord_invites, message, lang })

    if (serverAutomod.links.enabled) CheckAutomodLinks({ runtime, settings: serverAutomod.links, message, lang })

    if (serverAutomod.spammed_caps.enabled) CapsChecker({ runtime, settings: serverAutomod.spammed_caps, message, lang })

    if (serverAutomod.spammed_emoji.enabled) EmojiSpamAutoMod({ runtime, settings: serverAutomod.spammed_emoji, message, lang })

    if (serverAutomod.mass_mention.enabled) MentionsSpam({ runtime, settings: serverAutomod.mass_mention, message, lang })

    if (serverAutomod.long_messages.enabled) LongMessages({ runtime, settings: serverAutomod.long_messages, message, lang })

}
