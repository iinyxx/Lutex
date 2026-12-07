import type { BotRuntime } from "@classes/custom/botRuntime";
import ms from "@functions/javascript/time_functions/ms";
import translate from "@functions/javascript/translations/translate";
import AvailableLanguages from "@interfaces/AvailableLanguages";
import ProtectionUsageModel from "@schemas/lutex/server/protection_usage.schema";
import PluginsSchema from "@schemas/lutex/server/server_plugins.schema";
import ProtectionModel from "@schemas/lutex/server/server_protection.schema";
import ServersSchema from "@schemas/lutex/server/servers.schema";
import BanProtectionController from "@controllers/system/protection/types/BanProtection_controller";
import BotAddProtectionController from "@controllers/system/protection/types/bot_add_controller";
import ChannelCreateProtectionController from "@controllers/system/protection/types/channel_create_controller";
import ChannelDeleteProtectionController from "@controllers/system/protection/types/channel_delete_controller";
import ChannelUpdateProtectionController from "@controllers/system/protection/types/channel_update_controller";
import EmojiCreateProtectionController from "@controllers/system/protection/types/Emoji_create_controller";
import EmojiDeleteProtectionController from "@controllers/system/protection/types/Emoji_delete_controller";
import EmojiUpdateProtectionController from "@controllers/system/protection/types/emoji_update_controller";
import guildUpdateProtectionController from "@controllers/system/protection/types/guild_name_controller";
import InviteDeleteProtectionController from "@controllers/system/protection/types/invite_delete_controller";
import KickProtectionController from "@controllers/system/protection/types/kick_controller";
import MemberDangerousProtectionController from "@controllers/system/protection/types/member_dang_role_controller";
import PruneProtectionController from "@controllers/system/protection/types/member_prune_controller";
import MessagePinProtectionController from "@controllers/system/protection/types/message_pin_controller";
import MessageUnPinProtectionController from "@controllers/system/protection/types/message_unpin_controller";
import RoleCreateProtectionController from "@controllers/system/protection/types/role_create_controller";
import RoleDeleteProtectionController from "@controllers/system/protection/types/role_delete_controller";
import RoleUpdateProtectionController from "@controllers/system/protection/types/role_update_controller";
import { AuditLogEvent, Guild, GuildAuditLogsEntry, PermissionsBitField, Role, TextChannel } from "discord.js";

const ProtectionTypes = {
    "ban": {
        log: AuditLogEvent.MemberBanAdd,
        controller: BanProtectionController
    },
    "kick": {
        log: AuditLogEvent.MemberKick,
        controller: KickProtectionController
    },
    "role_create": {
        log: AuditLogEvent.RoleCreate,
        controller: RoleCreateProtectionController
    },
    "role_update": {
        log: AuditLogEvent.RoleUpdate,
        controller: RoleUpdateProtectionController
    },
    "role_delete": {
        log: AuditLogEvent.RoleDelete,
        controller: RoleDeleteProtectionController
    },
    "channel_delete": {
        log: AuditLogEvent.ChannelDelete,
        controller: ChannelDeleteProtectionController
    },
    "channel_create": {
        log: AuditLogEvent.ChannelCreate,
        controller: ChannelCreateProtectionController
    },
    "channel_update": {
        log: AuditLogEvent.ChannelUpdate,
        controller: ChannelUpdateProtectionController
    },
    "guild_name": {
        log: AuditLogEvent.GuildUpdate,
        controller: guildUpdateProtectionController
    },
    "guild_icon": {
        log: AuditLogEvent.GuildUpdate,
        controller: guildUpdateProtectionController
    },
    "prune": {
        log: AuditLogEvent.MemberPrune,
        controller: PruneProtectionController
    },
    "vanity": {
        log: AuditLogEvent.GuildUpdate,
        controller: guildUpdateProtectionController
    },
    "emoji_delete": {
        log: AuditLogEvent.EmojiDelete,
        controller: EmojiDeleteProtectionController
    },
    "emoji_create": {
        log: AuditLogEvent.EmojiCreate,
        controller: EmojiCreateProtectionController
    },
    "emoji_update": {
        log: AuditLogEvent.EmojiUpdate,
        controller: EmojiUpdateProtectionController
    },
    "invite_delete": {
        log: AuditLogEvent.InviteDelete,
        controller: InviteDeleteProtectionController
    },
    "bot_add": {
        log: AuditLogEvent.BotAdd,
        controller: BotAddProtectionController
    },
    "dangerous_role": {
        log: AuditLogEvent.RoleUpdate,
        controller: RoleUpdateProtectionController
    },
    "member_dangerous": {
        log: AuditLogEvent.MemberRoleUpdate,
        controller: MemberDangerousProtectionController
    },
    "message_pin": {
        log: AuditLogEvent.MessagePin,
        controller: MessagePinProtectionController
    },
    "message_unpin": {
        log: AuditLogEvent.MessageUnpin,
        controller: MessageUnPinProtectionController
    },
} as const;

