import { z } from 'zod';
import { parseEnvironment } from './environment';

const optionalNonEmptyString = z.preprocess(
    (value) => (value === '' ? undefined : value),
    z.string().min(1).optional(),
);

const storageEnvironmentSchema = z
    .object({
        mode: z.enum(['development', 'production']),
        port: z.coerce.number().int().min(1).max(65535),
        apiRpcAddress: z.preprocess(
            (value) => (value === '' ? undefined : value),
            z.string().min(1).optional(),
        ),
        apiPermissionCheck: optionalNonEmptyString,
    })
    .superRefine((environment, context) => {
        if (environment.mode === 'production' && !environment.apiPermissionCheck) {
            context.addIssue({
                code: 'custom',
                path: ['apiPermissionCheck'],
                message: 'required when mode is production',
            });
        }
    });

export type StorageEnvironment = z.infer<typeof storageEnvironmentSchema> & {
    apiRpcAddress: string;
    apiPermissionCheck: string;
};

export function parseStorageEnvironment(
    environment: Record<string, string | undefined>,
): StorageEnvironment {
    const legacyMode = environment.node === 'production' ? 'production' : 'development';
    const parsed = parseEnvironment('storage', storageEnvironmentSchema, {
        mode: environment.STORAGE_MODE ?? legacyMode,
        port: environment.STORAGE_PORT ?? environment.PORT ?? 5000,
        apiRpcAddress: environment.API_RPC_ADDRESS,
        apiPermissionCheck:
            environment.STORAGE_API_PERMISSION_CHECK ??
            environment.API_SERVER_AUTHORIZATION ??
            environment.api_permission_check,
    });

    return {
        ...parsed,
        apiRpcAddress:
            parsed.apiRpcAddress ??
            (parsed.mode === 'production'
                ? 'api-container:50052'
                : '127.0.0.1:50052'),
        apiPermissionCheck: parsed.apiPermissionCheck ?? '',
    };
}
