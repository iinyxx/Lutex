import { z } from 'zod';

export const discordSnowflakeSchema = z.string().regex(/^\d{17,20}$/);

export const guildCommandsRequestSchema = z.object({
    guildId: discordSnowflakeSchema,
});

export const guildCommandSettingsSchema = z.object({
    shortcuts: z.array(z.string()),
    enabled: z.boolean(),
    name: z.string().min(1),
    roles: z.array(discordSnowflakeSchema),
    channels: z.array(discordSnowflakeSchema),
    rolesState: z.enum(['enabled', 'disabled']),
    channelsState: z.enum(['enabled', 'disabled']),
    autodelete: z.boolean(),
    deletetime: z.boolean(),
    deleteafter: z.number().min(0).max(60),
    cmddeleteafter: z.number().min(0).max(60),
});

export const guildCommandsPatchRequestSchema = z
    .object({
        commands: z.array(
            guildCommandSettingsSchema.extend({
                shortcuts: z.array(z.string()).max(20, 'shortcuts length exceeded'),
                roles: z.array(discordSnowflakeSchema).max(
                    50,
                    'roles and channels must be less than 50',
                ),
                channels: z.array(discordSnowflakeSchema).max(
                    50,
                    'roles and channels must be less than 50',
                ),
                deleteafter: z.number().min(
                    0,
                    'deletion time must be between 1-60 seconds',
                ).max(60, 'deletion time must be between 1-60 seconds'),
                cmddeleteafter: z.number().min(
                    0,
                    'deletion time must be between 1-60 seconds',
                ).max(60, 'deletion time must be between 1-60 seconds'),
            }),
        ).min(1, 'commands Missing!'),
    })
    .superRefine(({ commands }, context) => {
        const shortcuts = new Set<string>();

        commands.forEach((command, commandIndex) => {
            command.shortcuts.forEach((shortcut, shortcutIndex) => {
                const path = ['commands', commandIndex, 'shortcuts', shortcutIndex];

                if (shortcuts.has(shortcut)) {
                    context.addIssue({
                        code: 'custom',
                        path,
                        message: 'duplicated shortcut found',
                    });
                } else {
                    shortcuts.add(shortcut);
                }

                if (shortcut.length > command.name.length * 3) {
                    context.addIssue({
                        code: 'custom',
                        path,
                        message: 'shortcuts string length must not exceed the command name length',
                    });
                }
            });
        });
    });

export const guildCommandSchema = guildCommandSettingsSchema.extend({
    description: z.string(),
    category: z.string(),
});

export const guildCommandsResponseSchema = z.object({
    ok: z.literal(true),
    commands: z.array(guildCommandSchema),
});

export const guildCommandsPatchResponseSchema = z.object({
    ok: z.literal(true),
});

export const validationIssueSchema = z.object({
    code: z.string(),
    path: z.array(z.union([z.string(), z.number()])),
    message: z.string().min(1),
});

export const apiErrorResponseSchema = z.object({
    ok: z.literal(false).optional(),
    code: z.enum(['VALIDATION_ERROR']).optional(),
    errors: z.string().min(1),
    issues: z.array(validationIssueSchema).optional(),
});

export type GuildCommand = z.infer<typeof guildCommandSchema>;
export type GuildCommandSettings = z.infer<typeof guildCommandSettingsSchema>;
export type GuildCommandsResponse = z.infer<typeof guildCommandsResponseSchema>;
export type GuildCommandsPatchRequest = z.infer<typeof guildCommandsPatchRequestSchema>;
export type ApiErrorResponse = z.infer<typeof apiErrorResponseSchema>;
