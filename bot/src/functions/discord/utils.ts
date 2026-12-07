export function extractDiscordIdFromImage(url: string): string | null {
    const match = url.match(/avatars\/(\d+)\//);
    return match ? match[1] : null;
}