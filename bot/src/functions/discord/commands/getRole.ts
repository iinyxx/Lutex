import { extractRoleId } from "@functions/javascript/utils";
import GlobalCommandsConfig from "@interfaces/globalCommandsConfig";
import { Role, Message } from "discord.js";

export default async function getRole({ message, options, name }: { message: Message, options: GlobalCommandsConfig, name: string }): Promise<Role | null> {
    try {
        const { guild } = message;
        if (!guild) return null;

        const firstSpaceIndex = message.content.indexOf(" ");
        const messageWithoutCommand =
            firstSpaceIndex !== -1 && firstSpaceIndex < message.content.length - 1
                ? message.content.substring(firstSpaceIndex + 1).split(" ").filter((str) => str.length > 0)
                : null;

        if (!messageWithoutCommand || messageWithoutCommand.length < options.options.filter((opt) => opt.required === true).length) return null;

        const roleToGet = options.options.findIndex((opt) => opt.name === name);
        const RoleMessage = roleToGet === options.options.length - 1
            ? messageWithoutCommand.slice(roleToGet).join(" ")
            : messageWithoutCommand[roleToGet];

        if (!RoleMessage) return null;

        const roleId = extractRoleId(RoleMessage);

        if (roleId) {
            let role = guild.roles.cache.get(roleId) || null;
            if (!role) role = await guild.roles.fetch(roleId);
            return role ?? null;
        }

        if (RoleMessage.length <= 2) return null;

        const roles = guild.roles.cache;
        const bestMatch = findBestMatchingRole(roles, RoleMessage);

        return bestMatch;
    } catch (err) {
        console.error("[ERROR]", err);
        return null;
    }
}

function findBestMatchingRole(roles: Map<string, Role>, query: string): Role | null {
    let bestMatch: Role | null = null;
    let lowestDistance = Infinity;

    query = query.toLowerCase();

    for (const role of roles.values()) {
        const roleName = role.name.toLowerCase();
        if (roleName === query) {
            return role;
        }
    }

    for (const role of roles.values()) {
        const roleName = role.name.toLowerCase();
        if (roleName.replace(/\s/g, "") === query.replace(/\s/g, "")) {
            return role;
        }
    }

    for (const role of roles.values()) {
        const roleName = role.name.toLowerCase();
        const distance = levenshteinDistance(roleName, query);

        if (distance < lowestDistance) {
            lowestDistance = distance;
            bestMatch = role;
        }
    }

    return lowestDistance <= 2 ? bestMatch : null;
}

function levenshteinDistance(a: string, b: string): number {
    const dp: number[][] = Array.from({ length: a.length + 1 }, () => Array(b.length + 1).fill(0));

    for (let i = 0; i <= a.length; i++) dp[i][0] = i;
    for (let j = 0; j <= b.length; j++) dp[0][j] = j;

    for (let i = 1; i <= a.length; i++) {
        for (let j = 1; j <= b.length; j++) {
            dp[i][j] = Math.min(
                dp[i - 1][j] + 1,
                dp[i][j - 1] + 1,
                dp[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)
            );
        }
    }

    return dp[a.length][b.length];
}