import type { BotRuntime } from "@classes/custom/botRuntime";
import ms from "@functions/javascript/time_functions/ms";
import { setUTimeout } from "@functions/javascript/time_functions/unlimitedTimeout";
import BannedUsersModel from "@schemas/lutex/server/actions/banned_members.schema";
import { GuildMember } from "discord.js";

interface BanOptions {
    member: GuildMember;
    time: number;
    reason: string;
    message_time: number;
}

export async function BanUser(runtime: BotRuntime, { member, time, reason, message_time }: BanOptions): Promise<boolean> {
    const { guild } = member;
    if (!guild) return false;

    await BannedUsersModel.findOneAndDelete({ guildId: guild.id, user: member.id });

    const banTime = time === 0 ? null : Math.max(1000, Math.min(time, ms("100y")));

    try {
        await member.ban({ reason: reason, deleteMessageSeconds: message_time });
        if (banTime !== null) {
            await new BannedUsersModel({
                guildId: guild.id,
                user: member.id,
                time: banTime,
            }).save();
            const t = setUTimeout(async () => {
                runtime.events.emitEvent("GuildMemberUnban", guild.id, member.id);
            }, banTime);

            runtime.services.moderation.addBan({ id: t, user: member.id, guild: guild.id });
        }
    } catch (err) {
        return false;
    }
    return true;
}
