import translate from "@functions/javascript/translations/translate";
import AvailableLanguages from "@interfaces/AvailableLanguages";
import { GuildAuditLogsEntry, Role } from "discord.js";

function getRolesUpdated(auditLog: GuildAuditLogsEntry, lang: AvailableLanguages): string {
    const { changes, target } = auditLog;

    const addedRoles: Role[] = (changes.find((change) => change.key === "$add")?.new as Role[]) || [];
    const removedRoles: Role[] = (changes.find((change) => change.key === "$remove")?.new as Role[]) || [];

    let message = `${translate({ to: lang, key: "audit-logs.actions.member_roles_update.user_updated" })}: ${target}\n`;

    if (addedRoles.length > 0) {
        message += `- ${translate({ to: lang, key: "audit-logs.actions.member_roles_update.added_roles" })}: ${addedRoles.map((role) => `<@&${role.id}> `).join(", ")}`;
    }

    if (removedRoles.length > 0) {
        message += `- ${translate({ to: lang, key: "audit-logs.actions.member_roles_update.removed_roles" })}: ${removedRoles.map((role) => `<@&${role.id}> `).join(", ")}`;
    }

    return message;
}

export default getRolesUpdated;
