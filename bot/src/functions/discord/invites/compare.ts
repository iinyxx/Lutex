export interface InviteData {
    guildId: string;
    code: string;
    channelId: string;
    inviterId: string;
    uses: number;
    maxUses: number;
    maxAge: number;
    temporary: boolean;
    deletedTimestamp?: number;
}

const compareInvitesCache = async (cachedInvites: InviteData[], currentInvites: InviteData[]): Promise<InviteData[]> => {
    const invitesUsed: InviteData[] = [];
    currentInvites.forEach((invite) => {
        const cachedInvite = cachedInvites.find((cached) => cached.code === invite.code);
        if (
            invite.uses !== 0 &&
            cachedInvite &&
            cachedInvite.uses < invite.uses
        ) {
            const tet: InviteData = {
                guildId: invite.guildId,
                code: invite.code,
                channelId: invite.channelId,
                inviterId: invite.inviterId,
                uses: invite.uses,
                maxUses: invite.maxUses,
                maxAge: invite.maxAge,
                temporary: invite.temporary,
            };
            invitesUsed.push(tet);
        }
    });

    if (invitesUsed.length < 1) {
        const sortedCachedInvites = [...cachedInvites].sort(
            (a, b) => (b.deletedTimestamp && a.deletedTimestamp ? b.deletedTimestamp - a.deletedTimestamp : 0)
        );

        sortedCachedInvites.forEach((invite) => {
            const currentInvite = currentInvites.find((current) => current.code === invite.code);
            if (currentInvite && currentInvite.uses > invite.uses) {
                invitesUsed.push(invite);
            } else if (
                !currentInvite &&
                invite.maxUses > 0 &&
                invite.uses === invite.maxUses - 1
            ) {
                invitesUsed.push(invite);
            }
        });
    }

    return invitesUsed;
};

export default compareInvitesCache;