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

export default async function memberVoiceMuteHandler(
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

        const memberMutedSchema = await MutedUsersModel.findOne({
            guildId: guild.id,
            user: member.id,
            type: "voice"
        });

        if (!memberMutedSchema) {
            await member.voice.setMute(true)

            if (muteTime === null) return { existed: false, success: true };
            const t = setUTimeout(async () => {
                runtime.events.emitEvent("guildMemberUnmute", guild.id, member.id, "voice");
            }, muteTime);
            runtime.services.moderation.addMute({ id: t, guild: guild.id, user: member.id });

            await MutedUsersModel.create({
                guildId: guild.id,
                user: member.id,
                type: "voice",
                time: muteTime,
                by,
                reason
            });
            return { existed: false, success: true };
        } else {
            await member.voice.setMute(true)
            if (muteTime === null) return { existed: true, success: true };
            const t = setUTimeout(async () => {
                runtime.events.emitEvent("guildMemberUnmute", guild.id, member.id, "voice");
            }, muteTime);
            runtime.services.moderation.addMute({ id: t, guild: guild.id, user: member.id });

            memberMutedSchema.time += muteTime;
            await memberMutedSchema.save();
            return { existed: true, success: false };
        }
    } catch (err) {
        console.log(err)
        return { existed: false, success: false };
    }

}
