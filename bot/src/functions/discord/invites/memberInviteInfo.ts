import inviteModel, { IInvite } from "@schemas/lutex/server/server_invites.schema";
import { GuildMember } from "discord.js";

export default async function getMemberInviteInformation(
    member: GuildMember
): Promise<Partial<{ type: "unknown" | "normal" | "self" | "vanity" | "fake", invite: IInvite | null }>> {

    const guildId = member.guild?.id;
    const userId = member.user?.id;

    if (!guildId || !userId) {
        return { type: "unknown", invite: null };
    }

    let invitesData = await inviteModel.findOne({
        guildId: guildId,
        $or: [
            { joinedMembers: { $in: [userId] } },
            { leftMembers: { $in: [userId] } },
            { fakeMembers: { $in: [userId] } }
        ]
    });

    if (!invitesData) return { type: "unknown", invite: null };
    if (invitesData.inviterId === userId) return { type: "self", invite: invitesData };
    if (invitesData.fakeMembers.includes(userId)) return { type: "fake", invite: invitesData };

    return {
        type: "normal",
        invite: invitesData
    };
}