type ProtectionTypeKeys = keyof typeof ProtectionTypes;

export default async function ProtectionHandler(runtime: BotRuntime, auditLog: GuildAuditLogsEntry, guild: Guild) {
    try {
        const { action, executorId, changes } = auditLog;


        const protectionType = Object.keys(ProtectionTypes).find(
            (type) => ProtectionTypes[type as ProtectionTypeKeys].log === action
        ) as ProtectionTypeKeys | undefined;
        if (!protectionType) return;

        if (protectionType === "member_dangerous") {
            let addedRoles = changes.find((ccb) => ccb.key === "$add");
            if (!addedRoles || !addedRoles.new) return;
            const roles: Role[] = [];
            await Promise.all(
                addedRoles.new.map(async (role) => {
                    let cb = guild.roles.cache.get(role.id);
                    try {
                        if (!cb) cb = await guild.roles.fetch(role.id) ?? undefined;
                    } catch (err) { }
                    if (cb) {
                        roles.push(cb);
                    }
                })
            );
            const hasDangerousRole = roles.some((role) => new PermissionsBitField(`${role.permissions.bitfield}`).has("Administrator") || new PermissionsBitField(`${role.permissions.bitfield}`).has("ManageGuild"))
            if (!hasDangerousRole) return;
        }

        if (protectionType === "dangerous_role") {
            const permissions = changes.find((xc) => xc.key === "permissions")
            if (permissions && permissions.old && permissions.new) {
                const oldPermissions = new PermissionsBitField(BigInt(permissions.old));
                const newPermissions = new PermissionsBitField(BigInt(permissions.new));

                const addedAdminOrManageGuild =
                    !oldPermissions.has("Administrator") && newPermissions.has("Administrator") ||
                    !oldPermissions.has("ManageGuild") && newPermissions.has("ManageGuild");
                if (!addedAdminOrManageGuild) return;
            }
        }

        const pluginEnabled = await PluginsSchema.findOne({ guildId: guild.id, name: "protection", enabled: true });
        if (!pluginEnabled) return;

        let executorAsMember;
        try {
            executorAsMember = await guild.members.fetch(executorId ?? auditLog.executor?.id ?? "");
        } catch {}
        if (!executorAsMember) return;

        if (executorAsMember.id === guild.ownerId || executorAsMember.roles.highest.position > (guild.members.me?.roles.highest.position ?? 0) || runtime.discord.user?.id === executorAsMember.id) return;

        const serverSettings = await ServersSchema.findOne({ serverId: guild.id });
        const lang = serverSettings?.language as AvailableLanguages ?? "en";

        const executorRoles = executorAsMember.roles.cache.map(role => role.id);

        const ProtectionSchema = await ProtectionModel.findOne({ guildId: guild.id, type: protectionType, enabled: true });
        if (!ProtectionSchema) return;

        const hasWhitelistRole = executorRoles.some(role => ProtectionSchema.whitelist.includes(role));
        if (hasWhitelistRole) return;

        let userUsage = await ProtectionUsageModel.find({ guildId: guild.id, user: executorAsMember.user.id, type: protectionType });
        const createdUsage = await ProtectionUsageModel.create({
            guildId: guild.id,
            user: executorAsMember.user.id,
            type: protectionType
        });
        userUsage.push(createdUsage);

        const [limitingNumber, limitingUnit] = ProtectionSchema.limitTime.split("_");
        const timeBeforeDate = Date.now() - ms(`${limitingNumber}${limitingUnit}`);
        if (ProtectionSchema.limiting) {
            userUsage = userUsage.filter(usage => usage.date >= timeBeforeDate);
        }

        const logChannel = guild.channels.cache.get(ProtectionSchema.channel);
        if (ProtectionSchema.limit > userUsage.length) {
            if (!logChannel) return;

            try {
                (logChannel as TextChannel).send({
                    content: `> ` + translate({
                        to: lang,
                        key: `protection.global.usage.still`
                    })
                        .replace("[user]", `${executorAsMember}`)
                        .replace("[type]", protectionType)
                        .replace("[limit]", `${userUsage.length}`)
                        .replace("[usage]", (`${ProtectionSchema.limit - userUsage.length}`))
                });
            } catch (err) { console.log(err) }
            return;
        }
        const targetId = auditLog.targetId
        await ProtectionTypes[protectionType].controller({ runtime, settings: ProtectionSchema, guild, member: executorAsMember, target: targetId, lang, channel: logChannel, Log: auditLog });
    } catch (err) {
        console.log(err)
    }
}
