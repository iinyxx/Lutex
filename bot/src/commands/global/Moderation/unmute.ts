import translate from "@functions/javascript/translations/translate";
import type { CommandContext } from "@classes/commands/commandContext";
import GlobalCommandsConfig from "@interfaces/globalCommandsConfig";
import MutedUsersModel from "@schemas/lutex/server/actions/muted_members.schema";
import { ApplicationCommandOptionType, DiscordAPIError, PermissionFlagsBits, GuildMember, Message } from "discord.js";

export const runner = {
    config: {
        name: "unmute",
        description: "Unmutes a muted member in this server",
        type: 1,
        usages: ["/unmute [member]"],
        examples: ["/unmute @.inyxx"],
    },
    options: [
        {
            name: "user",
            description: "the muted member to unmueds",
            type: ApplicationCommandOptionType.User,
            required: true
        },
    ],
    category: "moderation",
    plugin: null,
    permissions: [PermissionFlagsBits.MuteMembers],
    cooldown: "5s",
    ephemeralReply: false,
    autoReply: true,
    run: async function ({ moderation, language, deleteAfter, args, reply, guild, member, channel: _channel }: CommandContext) {
        if (!guild || !member || !(member instanceof GuildMember)) return;
        try {
            let sentMessage: Message | null = null;

            (async () => {
                const target = await args.getMember("user");

                if (!(target instanceof GuildMember) || !target) {
                    sentMessage = reply({
                        content: translate({ to: language, key: "commands.moderation.unmute.no_target" })
                    });
                    return;
                }

                if (member.user.id === target.user.id) {
                    sentMessage = reply({
                        content: translate({ to: language, key: "commands.moderation.unmute.self_unmute" })
                    });
                    return;
                }

                if (target.roles.highest.position >= member.roles.highest.position && guild.ownerId !== member.id) {
                    sentMessage = reply({
                        content: translate({ to: language, key: "commands.moderation.unmute.invalid_permissions" }).split("[user]").join(`**${member.user.globalName ?? member.user.username}**`)
                    });
                    return;
                }

                try {
                    const muteRole = guild.roles.cache.find(role => role.name === 'Muted');
                    if (!muteRole) return false;
                    const mutedData = await MutedUsersModel.findOne({ guildId: guild.id, user: member.id, type: "text" });
                    if (mutedData) mutedData.deleteOne();
                    await target.roles.remove(muteRole);
                    moderation.removeMute(guild.id, member.id);
                } catch {
                    sentMessage = reply({
                        content: translate({ to: language, key: "commands.moderation.unmute.failed" })
                    });
                    return;
                }

                sentMessage = reply({
                    content: translate({ to: language, key: "commands.moderation.unmute.unmuted" }).split("[user]").join(`${target}`)
                });
                return;
            })()

            if (deleteAfter) {
                setTimeout(() => {
                    if (!sentMessage || !sentMessage.deletable) return;
                    sentMessage.delete().catch((_err: DiscordAPIError) => { });
                }, (deleteAfter * 1000) + 100);
            }
            return;
        } catch (err) {
            console.log(err)
        }
    }
} as GlobalCommandsConfig