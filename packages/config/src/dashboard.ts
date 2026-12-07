import { z } from 'zod';
import { firstConfiguredValue, parseEnvironment } from './environment';

const urlWithDefault = (defaultValue: string) =>
    z.preprocess(
        (value) => (value === '' ? undefined : value),
        z.string().url().default(defaultValue),
    );

const dashboardPublicEnvironmentSchema = z.object({
    apiUrl: urlWithDefault('http://localhost:2025'),
    cdnUrl: urlWithDefault('http://localhost:5000'),
});

const dashboardServerEnvironmentSchema = z.object({
    mode: z.enum(['development', 'test', 'production']),
    apiRpcAddress: z.string().min(1),
    apiServerAuthorization: z.string().min(1),
});

export type DashboardPublicEnvironment = z.infer<typeof dashboardPublicEnvironmentSchema>;
export type DashboardServerEnvironment = z.infer<typeof dashboardServerEnvironmentSchema>;

export function parseDashboardPublicEnvironment(source: {
    apiUrl?: string;
    cdnUrl?: string;
}): DashboardPublicEnvironment {
    return parseEnvironment('dashboard public', dashboardPublicEnvironmentSchema, source);
}

export function parseDashboardServerEnvironment(
    source: Record<string, string | undefined>,
): DashboardServerEnvironment {
    const requestedMode = firstConfiguredValue(source.DASHBOARD_MODE);
    const legacyMode = source.NODE_ENV === 'production'
        ? 'production'
        : source.NODE_ENV === 'test'
          ? 'test'
          : 'development';
    const mode = requestedMode ?? legacyMode;

    return parseEnvironment('dashboard server', dashboardServerEnvironmentSchema, {
        mode,
        apiRpcAddress: firstConfiguredValue(source.API_RPC_ADDRESS) ?? (
            mode === 'production' ? 'api-container:50052' : '127.0.0.1:50052'
        ),
        apiServerAuthorization: firstConfiguredValue(
            source.API_SERVER_AUTHORIZATION,
            source.API_SERVER_URL,
            source.api_server,
        ),
    });
}
