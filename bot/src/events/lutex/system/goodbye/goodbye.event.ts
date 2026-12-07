import type { BotRuntime } from "@classes/custom/botRuntime";
import getMemberInviteInformation from "@functions/discord/invites/memberInviteInfo";
import { replaceKeys } from "@functions/javascript/utils";
import { LutexEventsConfig } from "@interfaces/LutexEvents";
import inviteModel from "@schemas/lutex/server/server_invites.schema";

export default {
    event: "Goodbye",
    target: "internal",
    run: eventHandler
} as LutexEventsConfig;

async function eventHandler(_runtime: BotRuntime, member, settings) {
    try {
        const { guild } = member;
        if (!guild) return;

        const goodbyeChannel = guild.channels.cache.get(settings.channel)
        if (!goodbyeChannel || !goodbyeChannel.isSendable()) return;

        const vars: Record<string, any> = {
            "member": `${member}`,
            "memberName": `${member.user?.globalName ?? ""}`,
            "memberUsername": `${member.user.username}`,
            "memberId": `${member.id}`,
            "memberCreated": `${Math.floor(member.user.createdTimestamp / 1000)}`,
            "guild": `${guild.name}`,
            "guildCount": `${guild.memberCount}`
        };
        const inviteInfo = await getMemberInviteInformation(member);
        if (inviteInfo.type !== "unknown") {
            try {
                const invite = inviteInfo.invite;
                if (invite) {
                    vars.inviterCode = invite.code;
                    vars.inviteCode = invite.code;
                    const inviter = await guild.members.fetch(inviteInfo.invite?.inviterId ?? "");
                    if (inviter) {
                        vars.inviter = `${inviter}`;
                        vars.inviterName = `${inviter.user.globalName}`;
                        vars.inviterUsername = `${inviter.user.username}`;
                        vars.inviterId = `${inviter.user.id}`;
                        vars.inviterCreated = `${Math.floor(inviter.user.createdTimestamp / 1000)}`;
                        vars.inviterJoined = `${Math.floor(inviter?.joinedTimestamp ?? 0 / 1000)}`;

                        let data = await inviteModel.find({ guildId: guild.id, userId: inviter.id });
                        let totalJoined = data.reduce((sum, item) => sum + item.joinedMembers.length, 0);
                        let totalLeaves = data.reduce((sum, item) => sum + item.leftMembers.length, 0);
                        let fake = data.reduce((sum, item) => sum + item.fakeMembers.length, 0);
                        if (totalJoined === 0) fake = 0;

                        vars.fakeInvites = fake;
                        vars.leaves = totalLeaves;
                        vars.invites = totalJoined - totalLeaves;
                    }
                }
            } catch (err) {
                console.log(err);
            }
        }

        const msg = replaceKeys(member.user.bot ? settings.bot : settings[(inviteInfo.type === "fake" ? "normal" : inviteInfo.type) ?? "unknown"], vars);
        await goodbyeChannel.send({
            content: msg
        });
    } catch (err) {
        console.log(err)
    }
}
