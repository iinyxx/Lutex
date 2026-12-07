import FetchMessages from "@functions/discord/messages/fetchMessages";
import translate from "@functions/javascript/translations/translate";
import { sleep } from "@functions/javascript/utils";
import type { CommandContext } from "@classes/commands/commandContext";
import GlobalCommandsConfig from "@interfaces/globalCommandsConfig";
import { ApplicationCommandOptionType, GuildTextBasedChannel, PermissionFlagsBits } from "discord.js";

function getDecimalPoints(number: string): number {
    const numberString = number.toString();
    const parts = numberString.split('.');
    return parts.length > 1 ? parseInt(parseFloat(parts[1]).toFixed(2)) : 0;
}

function getHundreds(number: number): number[] {
    if (number < 100) {
        return [number];
    }
    const Hundreds = number / 100
    const numberOfHundreds = parseInt(`${Hundreds}`)
    const MissingTenths = getDecimalPoints(`${Hundreds}`)
    const arrOfNumbers = Array.from({ length: numberOfHundreds }, () => 100);
    if (MissingTenths > 0) {
        arrOfNumbers.unshift(MissingTenths);
    }
    return arrOfNumbers
}

export const runner = {
    config: {
        name: "clear",
        description: "Bulk delete messages in the channel",
        type: 1,
        usages: ["/clear","/clear [number]"],
        examples: ["/clear", "/clear 500"],
    },
    options: [
        {
            name: "messages",
            description: "the number of messages to clear",
            type: ApplicationCommandOptionType.Integer,
            required: false
        },
    ],
    category: "moderation",
    plugin: null,
    permissions: [PermissionFlagsBits.ManageMessages],
    cooldown: "5s",
    ephemeralReply: false,
    autoReply: true,
    run: async function ({ channel, args, language, deleteAfter, reply, invocationId }: CommandContext) {
        if (!channel?.isTextBased() || !("bulkDelete" in channel)) return;
        try {
            const targetChannel = channel as GuildTextBasedChannel;
            let count = args.getInteger("messages") ?? 100;
            if (count > 800) count = 800;
            const batches = getHundreds(count);
            let progress = await reply({
                content: translate({ to: language, key: "commands.moderation.clear.clearing" }),
            });
            let cleared = 0;

            for (let index = 0; index < batches.length; index++) {
                try {
                    const messages = await FetchMessages(targetChannel, {
                        length: batches[index],
                        filter: message => message.id !== progress?.id && message.id !== invocationId,
                    });
                    if (!messages.length) break;
                    cleared += (await targetChannel.bulkDelete(messages)).size;
                } catch {
                    break;
                }
                if (index + 1 < batches.length) await sleep(3000);
            }

            const content = `\`\`\`py\n${translate({ to: language, key: "commands.moderation.clear.cleared" }).split("[number]").join(`${cleared}`)}\n\`\`\``;
            if (progress) {
                progress = await progress.edit({ content }).catch(() => progress);
            } else {
                progress = await targetChannel.send({ content }).catch(() => null);
            }
            if (deleteAfter && progress) setTimeout(() => {
                if (progress.deletable) progress.delete().catch(() => {});
            }, deleteAfter * 1000 + 100);
        } catch (err) {
            console.log(err);
        }
    }
} as GlobalCommandsConfig;
