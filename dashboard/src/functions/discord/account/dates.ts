export function getDiscordAccountCreationDate(userId: string): Date {
    const DISCORD_EPOCH = 1420070400000n;
    const snowflake = BigInt(userId);
    const timestamp = Number((snowflake >> 22n) + DISCORD_EPOCH);
    return new Date(timestamp);
}
