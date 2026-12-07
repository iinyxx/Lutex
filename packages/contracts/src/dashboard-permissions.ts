import { z } from 'zod';
import { discordSnowflakeSchema } from './guild-commands';

export const dashboardPermissionRoleSchema = z.object({
    id: discordSnowflakeSchema,
    permission: z.union([z.literal(0), z.literal(1), z.literal(2)]),
});

export const dashboardPermissionPageSchema = z.object({
    page: z.string().min(1),
    roles: z.array(dashboardPermissionRoleSchema),
});

export const dashboardPermissionsResponseSchema = z.object({
    ok: z.literal(true),
    pages: z.array(dashboardPermissionPageSchema),
});

export const dashboardPermissionsPatchRequestSchema = z.object({
    permissions: z.array(dashboardPermissionPageSchema).min(1),
});

export const dashboardPermissionsPatchResponseSchema = z.object({
    ok: z.literal(true),
});

export type DashboardPermissionPage = z.infer<typeof dashboardPermissionPageSchema>;
export type DashboardPermissionsResponse = z.infer<typeof dashboardPermissionsResponseSchema>;
export type DashboardPermissionsPatchRequest = z.infer<typeof dashboardPermissionsPatchRequestSchema>;
