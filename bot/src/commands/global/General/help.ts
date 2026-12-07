import config from "@config";
import translate from "@functions/javascript/translations/translate";
import type { CommandContext } from "@classes/commands/commandContext";
import GlobalCommandsConfig from "@interfaces/globalCommandsConfig";
import { MessageFlags } from "discord.js";

export const runner = {
    config: {
        name: "help",
        description: "Seeking help?",
        type: 1,
        usages: ["/help"],
        examples: [],
    },
    options: [],
    category: "general",
    plugin: null,
    permissions: [],
    cooldown: "0s",
    ephemeralReply: false,
    autoReply: true,
    allowInDms: true,
    run: async ({ language, deleteAfter, reply }: CommandContext) => {
        try {
            const sentMessage = await reply({
                flags: MessageFlags.Ephemeral,
                content: translate({
                    to: language,
                    key: `commands.general.help.helpTitles`
                }) +
                    "\n" +
                    translate({
                        to: language,
                        key: "commands.general.help.helpDescription"
                    }) + "\n\n" +
                    translate({
                        to: language,
                        key: "commands.general.help.helpLinksDash"
                    }) + `: ${config.utilities.website}` + "\n" +
                    translate({
                        to: language,
                        key: "commands.general.help.helpLinksCommands"
                    }) + `: ${config.utilities.website}/${language}${config.utilities.commands}` + "\n" +
                    translate({
                        to: language,
                        key: "commands.general.help.helpLinksSupport"
                    }) + `: ${config.utilities.support}`
            })
            if (deleteAfter) {
                setTimeout(() => {
                    if (!sentMessage || !sentMessage.deletable) return;
                    sentMessage.delete().catch(() => {});
                }, (deleteAfter * 1000) + 100);
            }
            return;
        } catch (err) {
            console.log(err)
        }
    }
} as GlobalCommandsConfig