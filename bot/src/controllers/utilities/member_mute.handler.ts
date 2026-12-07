import type { BotRuntime } from "@classes/custom/botRuntime";
import { setUTimeout } from "@functions/javascript/time_functions/unlimitedTimeout";
import MutedUsersModel from "@schemas/lutex/server/actions/muted_members.schema";
import { GuildMember } from "discord.js";

interface MuteOptions {
    member: GuildMember;
    muteTime: number | null;
    reason: string;
    by: string | null;
}

export default async function memberMuteHandler(
    runtime: BotRuntime,
    {
        member,
        muteTime,
        reason,
        by
    }: MuteOptions
): Promise<{ existed: boolean, success: boolean }> {
    try {

        const { guild } = member;

        let muteRole = guild.roles.cache.find(role => role.name === 'Muted');
        if (!muteRole) {
            try {
                muteRole = await guild.roles.create({
                    name: 'Muted',
                    permissions: []
                });
                guild.channels.cache.forEach(async channel => {
                    if (channel.isSendable() && 'permissionOverwrites' in channel) {
                        if (muteRole) {
                            await channel.permissionOverwrites.edit(muteRole, {
                                SendMessages: false,
                                AddReactions: false,
                                CreatePublicThreads: false,
                                CreatePrivateThreads: false,
                                SendMessagesInThreads: false,
                            });
                        }
                    }
                });
            } catch (error) {
                console.error(error);
                return { existed: false, success: false };
            }
        }

        const memberMutedSchema = await MutedUsersModel.findOne({
            guildId: guild.id,
            user: member.id,
            type: "text"
        });
        if (!memberMutedSchema) {
            await member.roles.add(muteRole);

            if (muteTime === null) return { existed: false, success: true };
            const t = setUTimeout(async () => {
                runtime.events.emitEvent("guildMemberUnmute", guild.id, member.id, "text");
            }, muteTime);
            runtime.services.moderation.addMute({ id: t, guild: guild.id, user: member.id });

            MutedUsersModel.create({
                guildId: guild.id,
                user: member.id,
                time: muteTime,
                reason: reason,
                by: by
            })
            return { existed: false, success: true };
        } else {
            await member.roles.add(muteRole);

            if (muteTime === null) return { existed: true, success: true };
            const t = setUTimeout(async () => {
                runtime.events.emitEvent("guildMemberUnmute", guild.id, member.id, "text");
            }, muteTime);
            runtime.services.moderation.addMute({ id: t, guild: guild.id, user: member.id });

            memberMutedSchema.time += muteTime;
            await memberMutedSchema.save();
            return { existed: true, success: true };
        }

    } catch (error) {
        console.error(error);
    }
    return { existed: false, success: false };
}
