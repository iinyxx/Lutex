import translate from "@functions/javascript/translations/translate";
import AvailableLanguages from "@interfaces/AvailableLanguages";
import { GuildAuditLogsEntry, PermissionsBitField, Role, GuildMember, Snowflake } from "discord.js";

const convertPermissions = (permissions: string | undefined): string => {
    if (!permissions) return "";
    try {
        return new PermissionsBitField(BigInt(permissions)).toArray().join(" ");
    } catch (error) {
        console.error("Error converting permissions:", error);
        return "";
    }
};

const isRole = (extra: any): extra is Role => {
    return extra && extra.id && 'name' in extra && 'permissions' in extra;
};

const isGuildMember = (extra: any): extra is GuildMember => {
    return extra && extra.id && 'user' in extra;
};

const isTargetWithId = (target: any): target is { id: Snowflake } => {
    return target && typeof target.id === 'string';
};

export default function getPermissionsChange(auditLog: GuildAuditLogsEntry, lang: AvailableLanguages): string {
    try {
        const { changes, target, extra } = auditLog;

        if (!isTargetWithId(target)) {
            return translate({ to: lang, key: "audit-logs.global.perms.no-data" });
        }

        if (!extra || !changes) {
            return translate({ to: lang, key: "audit-logs.global.perms.no-data" });
        }

        let roleOrMember = "";

        if (isRole(extra)) {
            roleOrMember = `<@&${extra.id}>`;
        } else if (isGuildMember(extra)) {
            roleOrMember = `<@${extra.id}>`;
        }

        const allowedPerms = changes.find((change) => change.key === "allow");
        const disallowedPerms = changes.find((change) => change.key === "deny");

        const allowedOldPerms = convertPermissions(allowedPerms?.old);
        const allowedNewPerms = convertPermissions(allowedPerms?.new);
        const disallowedOldPerms = convertPermissions(disallowedPerms?.old);
        const disallowedNewPerms = convertPermissions(disallowedPerms?.new);

        const text = `
**${translate({ to: lang, key: "audit-logs.global.perms.changed-for" })}**: ${roleOrMember}
**${translate({ to: lang, key: "audit-logs.global.perms.tg-channel" })}**: <#${target.id}>
- ${translate({ to: lang, key: "audit-logs.global.channel.perms.allow" })}
  - ${translate({ to: lang, key: "audit-logs.global.perms.old-perms" })}: ${allowedOldPerms}
  - ${translate({ to: lang, key: "audit-logs.global.perms.new-perms" })}: ${allowedNewPerms}
- ${translate({ to: lang, key: "audit-logs.global.channel.perms.deny" })}
  - ${translate({ to: lang, key: "audit-logs.global.perms.old-perms" })}: ${disallowedOldPerms}
  - ${translate({ to: lang, key: "audit-logs.global.perms.new-perms" })}: ${disallowedNewPerms}
`;

        return text;
    } catch (err) {
        console.error("Error processing permissions change:", err);
        return translate({ to: lang, key: "audit-logs.global.perms.no-data" });
    }
}
