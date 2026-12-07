import auditLogCatalog from "@json/audit-log.json";
import dashboardPermissionCatalog from "@json/dashbboard-permissions.json";
import pluginCatalog from "@json/plugins.json";
import protectionCatalog from "@json/protection.json";
import {
    dashboardPermissionPageSchema,
} from "@lutex/contracts/dashboard-permissions";
import { discordSnowflakeSchema } from "@lutex/contracts/guild-commands";
import type { EmbedType } from "discord-api-types/v10";
import { z } from "zod";

const enabledPluginNames = new Set(
    Object.values(
        pluginCatalog as Record<
            string,
            Record<string, { enabled: boolean }>
        >,
    ).flatMap((plugins) =>
        Object.entries(plugins)
            .filter(([, details]) => details.enabled)
            .map(([name]) => name),
    ),
);

const enabledAuditLogTypes = new Set(
    auditLogCatalog.filter((log) => log.enabled).map((log) => log.type),
);

const enabledDashboardPages = new Set(
    dashboardPermissionCatalog
        .filter((page) => page.enabled)
        .map((page) => page.page),
);

const enabledProtectionTypes = new Set(
    protectionCatalog
        .filter((protection) => protection.enabled)
        .map((protection) => protection.type),
);

const idListSchema = z.array(discordSnowflakeSchema).max(50);
const shortTextSchema = z.string().max(2000);
const toggleStateSchema = z.enum(["enabled", "disabled"]);
const actionSchema = z.enum(["kick", "ban", "mute", "timeout"]);
const punishmentSchema = z.enum(["kick", "ban", "roles", "admin_roles"]);

const durationMilliseconds: Record<string, number> = {
    s: 1_000,
    m: 60_000,
    h: 3_600_000,
    d: 86_400_000,
    mo: 2_592_000_000,
};

function durationValue(value: string): number {
    const [amountText, unit] = value.split("_");
    return Number(amountText) * (durationMilliseconds[unit] ?? 0);
}

function durationSchema(maxMilliseconds: number) {
    return z
        .string()
        .regex(/^[1-9]\d*_(?:s|m|h|d|mo)$/, "Invalid duration")
        .refine(
            (value) => {
                const milliseconds = durationValue(value);
                return milliseconds >= 1_000 && milliseconds <= maxMilliseconds;
            },
            "Duration is outside the allowed range",
        );
}

export const guildIdParamsSchema = z.object({
    guildId: discordSnowflakeSchema,
});

export const guildAndEmbedParamsSchema = guildIdParamsSchema.extend({
    id: z.string().trim().min(1).max(100),
});

export const authCallbackQuerySchema = z.object({
    code: z.string().trim().min(1).max(2048),
});

export const userSettingsBodySchema = z
    .object({
        levelup: z.boolean().optional(),
        private: z.boolean().optional(),
        xp: z.boolean().optional(),
    })
    .refine((settings) => Object.values(settings).some((value) => value !== undefined), {
        message: "At least one setting is required",
    });

const settingsDetailsSchema = z.object({
    prefix: z.string().max(3).optional(),
    language: z.string().max(2).optional(),
});

export const serverSettingsBodySchema = z
    .object({
        plugins: z
            .array(
                z.string().refine((name) => enabledPluginNames.has(name), {
                    message: "Unavailable Plugin",
                }),
            )
            .max(enabledPluginNames.size)
            .optional(),
        settings: settingsDetailsSchema.optional(),
    })
    .superRefine((request, context) => {
        if (!request.plugins) return;
        const uniquePlugins = new Set<string>();
        request.plugins.forEach((plugin, index) => {
            if (uniquePlugins.has(plugin)) {
                context.addIssue({
                    code: "custom",
                    path: ["plugins", index],
                    message: "duplicate plugin",
                });
            }
            uniquePlugins.add(plugin);
        });
    })
    .refine(
        (request) => request.plugins !== undefined || request.settings !== undefined,
        { message: "At least one setting is required" },
    );

export const dashboardPermissionsBodySchema = z
    .object({
        permissions: z.array(
            dashboardPermissionPageSchema.extend({
                roles: dashboardPermissionPageSchema.shape.roles.max(50),
            }),
        ).min(1).max(enabledDashboardPages.size),
    })
    .superRefine(({ permissions }, context) => {
        const seenPages = new Set<string>();

        permissions.forEach((permission, index) => {
            if (!enabledDashboardPages.has(permission.page)) {
                context.addIssue({
                    code: "custom",
                    path: ["permissions", index, "page"],
                    message: "unknown page exists in the request",
                });
            }
            if (seenPages.has(permission.page)) {
                context.addIssue({
                    code: "custom",
                    path: ["permissions", index, "page"],
                    message: "duplicate page",
                });
            }
            seenPages.add(permission.page);
        });
    });

