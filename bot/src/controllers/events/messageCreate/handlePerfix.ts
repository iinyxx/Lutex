import { createCommandContext } from "@classes/commands/commandContext";
import type { BotRuntime } from "@classes/custom/botRuntime";
import config from "@config";
import ms from "@functions/javascript/time_functions/ms";
import translate from "@functions/javascript/translations/translate";
import AvailableLanguages from "@interfaces/AvailableLanguages";
import type { RunnableCommand } from "@interfaces/globalCommandsConfig";
import { ServerCommandsInterface } from "@schemas/lutex/server/server_commands.schema";
import PluginsSchema from "@schemas/lutex/server/server_plugins.schema";
import { IServerInformation } from "@schemas/lutex/server/servers.schema";
import { DiscordAPIError, GuildMember, Message, MessageFlags, TextChannel } from "discord.js";

export default async function handlePerfixCommands(runtime: BotRuntime, { command, message, server, serverCommand }: { command: RunnableCommand, message: Message, server: IServerInformation | null, serverCommand: ServerCommandsInterface | null }) {
    try {
        const { guild, channel, member } = message;
        if (!guild || !guild.id || !channel || !member || !(member instanceof GuildMember)) return;
        if (!message.guild?.available) return runtime.services.replies.reply(message, {
            content: "⚠️ I couldn't load server data. Try again later or in another server.",
            ephemeral: true
        });

        const language = server?.language as AvailableLanguages || "en"

        if (serverCommand && serverCommand.enabled === false) return;

        if (command.plugin) {
            let plugin = await PluginsSchema.findOne({ enabled: true, name: command.plugin, guildId: message.guild.id })
            if (!plugin) return runtime.services.replies.reply(message, {
                content: `> ` + translate({ to: language as AvailableLanguages, key: "interactionCreate.errors.plugin_not_enabled" }).split("{link}").join(`[${translate({ to: language, key: "utilities.link" })}](<${config.utilities.website}/${language}/dashboard/${message.guild.id}>)`),
                allowedMentions: {
                    repliedUser: false
                }
            })
        }


        const commandTime = command?.cooldown ? ms(command.cooldown) : 0
        const userTimeout = runtime.services.timeouts.checkUser(message.author.id, command.config.name)
        if (userTimeout.existed) {
            const timeDifference = commandTime - (Date.now() - (userTimeout.user?.lastTime || Date.now()))
            const timeNeeds = Math.floor((Date.now() + timeDifference) / 1000)
            if (timeDifference > 0) {
                if (userTimeout.user?.warned === false) {
                    runtime.services.timeouts.markAsWarned(message.author.id, command.config.name)
                    return runtime.services.replies.reply(message, {
                        content: `> ` + translate({ to: language, key: "utilities.timeoutMessages" }) + ` <t:${timeNeeds}:R>`,
                        flags: MessageFlags.Ephemeral
                    }).then((replied: any) => {
                        setTimeout(() => {
                            replied?.delete()
                        }, 3000)
                    })
                } else return;
            } else runtime.services.timeouts.removeWarn(message.author.id, command.config.name)
        }

        const isOwner = guild.ownerId === message.author.id;
        const currentChannelId = channel?.id;

        const memberRoles = (member as GuildMember).roles.cache;
        const commandPermissions = command.permissions ?? [];
        const hasPermission = member.permissions.has(commandPermissions);

        const {
            channels = [],
            channelsState = "disabled",
            roles = [],
            rolesState = "disabled"
        } = serverCommand || {};

        if (channels.length > 0 && !isOwner) {
            let isAllowed = false;

            if (channelsState === "enabled") {
                isAllowed = !channels.includes(currentChannelId);
            } else {
                isAllowed = channels.includes(currentChannelId);
            }

            if (!isAllowed) return;
        }

        if (roles.length > 0 && !isOwner) {
            let isAllowed = true;

            const hasRoles = serverCommand.roles.some((role: string) => memberRoles.has(role));
            if (rolesState === "enabled") {
                if (hasRoles) {
                    isAllowed = false;
                } else {
                    isAllowed = hasPermission;
                }
            } else {
                if (!hasRoles) {
                    isAllowed = hasPermission;
                }
            }

            if (!isAllowed) return;
        } else if (!isOwner && roles.length >= 0 && !hasPermission) return;

        if (command.autoReply) {
            if (message.channel instanceof TextChannel) {
                await message.channel.sendTyping();
            }
        };
        const deleteAfter = serverCommand && serverCommand.deletetime
            ? Math.min(Math.max(serverCommand.deleteafter ?? 0, 0), 60)
            : null;

        const cmdDeleteAfter = serverCommand && serverCommand.autodelete
            ? Math.min(Math.max(serverCommand.cmddeleteafter ?? 0, 0), 60)
            : null;

        if (cmdDeleteAfter) {
            setTimeout(() => {
                message.delete()
                    .catch((_err: DiscordAPIError) => { });
            }, (cmdDeleteAfter * 1000) + 100);
        }

        command.run(createCommandContext(command, message, runtime, language, deleteAfter))
        return runtime.services.timeouts.updateDate(message?.author?.id, command?.config?.name)
    } catch (err) {
        console.log(err)
    }
}
