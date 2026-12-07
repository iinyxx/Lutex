import API from "@axios/api";
import {
    dashboardPermissionsPatchRequestSchema,
    dashboardPermissionsPatchResponseSchema,
    dashboardPermissionsResponseSchema,
    type DashboardPermissionPage,
    type DashboardPermissionsPatchRequest,
} from "@lutex/contracts/dashboard-permissions";

export const dashboardPermissionsQueryKey = (guildId: string) =>
    ["guild", guildId, "dashboard-permissions"] as const;

export async function fetchDashboardPermissions(
    guildId: string,
): Promise<DashboardPermissionPage[]> {
    const response = await API.get(
        `/guild/${guildId}/dashboard-permissions`,
    );
    const parsed = dashboardPermissionsResponseSchema.safeParse(response.data);
    if (!parsed.success) {
        throw new Error("Invalid dashboard permissions response");
    }

    return parsed.data.pages;
}

export async function saveDashboardPermissions(
    guildId: string,
    request: DashboardPermissionsPatchRequest,
): Promise<void> {
    const payload = dashboardPermissionsPatchRequestSchema.parse(request);
    const response = await API.patch(
        `/guild/${guildId}/dashboard-permissions`,
        payload,
    );
    const parsed = dashboardPermissionsPatchResponseSchema.safeParse(
        response.data,
    );
    if (!parsed.success) {
        throw new Error("Invalid dashboard permissions update response");
    }
}
