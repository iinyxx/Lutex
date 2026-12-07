import getMemberInformation from "@functions/discord/invites/memberInviteInfo";
import inviteModel from "@schemas/lutex/server/server_invites.schema";
import { GuildMember } from "discord.js";

export default async function changeInviteData(member: GuildMember) {
    const guildId = member.guild?.id;
    const userId = member.id;

    if (!guildId || !userId) {
        return;
    }

    const inviteOption = await getMemberInformation(member);
    if (inviteOption.type === "unknown") return;

    if (inviteOption.invite) {
        await inviteModel.findOneAndUpdate(
            { guildId: guildId, code: inviteOption.invite.code },
            { $addToSet: { leftMembers: userId } },
            { returnDocument: "after", upsert: true }
        );
    }
    return;
}
