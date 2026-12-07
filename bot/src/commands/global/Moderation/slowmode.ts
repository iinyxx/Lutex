import ms from "@functions/javascript/time_functions/ms";
import formatDuration from "@functions/javascript/time_functions/msToTimeString";
import translate from "@functions/javascript/translations/translate";
import type { CommandContext } from "@classes/commands/commandContext";
import GlobalCommandsConfig from "@interfaces/globalCommandsConfig";
import { PermissionFlagsBits, ApplicationCommandOptionType, TextChannel } from "discord.js";


export const runner = {
    config: {
        name: "slowmode",
        description: "Change channels slowmode",
        type: 1,
        usages: ["/slowmode [time]"],
        examples: ["/slowmode 10m"],
    },
    options: [
        {
            name: "duration",
            description: "The time selected for the slowmode",
            type: ApplicationCommandOptionType.String,
            required: true
        }
    ],
    category: "moderation",
    plugin: null,
    permissions: [PermissionFlagsBits.ManageChannels],
    cooldown: "5s",
    ephemeralReply: false,
    autoReply: true,
    run: async function ({ channel, args, language, deleteAfter, reply }: CommandContext) {
        if (!channel?.isTextBased()) return;
        try {
            let time = ms(args.getString("duration") ?? "") ?? 0;
            if (time > ms("6h")) time = ms("6h");
            try {
                await (channel as TextChannel).setRateLimitPerUser(Math.floor(time / 1000));
            } catch {
                await reply({ content: translate({ to: language, key: "commands.moderation.slowmode.failed" }) });
                return;
            }

            if (time <= 0) {
                await reply({ content: translate({ to: language, key: "commands.moderation.slowmode.reset" }) });
                return;
            }
            const sentMessage = await reply({
                content: translate({ to: language, key: "commands.moderation.slowmode.set" })
                    .split("[time]").join(formatDuration(time)),
            });
            if (deleteAfter && sentMessage) setTimeout(() => {
                if (sentMessage.deletable) sentMessage.delete().catch(() => {});
            }, deleteAfter * 1000 + 100);
        } catch (err) {
            console.log(err);
        }
    }
} as GlobalCommandsConfig;