const auditLogSchema = z.object({
    type: z.string().refine((type) => enabledAuditLogTypes.has(type), {
        message: "unknown type",
    }),
    color: z.string().max(32).optional(),
    enabled: z.boolean(),
    executor: z.boolean().optional(),
    channel: z.union([discordSnowflakeSchema, z.literal(""), z.null()]).optional(),
    channels: idListSchema.optional(),
    roles: idListSchema.optional(),
    channelsState: toggleStateSchema.optional(),
    rolesState: toggleStateSchema.optional(),
});

export const auditLogsBodySchema = z.object({
    logs: z.array(auditLogSchema).min(1).max(enabledAuditLogTypes.size),
}).superRefine(({ logs }, context) => {
    const seenTypes = new Set<string>();
    logs.forEach((log, index) => {
        if (seenTypes.has(log.type)) {
            context.addIssue({
                code: "custom",
                path: ["logs", index, "type"],
                message: "duplicate log type",
            });
        }
        seenTypes.add(log.type);
    });
});

const accountAgeSchema = z.object({
    enabled: z.boolean(),
    date: durationSchema(12 * durationMilliseconds.mo),
});

const antiRaidMessageSchema = z.object({
    channel: z.string().max(100),
    start: shortTextSchema,
    end: shortTextSchema,
});

const antiRaidSettingsBaseSchema = z.object({
    accountAge: accountAgeSchema,
    time: z.number().int().min(1).max(60),
    action: actionSchema,
    actionDuration: durationSchema(12 * durationMilliseconds.mo),
});

const joinSpamSchema = z.object({
    enabled: z.boolean(),
    settings: antiRaidSettingsBaseSchema.extend({
        noUsers: z.number().int().min(1).max(1000),
        disableWelcomer: z.boolean(),
    }),
    message: antiRaidMessageSchema,
});

const messageSpamSchema = z.object({
    enabled: z.boolean(),
    settings: antiRaidSettingsBaseSchema.extend({
        noMessage: z.number().int().min(1).max(1000),
        lockChannel: z.object({
            enabled: z.boolean(),
            duration: durationSchema(durationMilliseconds.h),
        }),
    }),
    message: antiRaidMessageSchema,
});

export const antiRaidBodySchema = z
    .object({
        antiraid: z.object({
            joinSpam: joinSpamSchema,
            messageSpam: messageSpamSchema,
        }),
    })
    .refine(
        ({ antiraid }) =>
            antiraid.joinSpam.message.start.length <= 2000 &&
            antiraid.joinSpam.message.end.length <= 2000 &&
            antiraid.messageSpam.message.start.length <= 2000 &&
            antiraid.messageSpam.message.end.length <= 2000,
        { message: "message length must be less than 2000" },
    );

const responderResponseSchema = z
    .object({
        type: z.union([z.literal(0), z.literal(1)]),
        content: z.string().max(2000),
        embed: z.string().max(2000),
    })
    .superRefine((response, context) => {
        if (response.type === 0 && response.content.length === 0) {
            context.addIssue({
                code: "custom",
                path: ["content"],
                message: "you can not have empty responses!",
            });
        }
        if (response.type === 1 && response.embed.length < 4) {
            context.addIssue({
                code: "custom",
                path: ["embed"],
                message: "you can not have empty responses!",
            });
        }
    });

const responderSchema = z.object({
    id: z.string().min(1).max(100).optional(),
    enabled: z.boolean(),
    trigger: z.string().min(1).max(100),
    responds: z.array(responderResponseSchema).min(1).max(20),
    rolesState: toggleStateSchema,
    channelsState: toggleStateSchema,
    roles: idListSchema,
    channels: idListSchema,
    triggerType: z.union([z.literal(1), z.literal(2)]),
    respondType: z.union([z.literal(1), z.literal(2), z.literal(3), z.literal(4)]),
    deleteAfterTime: z.number().int().min(0).max(60),
    deleteAfter: z.boolean(),
    deleteCmd: z.boolean(),
    deleteCmdTime: z.number().int().min(0).max(60),
});

export const autoResponderBodySchema = z
    .object({
        responder: responderSchema.optional(),
        toggle: z.array(z.string().min(1).max(100)).max(100).optional(),
        deleted: z.array(z.string().min(1).max(100)).max(100).optional(),
    })
    .superRefine((request, context) => {
        if (request.responder) {
            if (request.toggle !== undefined || request.deleted !== undefined) {
                context.addIssue({
                    code: "custom",
                    message: "Submit a responder or a toggle/delete request",
                });
            }
            return;
        }

        if (!(request.toggle?.length || request.deleted?.length)) {
            context.addIssue({ code: "custom", message: "bad request" });
        }
    });

