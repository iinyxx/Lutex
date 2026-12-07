interface functionOption {
    roles: string[];
    memberRoles: string[];
    type: "enabled" | "disabled"
}

export default function LogsCheckRolesValidation({ roles, memberRoles, type }: functionOption): boolean {
    if (roles.length === 0) return true;
    if (type === "disabled") { // ignore all roles except those in 'roles'
        if (!memberRoles.some((role) => roles.includes(role))) return false;
    }

    if (type === "enabled") { // target all roles except those in 'roles'
        if (memberRoles.some((role) => roles.includes(role))) return false;
    }
    return true;
}
