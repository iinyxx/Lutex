import { describe, expect, it } from 'bun:test';
import { parseStorageEnvironment } from '../src/storage';

describe('parseStorageEnvironment', () => {
    it('uses safe local defaults', () => {
        expect(parseStorageEnvironment({})).toEqual({
            mode: 'development',
            port: 5000,
            apiRpcAddress: '127.0.0.1:50052',
            apiPermissionCheck: '',
        });
        expect(
            parseStorageEnvironment({ STORAGE_API_PERMISSION_CHECK: '' }),
        ).toMatchObject({ apiPermissionCheck: '' });
    });

    it('preserves the legacy production mode and requires its permission key', () => {
        expect(() => parseStorageEnvironment({ node: 'production' })).toThrow(
            'Invalid storage configuration: apiPermissionCheck: required when mode is production',
        );
        expect(
            () =>
                parseStorageEnvironment({
                    node: 'production',
                    api_permission_check: '',
                }),
        ).toThrow(
            'Invalid storage configuration: apiPermissionCheck: required when mode is production',
        );
        expect(
            parseStorageEnvironment({
                node: 'production',
                api_permission_check: 'test-only-placeholder',
            }),
        ).toMatchObject({
            mode: 'production',
            apiRpcAddress: 'api-container:50052',
            apiPermissionCheck: 'test-only-placeholder',
        });
    });

    it('uses the shared root authorization key for storage', () => {
        expect(parseStorageEnvironment({
            STORAGE_MODE: 'production',
            API_SERVER_AUTHORIZATION: 'shared-auth-placeholder',
        }).apiPermissionCheck).toBe('shared-auth-placeholder');
    });

    it('does not include supplied secret values in validation errors', () => {
        const secret = 'never-print-this-test-value';
        let errorMessage = '';

        try {
            parseStorageEnvironment({
                STORAGE_PORT: 'not-a-port',
                STORAGE_API_PERMISSION_CHECK: secret,
            });
        } catch (error) {
            errorMessage = error instanceof Error ? error.message : String(error);
        }

        expect(errorMessage).toContain('Invalid storage configuration');
        expect(errorMessage).not.toContain(secret);
    });
});
