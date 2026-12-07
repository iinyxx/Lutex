import { z } from 'zod';
import { discordSnowflakeSchema } from './guild-commands';

export const sessionUserSchema = z.object({
    id: discordSnowflakeSchema,
    username: z.string(),
    avatar: z.string().nullable(),
    discriminator: z.string().optional(),
    public_flags: z.number().optional(),
    flags: z.number().optional(),
    banner: z.string().nullable().optional(),
    accent_color: z.number().nullable().optional(),
    global_name: z.string().nullable().optional(),
    avatar_decoration_data: z.unknown().nullable().optional(),
    banner_color: z.string().nullable().optional(),
    clan: z.unknown().nullable().optional(),
    primary_guild: z.unknown().nullable().optional(),
    mfa_enabled: z.boolean().optional(),
    locale: z.string().optional(),
    premium_type: z.number().optional(),
    email: z.string().email().nullable().optional(),
    verified: z.boolean().optional(),
    image_url: z.string().url().nullable(),
    xp: z.number(),
    rank: z.number(),
    level: z.number(),
    xpChange: z.number(),
});

export const currentUserResponseSchema = z.object({
    user: sessionUserSchema.nullable(),
});

export type SessionUser = z.infer<typeof sessionUserSchema>;
export type CurrentUserResponse = z.infer<typeof currentUserResponseSchema>;