const memberRolesSchema = z.object({
    enabled: z.boolean(),
    roles: idListSchema,
});

export const autoRolesBodySchema = z.object({
    autorole: z.object({
        members: memberRolesSchema,
        bots: memberRolesSchema,
        custom: z.array(
            z.object({
                enabled: z.boolean(),
                invite: z.string().max(100),
                title: z.string().max(100),
                roles: idListSchema,
            }),
        ).max(100),
    }),
});

const modConfigSchema = z.object({
    enabled: z.boolean(),
    messageAction: z.object({ delete: z.boolean() }),
    userAction: z.object({
        warn: z.boolean(),
        punishment: actionSchema,
        time: durationSchema(12 * durationMilliseconds.mo),
    }),
    targets: z.object({
        channel: idListSchema,
        roles: idListSchema,
        rolesState: toggleStateSchema,
        channelsState: toggleStateSchema,
    }),
});

export const autoModBodySchema = z.object({
    automod: z.object({
        nsfw: modConfigSchema.extend({ level: z.union([
            z.literal(1), z.literal(2), z.literal(3), z.literal(4), z.literal(5),
        ]) }),
        spam: modConfigSchema.extend({
            autocooldown: z.boolean(),
            newcooldown: z.boolean(),
            speed: z.enum(["veryslow", "slow", "moderate", "fast", "veryfast"]),
        }),
        badwords: modConfigSchema.extend({
            words: z.array(z.string().min(1).max(100)).max(500),
        }),
        duplicated_text: modConfigSchema.extend({
            nomessages: z.number().int().min(1).max(1000),
            time: z.number().int().min(1).max(60),
            minwords: z.number().int().min(1).max(100),
        }),
        repeated_message: modConfigSchema.extend({
            nomessages: z.number().int().min(1).max(1000),
            time: z.number().int().min(1).max(60),
            minwords: z.number().int().min(1).max(100),
        }),
        discord_invites: modConfigSchema.extend({
            allowed: z.array(z.string().max(200)).max(100),
        }),
        links: modConfigSchema.extend({
            allowed: z.array(z.string().max(200)).max(100),
        }),
        spammed_caps: modConfigSchema.extend({
            percentage: z.number().int().min(0).max(100),
            minCharacters: z.number().int().min(1).max(2000),
        }),
        spammed_emoji: modConfigSchema.extend({
            percentage: z.number().int().min(0).max(100),
            minCharacters: z.number().int().min(1).max(2000),
        }),
        mass_mention: modConfigSchema.extend({
            nomentions: z.number().int().min(1).max(100),
            role_detection: z.boolean(),
        }),
        long_messages: modConfigSchema.extend({
            characters: z.number().int().min(1).max(2000),
        }),
    }),
});

const embedMediaSchema = z.object({
    url: z.string().max(2000).optional(),
    proxy_url: z.string().max(2000).optional(),
    height: z.number().int().nonnegative().optional(),
    width: z.number().int().nonnegative().optional(),
});

const embedFieldSchema = z.object({
    name: z.string().min(1).max(256),
    value: z.string().min(1).max(1024),
    inline: z.boolean().optional(),
});

const embedTypeSchema = z
    .enum([
        "rich",
        "image",
        "video",
        "gifv",
        "article",
        "link",
        "auto_moderation_message",
    ])
    .transform((type) => type as EmbedType);

export const embedBodySchema = z.object({
    embed: z.object({
        id: z.string().min(1).max(100).optional(),
        label: z.string().trim().min(3, "embed name must not be less than 3 characters").max(100, "embed label must not exceed 100 characters"),
        channel: z.string().trim().min(1, "you must provide a channel name").max(100, "please enter a valid channel"),
        content: z.string().max(2000),
        type: embedTypeSchema.optional(),
        title: z.string().max(256, "embed title must not exceed 256 characters").optional(),
        description: z.string().max(4096, "embed description must not exceed 4096 characters").optional(),
        url: z.string().max(2000, "embed url must not exceed 2000 characters").optional(),
        timestamp: z.enum(["true", "false"]).optional(),
        color: z.number().int().min(0).max(0xffffff).optional(),
        footer: z.object({
            text: z.string().max(2048, "embed footer must not exceed 2048 characters").optional(),
            icon_url: z.string().max(2000).optional(),
        }).optional(),
        image: embedMediaSchema.optional(),
        thumbnail: embedMediaSchema.optional(),
        video: embedMediaSchema.optional(),
        author: z.object({
            name: z.string().max(256, "embed author name must not exceed 256 characters").optional(),
            url: z.string().max(2000, "embed author url must not exceed 2000 characters").optional(),
            icon_url: z.string().max(2000).optional(),
        }).optional(),
        fields: z.array(embedFieldSchema).max(25).optional(),
    }),
});

