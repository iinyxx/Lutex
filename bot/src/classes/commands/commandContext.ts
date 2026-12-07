import type { BotRuntime } from "@classes/custom/botRuntime";
import getMember from "@functions/discord/commands/getMember";
import getRole from "@functions/discord/commands/getRole";
import getChannel from "@functions/discord/commands/getChannel";
import type AvailableLanguages from "@interfaces/AvailableLanguages";
import type GlobalCommandsConfig from "@interfaces/globalCommandsConfig";
import {
    type ChatInputCommandInteraction,
    GuildMember,
    Message,
    type InteractionReplyOptions,
    type MessagePayload,
    type MessageReplyOptions,
} from "discord.js";

export function createCommandContext(
    command: GlobalCommandsConfig,
    interaction: ChatInputCommandInteraction | Message,
    runtime: BotRuntime,
    language: AvailableLanguages,
    deleteAfter: number | null,
) {
    const args = interaction instanceof Message ? {
        getMember: (name: string) => getMember({ message: interaction, options: command, name }),
        getRole: (name: string) => getRole({ message: interaction, options: command, name }),
        getChannel: (name: string, type: import("discord.js").ChannelType) => getChannel({ message: interaction, options: command, name, type }),
        getString(name: string) {
            const index = command.options.findIndex(option => option.name === name);
            if (index < 0) return null;
            const words = interaction.content.split(" ").filter(Boolean).slice(1);
            if (index === command.options.length - 1) {
                const precedingOption = command.options[index - 1];
                const precedingValueIsDuration = precedingOption?.name === "time"
                    && /^\d+(?:ms|s|m|h|d|w|mo|y)$/i.test(words[index - 1] ?? "");
                const startIndex = index > 0
                    && precedingOption?.required === false
                    && !precedingValueIsDuration
                    ? index - 1
                    : index;
                return words.slice(startIndex).join(" ") || null;
            }
            return words[index] ?? null;
        },
        getInteger(name: string) {
            const optionIndex = command.options.findIndex(option => option.name === name);
            if (optionIndex < 0) return null;
            const words = interaction.content.split(" ").filter(Boolean).slice(1);
            const value = words[optionIndex] ?? (
                optionIndex > 0 && command.options[optionIndex - 1].required === false
                    ? words[optionIndex - 1]
                    : undefined
            );
            if (value === undefined) return null;
            const parsed = Number.parseInt(value, 10);
            return Number.isNaN(parsed) ? null : parsed;
        },
    } : {
        async getMember(name: string) {
            const member = interaction.options.getMember(name);
            return member instanceof GuildMember ? member : null;
        },
        getRole(name: string) {
            const role = interaction.options.getRole(name);
            return role ? interaction.guild?.roles.cache.get(role.id) ?? null : null;
        },
        getChannel(name: string) {
            const channel = interaction.options.getChannel(name);
            return channel ? interaction.guild?.channels.cache.get(channel.id) ?? null : null;
        },
        getString: (name: string) => interaction.options.getString(name),
        getInteger: (name: string) => interaction.options.getInteger(name),
    };

    return {
        client: runtime.discord,
        runtime,
        moderation: runtime.services.moderation,
        language, deleteAfter, args,
        invocationId: interaction.id,
        caller: interaction instanceof Message ? interaction.author : interaction.user,
        member: interaction.member instanceof GuildMember ? interaction.member : null,
        guild: interaction.guild,
        channel: interaction.channel,
        createdTimestamp: interaction.createdTimestamp,
        reply: (options: InteractionReplyOptions | MessageReplyOptions | MessagePayload): any =>
            runtime.services.replies.reply(interaction, options),
    };
}

export type CommandContext = ReturnType<typeof createCommandContext>;
