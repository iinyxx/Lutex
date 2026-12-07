import * as translateModule from "@functions/javascript/translations/translate";
const translate = translateModule.default;

import type { CommandContext } from "@classes/commands/commandContext";
import GlobalCommandsConfig from "@interfaces/globalCommandsConfig";
import ServerWarningsModel from "@schemas/lutex/server/actions/warnings.schema";
import { DiscordAPIError, PermissionFlagsBits, Message, ApplicationCommandOptionType } from "discord.js";

export const runner = {
    config: {
        name: "warnings-remove",
        description: "Remove all warnings from server/user",
        type: 1,
        usages: ["/warnings-remove [user id/id/all]"],
        examples: ["/warnings-remove 589989048005689366", "/warnings-remove all", "/warnings-remove 30"],
    },
    options: [
        {
            name: "type",
            description: "Use user id or warn id or type all to remove all warnings in server",
            required: true,
            type: ApplicationCommandOptionType.String
        }
    ],
    category: "moderation",
    plugin: null,
    permissions: [PermissionFlagsBits.ModerateMembers],
    cooldown: "5s",
    ephemeralReply: false,
    autoReply: true,
    run: async function ({ client: _client, language, deleteAfter, args, reply, guild, member: _member, channel: _channel }: CommandContext) {
        if (!guild) return;
        try {
            let sentMessage: Message | null = null;

            (async () => {

                let id = args.getString("type");

                if (id === "all") {
                    const deleted = await ServerWarningsModel.deleteMany({ guild: guild.id })
                    sentMessage = reply({
                        content: translate({ to: language, key: "commands.moderation.warn-remove.removed" }).split("[number]").join(deleted.deletedCount.toString())
                    });
                    return;
                }

                const deleted = await ServerWarningsModel.deleteMany({ guild: guild.id, $or: [{ to: String(id) }, { id: String(id) }] } as any)
                sentMessage = await reply({
                    content: translate({ to: language, key: "commands.moderation.warn-remove.removed" }).split("[number]").join(deleted.deletedCount.toString())
                });
                return;
            })();

            if (deleteAfter) {
                setTimeout(() => {
                    if (!sentMessage || !sentMessage.deletable) return;
                    sentMessage.delete().catch((_err: DiscordAPIError) => { });
                }, (deleteAfter * 1000) + 100);
            }
            return;
        } catch (err) {
            console.log(err);
        }
    }
} as GlobalCommandsConfig;
