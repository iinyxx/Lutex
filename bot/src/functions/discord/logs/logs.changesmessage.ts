import translate from "@functions/javascript/translations/translate";
import formatString from "./logs.formatstring";
import AvailableLanguages from "@interfaces/AvailableLanguages";
import { AuditLogChange } from "discord.js";

function getChangesMessage(changes: AuditLogChange[], lang: AvailableLanguages = "en"): string[] {

    const formattedChanges = changes.map((change) => {
        return `**${formatString(change.key)}** ${translate({ to: lang, key: "audit-logs.global.changes" })}\n\`\`\`${translate({ to: lang, key: "audit-logs.global.old" })}: ${change.old}\n${translate({ to: lang, key: "audit-logs.global.new" })}: ${change.new}\`\`\``;
    });

    return formattedChanges;
}

export default getChangesMessage;
