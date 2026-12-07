import {
    apiErrorResponseSchema,
    guildCommandsPatchRequestSchema,
} from '@lutex/contracts/guild-commands';

const legacyValidationMessages = new Set([
    'commands Missing!',
    'roles and channels must be less than 50',
    'shortcuts length exceeded',
    'duplicated shortcut found',
    'shortcuts string length must not exceed the command name length',
    'deletion time must be between 1-60 seconds',
]);

export function parseGuildCommandsPatchRequest(body: unknown) {
    const parsed = guildCommandsPatchRequestSchema.safeParse(body);
    if (parsed.success) return parsed;

    const legacyMessage = parsed.error.issues
        .map((issue) => issue.message)
        .find((message) => legacyValidationMessages.has(message));

    return {
        success: false as const,
        response: apiErrorResponseSchema.parse({
            ok: false,
            code: 'VALIDATION_ERROR',
            errors: legacyMessage ?? 'bad request',
            issues: parsed.error.issues.map((issue) => ({
                code: issue.code,
                path: issue.path,
                message: issue.message,
            })),
        }),
    };
}
