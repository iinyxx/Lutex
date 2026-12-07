import type { GuildSnapshot } from "@lutex/contracts/guild-snapshot";
import GlobalPages from "@json/dashbboard-permissions.json";
import OwnerOnlyPages from "@json/ownership_pages.json";
import DashboardPermissionsSchema from "@schemas/lutex/server/dashboard-permissions.schema";
import aggregatePermissions from "@functions/discord/aggregatePermissions";
import fetchDiscordGuild from "@functions/discord/guild/fetchGuild";
import fetchDiscordMember from "@functions/discord/guild/fetchMember";
import hasPermission from "@functions/discord/hasPermissions";

export type DashboardAccessLevel = 0 | 1 | 2;

interface GetGuildDashboardAccessOptions {
    guildId: string;
    memberId: string;
    page?: string;
    guild?: GuildSnapshot;
}

interface RolePermission {
    id: string;
    permission: DashboardAccessLevel;
}

const knownPages = new Set(GlobalPages.map(({ page }) => page));
const configurablePages = GlobalPages
    .filter(({ enabled, page }) => enabled && !OwnerOnlyPages.includes(page))
    .map(({ page }) => page);

function resolveRoleAccess(
    configuredRoles: RolePermission[],
    memberRoles: string[],
): DashboardAccessLevel | null {
    const matchingPermissions = configuredRoles
        .filter(({ id }) => memberRoles.includes(id))
        .map(({ permission }) => permission);

    if (matchingPermissions.length === 0) return null;
    if (matchingPermissions.includes(0)) return 0;
    if (matchingPermissions.includes(2)) return 2;
    return 1;
}

function hasGuildManagementPermission(
    guildRoles: { id: string; permissions: string }[],
    memberRoles: string[],
): boolean {
    const permissions = aggregatePermissions(guildRoles, memberRoles);
    return (
        hasPermission(["ADMINISTRATOR"], permissions) ||
        hasPermission(["MANAGE_GUILD"], permissions)
    );
}

export default async function getGuildDashboardAccess({
    guildId,
    memberId,
    page,
    guild: snapshot,
}: GetGuildDashboardAccessOptions): Promise<{ access: DashboardAccessLevel }> {
    if (page && !knownPages.has(page)) return { access: 0 };

    const guild = snapshot ?? await fetchDiscordGuild(guildId);
    if (!guild) return { access: 0 };
    if (guild.owner_id === memberId) return { access: 2 };
    if (page && OwnerOnlyPages.includes(page)) return { access: 0 };

    const member = await fetchDiscordMember({ guildId, memberId });
    if (!member) return { access: 0 };

    const defaultAccess = hasGuildManagementPermission(
        guild.roles ?? [],
        member.roles,
    ) ? 2 : 0;

    if (page) {
        const configuredPage = await DashboardPermissionsSchema.findOne({
            guildId,
            page,
        }).lean();
        const roleAccess = configuredPage
            ? resolveRoleAccess(configuredPage.roles, member.roles)
            : null;

        return { access: roleAccess ?? defaultAccess };
    }

    if (defaultAccess === 2) return { access: 2 };

    const configuredPages = await DashboardPermissionsSchema.find({
        guildId,
        page: { $in: configurablePages },
    }).lean();
    const hasConfiguredPageAccess = configuredPages.some(
        ({ roles }) => (resolveRoleAccess(roles, member.roles) ?? 0) > 0,
    );

    return { access: hasConfiguredPageAccess ? 1 : 0 };
}
