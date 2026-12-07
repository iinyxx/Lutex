import { z } from "zod";

export const guildSnapshotSchema = z.object({
    id: z.string().min(1),
    name: z.string(),
    description: z.string().nullable(),
    icon: z.string().nullable(),
    banner: z.string().nullable(),
    owner_id: z.string().min(1),
    clientPosition: z.number().int().nullable(),
    channels: z.array(
        z.object({
            id: z.string().min(1),
            name: z.string(),
            type: z.number().int(),
            parentId: z.string().nullable(),
            nsfw: z.boolean().nullable(),
            position: z.number().int(),
        }),
    ),
    roles: z.array(
        z.object({
            id: z.string().min(1),
            name: z.string(),
            color: z.number().int(),
            permissions: z.string(),
            position: z.number().int(),
            hoist: z.boolean(),
            managed: z.boolean(),
            mentionable: z.boolean(),
        }),
    ),
});

export type GuildSnapshot = z.infer<typeof guildSnapshotSchema>;

export const guildMemberRolesSchema = z.object({
    roles: z.array(z.string().min(1)),
});

export type GuildMemberRoles = z.infer<typeof guildMemberRolesSchema>;