const levelingConfigSchema = z.object({
    enabled: z.boolean(),
    settings: z.object({
        channelsType: toggleStateSchema,
        rolesType: toggleStateSchema,
        roles: idListSchema,
        channels: idListSchema,
        autoReset: z.object({
            enabled: z.boolean(),
            time: durationSchema(12 * durationMilliseconds.mo),
        }),
    }),
    rate: z.object({
        global: z.number().finite().min(0).max(1000),
        roles: z.array(z.object({ role: discordSnowflakeSchema, rate: z.number().finite().min(0).max(1000) })).max(100),
    }),
    messages: z.object({
        channel: z.string().max(20),
        message: shortTextSchema,
        dm: z.object({ enabled: z.boolean(), message: shortTextSchema }),
    }),
    levels: z.array(z.object({
        reward: z.string().max(100),
        xp: z.number().finite().min(0),
        RemoveOnHigherReward: z.boolean(),
        dm: z.boolean(),
        announce: z.boolean(),
    })).max(1000),
});

export const levelingBodySchema = z
    .object({
        text: levelingConfigSchema.optional(),
        voice: levelingConfigSchema.optional(),
    })
    .refine((request) => request.text !== undefined || request.voice !== undefined, {
        message: "At least one leveling configuration is required",
    });

export const protectionBodySchema = z.object({
    protections: z.array(z.object({
        type: z.string().refine((type) => enabledProtectionTypes.has(type), {
            message: "unknown type of protection",
        }),
        enabled: z.boolean(),
        limiting: z.boolean(),
        limitTime: durationSchema(12 * durationMilliseconds.mo),
        limit: z.number().int().min(1).max(1000),
        recover: z.boolean().optional(),
        whitelist: idListSchema,
        channel: z.union([discordSnowflakeSchema, z.literal("")]),
        punishment: z.array(punishmentSchema).max(1),
    })).min(1).max(enabledProtectionTypes.size),
}).superRefine(({ protections }, context) => {
    const seenTypes = new Set<string>();
    protections.forEach((protection, index) => {
        if (seenTypes.has(protection.type)) {
            context.addIssue({
                code: "custom",
                path: ["protections", index, "type"],
                message: "duplicate protection type",
            });
        }
        seenTypes.add(protection.type);
    });
});

const welcomeTextSchema = z.object({
    enabled: z.boolean(),
    normal: z.string().max(3000),
    bot: z.string().max(3000),
    self: z.string().max(3000),
    vanity: z.string().max(3000),
    unknown: z.string().max(3000),
    channel: z.string().max(100),
});

const canvasTextSchema = z.object({
    width: z.number().finite().min(0).max(4096),
    x: z.number().finite().min(-4096).max(4096),
    y: z.number().finite().min(-4096).max(4096),
    text: z.string().max(3000),
    fontSize: z.number().finite().min(1).max(512),
    wrap: z.boolean(),
    align: z.enum(["left", "center", "right"]),
    color: z.string().max(100),
});

const canvasImageSchema = z.object({
    height: z.number().finite().min(0).max(4096),
    width: z.number().finite().min(0).max(4096),
    radius: z.number().finite().min(0).max(4096),
    x: z.number().finite().min(-4096).max(4096),
    y: z.number().finite().min(-4096).max(4096),
    enabled: z.boolean(),
});

const welcomerImageSchema = z.object({
    enabled: z.boolean(),
    type: z.union([z.literal(1), z.literal(2), z.literal(3)]),
    channel: z.string().max(100),
    canvas: z.object({
        height: z.number().finite().positive().max(4096),
        width: z.number().finite().positive().max(4096),
        background: z.object({
            type: z.union([z.literal(1), z.literal(2)]),
            url: z.string().max(4000),
        }),
        texts: z.array(canvasTextSchema).max(100),
        userImage: canvasImageSchema,
        guildImage: canvasImageSchema,
    }),
});

export const welcomerBodySchema = z.object({
    welcomerImage: welcomerImageSchema,
    welcomerText: welcomeTextSchema,
    dmWelcomer: welcomeTextSchema,
    goodbye: welcomeTextSchema,
}).superRefine(({ welcomerImage }, context) => {
    if (
        welcomerImage.canvas.background.type === 1 &&
        (welcomerImage.canvas.height > 1000 || welcomerImage.canvas.width > 1000)
    ) {
        context.addIssue({
            code: "custom",
            path: ["welcomerImage", "canvas"],
            message: "height and width must be less than 1000",
        });
    }
});
