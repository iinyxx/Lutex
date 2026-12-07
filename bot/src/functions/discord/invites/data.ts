import inviteModel, { IInvite } from "@schemas/lutex/server/server_invites.schema";
import { GuildMember } from "discord.js";
import _ from "lodash";
import compareInvitesCache, { InviteData } from "./compare";

export default async function getInviteData(member: GuildMember): Promise<{ type: "unknown" | "normal" | "self" | "vanity" | "fake", invite: IInvite | null }> {
    try {
        if (!member.guild || !member.guild.members) return { type: "unknown", invite: null };

        const { guild } = member;

        const serverInvites: InviteData[] = await guild.invites.fetch()?.then((invites) => {
            return invites.map((invite) => ({
                guildId: guild.id,
                code: invite.code,
                channelId: invite.channelId ?? '',
                inviterId: invite.inviterId ?? '',
                uses: invite.uses ?? 0,
                maxUses: invite.maxUses ?? 0,
                maxAge: invite.maxAge ?? 0,
                temporary: invite.temporary ?? false,
            }));
        });

        const cachedInvites: InviteData[] = await inviteModel.find({ guildId: guild.id })?.then((invites) => {
            return invites.map((invite) => ({
                guildId: guild.id,
                code: invite.code,
                channelId: invite.channelId,
                inviterId: invite.inviterId,
                uses: invite.uses,
                maxUses: invite.maxUses,
                maxAge: invite.maxAge,
                temporary: invite.temporary,
            }));
        });

        await cacheMissingInvites(guild.id, serverInvites, cachedInvites);

        const changedInvites = await compareInvitesCache(cachedInvites, serverInvites);
        if (changedInvites?.length === 0) return { type: "unknown", invite: null };

        const inviteUsed = changedInvites[0];

        const inviteData = await inviteModel.findOne({ guildId: guild.id, inviterId: inviteUsed.inviterId, code: inviteUsed.code });
        if (!inviteData) {
            await inviteModel.create({
                guildId: guild.id,
                inviterId: inviteUsed.inviterId,
                channelId: inviteUsed.channelId,
                uses: inviteUsed.uses,
                maxUses: inviteUsed.maxUses,
                maxAge: inviteUsed.maxAge,
                joinedMembers: [member.id],
                code: inviteUsed.code
            });
            return { type: "unknown", invite: null };
        }

        inviteData.maxAge = inviteUsed.maxAge;
        inviteData.uses = inviteUsed.uses;
        inviteData.maxUses = inviteUsed.maxUses;

        const dataBeforeSaving: IInvite = _.cloneDeep(inviteData);

        if (inviteData.joinedMembers.includes(member.id) && inviteData.inviterId !== member.id) {
            if (!inviteData.fakeMembers.includes(member.id)) {
                inviteData.fakeMembers.push(member.id);
            }
        } else {
            inviteData.joinedMembers.push(member.id);
        }
        await inviteData.save();

        if (dataBeforeSaving.inviterId === member.id) return { type: "self", invite: inviteData };
        if (dataBeforeSaving.joinedMembers.includes(member.id)) return { type: "fake", invite: inviteData };

        return { type: "normal", invite: inviteData };
    } catch (err) {
        // console.log(err);
        return { type: "unknown", invite: null };
    }
}

async function cacheMissingInvites(_guildId: string, serverInvites: InviteData[], cachedInvites: InviteData[]) {
    const cachedCodes = new Set(cachedInvites.map(invite => invite.code));
    const newInvites = serverInvites.filter(invite => !cachedCodes.has(invite.code));

    if (newInvites.length > 0) {
        await inviteModel.insertMany(newInvites);
    }
}