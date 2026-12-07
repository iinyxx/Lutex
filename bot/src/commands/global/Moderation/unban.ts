import "@config";
import translate from "@functions/javascript/translations/translate";
import type { CommandContext } from "@classes/commands/commandContext";
import GlobalCommandsConfig from "@interfaces/globalCommandsConfig";
import { ApplicationCommandOptionType, PermissionFlagsBits, Message, DiscordAPIError } from "discord.js";

export const runner = {
    config: {
        name: "unban",
        description: "Unban banned user",
        type: 1,
        usages: ["/unban [userid]"],
        examples: ["/unban 589989048005689366"],
    },
    options: [
        {
            name: "user",
            description: "the user id to unban",
            type: ApplicationCommandOptionType.String,
            required: true
        }
    ],
    category: "moderation",
    plugin: null,
    permissions: [PermissionFlagsBits.BanMembers],
    cooldown: "5s",
    ephemeralReply: false,
    autoReply: true,
    run: async function ({ client, guild, args, language, deleteAfter, reply }: CommandContext) {
        if (!guild) return;
        try {
            let sentMessage: Message | null = null;

            (async () => {
                const target = args.getString("user");

                if (!target) {
                    sentMessage = await reply({
                        content: translate({ to: language, key: "commands.moderation.unban.no_target" })
                    });
                    return;
                }

                let member = undefined
                try {
                    member = await client.users.fetch(target as string)
                } catch {
                    sentMessage = await reply({
                        content: translate({ to: language, key: "commands.moderation.unban.invalid_user" })
                    });
                    return;
                }
                if (!member) {
                    sentMessage = await reply({
                        content: translate({ to: language, key: "commands.moderation.unban.invalid_user" })
                    });
                    return;
                }

                try {
                    await guild.bans.remove(target as string)
                } catch (err) {
                    sentMessage = await reply({
                        content: translate({ to: language, key: "commands.moderation.unban.failed" }).split("[user]").join(`**@${member.username}**`)
                    });
                    return;
                }
                sentMessage = await reply({
                    content: ":white_check_mark: " + translate({ to: language, key: "commands.moderation.unban.unbanned" }).split("[user]").join(`**@${member.username}**`)
                });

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
