export default function checkDiscordInvite(content: string, allowedLinks: string[]): boolean {
    const normalizedAllowedLinks = allowedLinks.map(link => {
        const parts = link.split(/[\/\\]/);
        return parts[parts.length - 1];
    });

    const inviteRegex = /(discord(?:app)?\.com[\/\\]invite[\/\\]|discord\.gg[\/\\]|\.gg[\/\\])([a-zA-Z0-9-]+)/g;

    let match;
    while ((match = inviteRegex.exec(content)) !== null) {
        const inviteCode = match[2];
        if (!normalizedAllowedLinks.includes(inviteCode)) {
            return true;
        }
    }

    return false;
}