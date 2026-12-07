import { z } from "zod";

const objectPayload = z
    .object({ id: z.string().min(1) })
    .catchall(z.unknown());

export const guildUpdateSchema = z.discriminatedUnion("kind", [
    z.object({
        kind: z.literal("guild-updated"),
        guildId: z.string().min(1),
        guild: z.object({
            name: z.string(),
            description: z.string().nullable(),
            icon: z.string().nullable(),
            banner: z.string().nullable(),
            owner_id: z.string().min(1),
        }),
    }),
    z.object({
        kind: z.literal("role-updated"),
        guildId: z.string().min(1),
        role: objectPayload.extend({
            name: z.string(),
            color: z.number().int(),
            position: z.number().int(),
        }),
        clientPosition: z.number().int(),
    }),
    z.object({
        kind: z.literal("role-deleted"),
        guildId: z.string().min(1),
        roleId: z.string().min(1),
        clientPosition: z.number().int(),
    }),
    z.object({
        kind: z.literal("channel-updated"),
        guildId: z.string().min(1),
        channel: objectPayload.extend({
            name: z.string(),
            type: z.number().int(),
        }),
    }),
    z.object({
        kind: z.literal("channel-deleted"),
        guildId: z.string().min(1),
        channelId: z.string().min(1),
    }),
    z.object({
        kind: z.literal("client-position-updated"),
        guildId: z.string().min(1),
        clientPosition: z.number().int(),
    }),
]);

export type GuildUpdate = z.infer<typeof guildUpdateSchema>;
