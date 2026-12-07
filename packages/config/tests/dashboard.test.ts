import { describe, expect, it } from 'bun:test';
import {
    parseDashboardPublicEnvironment,
    parseDashboardServerEnvironment,
} from '../src/dashboard';

describe('parseDashboardPublicEnvironment', () => {
    it('uses local defaults for browser-visible service URLs', () => {
        expect(parseDashboardPublicEnvironment({})).toEqual({
            apiUrl: 'http://localhost:2025',
            cdnUrl: 'http://localhost:5000',
        });
    });

    it('accepts explicit public URLs and rejects malformed URLs', () => {
        expect(
            parseDashboardPublicEnvironment({
                apiUrl: 'https://api.example.test',
                cdnUrl: 'https://cdn.example.test',
            }),
        ).toMatchObject({
            apiUrl: 'https://api.example.test',
        });
        expect(() => parseDashboardPublicEnvironment({ apiUrl: 'not a URL' })).toThrow(
            'apiUrl',
        );
    });
});

describe('parseDashboardServerEnvironment', () => {
    it('preserves production internal routing and legacy server credentials', () => {
        expect(
            parseDashboardServerEnvironment({
                NODE_ENV: 'production',
                api_server: 'legacy-authorization-placeholder',
            }),
        ).toMatchObject({
            mode: 'production',
            apiRpcAddress: 'api-container:50052',
            apiServerAuthorization: 'legacy-authorization-placeholder',
        });
    });

    it('prefers namespaced server credentials and fails without authorization', () => {
        expect(
            parseDashboardServerEnvironment({
                API_SERVER_AUTHORIZATION: 'new-authorization-placeholder',
                api_server: 'legacy-authorization-placeholder',
            }),
        ).toMatchObject({
            apiServerAuthorization: 'new-authorization-placeholder',
        });
        expect(() => parseDashboardServerEnvironment({})).toThrow(
            'apiServerAuthorization',
        );
    });
});
