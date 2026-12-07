const timeUnitsToMs = {
    s: 1000,
    seconds: 1000,
    m: 60 * 1000,
    minutes: 60 * 1000,
    h: 60 * 60 * 1000,
    hours: 60 * 60 * 1000,
    d: 24 * 60 * 60 * 1000,
    days: 24 * 60 * 60 * 1000,
    w: 7 * 24 * 60 * 60 * 1000,
    weeks: 7 * 24 * 60 * 60 * 1000,
    mo: 30 * 24 * 60 * 60 * 1000,
    months: 30 * 24 * 60 * 60 * 1000,
    y: 365 * 24 * 60 * 60 * 1000,
    years: 365 * 24 * 60 * 60 * 1000,
};

export default function ms(input: string): number | null {
    if (typeof input !== "string") return null;

    const regex =
        /(\d+)\s*(s|seconds?|m|minutes?|h|hours?|d|days?|w|weeks?|mo|months?|y|years?)/g;
    let match: RegExpExecArray | null;
    let totalMs = 0;

    while ((match = regex.exec(input)) !== null) {
        const value = parseInt(match[1], 10);
        const unit = match[2].toLowerCase() as keyof typeof timeUnitsToMs;

        if (isNaN(value) || !timeUnitsToMs[unit]) return null;
        totalMs += value * timeUnitsToMs[unit];
    }

    return totalMs > 0 ? totalMs : null;
}

export function msToTimeString(ms: number): string {
    const seconds = Math.floor(ms / 1000);
    const minutes = Math.floor(seconds / 60);
    const hours = Math.floor(minutes / 60);
    const days = Math.floor(hours / 24);

    if (ms < 1000) {
        return `${ms} ms`;
    } else if (seconds < 60) {
        return `${seconds} second${seconds !== 1 ? "s" : ""}`;
    } else if (minutes < 60) {
        return `${minutes} minute${minutes !== 1 ? "s" : ""}`;
    } else if (hours < 24) {
        return `${hours} hour${hours !== 1 ? "s" : ""}`;
    } else {
        return `${days} day${days !== 1 ? "s" : ""}`;
    }
}
