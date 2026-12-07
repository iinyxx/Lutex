import config from "@config";
import translate from "@functions/javascript/translations/translate";
import type { CommandContext } from "@classes/commands/commandContext";
import GlobalCommandsConfig from "@interfaces/globalCommandsConfig";
import { ApplicationCommandOptionType, EmbedBuilder } from "discord.js";

export const runner = {
    config: {
        name: "banner",
        description: "view your or others banner image",
        type: 1,
        usages: ["/banner", "/banner [user]"],
        examples: ["/banner", "/banner @youseif"],
    },
    options: [
        {
            name: "user",
            description: "the user to view their banner",
            type: ApplicationCommandOptionType.User,
            required: false
        }
    ],
    category: "general",
    plugin: null,
    permissions: [],
    cooldown: "0s",
    ephemeralReply: false,
    autoReply: true,
    run: async function ({ client, guild, args, member: callerMember, language, deleteAfter, reply }: CommandContext) {
        if (!guild) return;
        try {
            const member = (await args.getMember("user")) ?? callerMember;
            if (!member) return;

            let user = member.user;

            user = await client.users.fetch(user.id, { force: true })

            const bannerURL = user.bannerURL({ size: 2048 });

            let sentMessage;
            if (!bannerURL) {
                sentMessage = await reply({ content: `${user?.globalName ?? user.username} ` + translate({ to: language, key: "commands.general.banner.no_banner" }) });
            } else {
                const embed = new EmbedBuilder()
                    .setAuthor({ name: user.username, url: bannerURL })
                    .setImage(bannerURL)
                    .setColor(config.defaultEmbedColor);

                sentMessage = await reply({ embeds: [embed] });
            }

            if (deleteAfter && sentMessage) {
                setTimeout(() => {
                    if (!sentMessage || !sentMessage.deletable) return;
                    sentMessage.delete().catch(() => { });
                }, (deleteAfter * 1000) + 100);
            }
            return;
        } catch (err) {
            console.log(err);
        }
    }
} as GlobalCommandsConfig;
