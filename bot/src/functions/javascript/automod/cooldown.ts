type levels = "veryfast" | "fast" | "moderate" | "slow" | "veryslow";

export default function calculateCooldown(messageCount: number, level: levels): number {
    const maxCooldown = 21600;
    const minCooldown = 0;

    messageCount = Math.max(1, messageCount);

    let cooldownFactor = Math.pow(messageCount, 0.8);

    switch (level) {
        case "veryfast":
            cooldownFactor *= 0.1;
            break;
        case "fast":
            cooldownFactor *= 0.25; 
            break;
        case "moderate":
            cooldownFactor *= 0.4;
            break;
        case "slow":
            cooldownFactor *= 0.6;
            break;
        case "veryslow":
            cooldownFactor *= 0.7;
            break;
        default:
            break;
    }
    const cooldown = Math.min(Math.max(minCooldown, Math.floor(cooldownFactor)), maxCooldown);
    return cooldown;
}
