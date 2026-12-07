import { describe, expect, it } from 'bun:test';
import {
    dashboardPermissionsPatchRequestSchema,
    dashboardPermissionsResponseSchema,
} from '../src/dashboard-permissions';

const page = {
    page: 'commands',
    roles: [{ id: '12345678901234567', permission: 2 as const }],
};

describe('dashboard permissions contract', () => {
    it('accepts permission responses and strips additive fields', () => {
        expect(
            dashboardPermissionsResponseSchema.parse({
                ok: true,
                pages: [page],
                revision: 1,
            }),
        ).toEqual({ ok: true, pages: [page] });
    });

    it('accepts a patch body and rejects invalid role permission data', () => {
        expect(
            dashboardPermissionsPatchRequestSchema.parse({
                permissions: [page],
            }),
        ).toEqual({ permissions: [page] });
        expect(() =>
            dashboardPermissionsPatchRequestSchema.parse({
                permissions: [{
                    page: 'commands',
                    roles: [{ id: '12345678901234567', permission: 3 }],
                }],
            }),
        ).toThrow();
    });
});
