import getGuildDashboardAccess from "@functions/databases/lutex/permissions/getGuildDashboardAccess";

export default async function hasGuildDashboardAccess({
    guildId,
    userId,
}: {
    guildId: string;
    userId: string;
}): Promise<boolean> {
    const { access } = await getGuildDashboardAccess({
        guildId,
        memberId: userId,
    });
    return access > 0;
}
