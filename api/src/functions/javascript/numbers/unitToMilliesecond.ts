export type TimeUnit = "s" | "m" | "h" | "d" | "mo";

export default function UnitsToMilliseconds(timeValue: number, timeUnit: TimeUnit): number {
    const timeMultipliers: Record<TimeUnit, number> = {
        s: 1000,
        m: 60 * 1000,
        h: 60 * 60 * 1000,
        d: 24 * 60 * 60 * 1000,
        mo: 30 * 24 * 60 * 60 * 1000
    };

    if (!timeMultipliers[timeUnit]) {
        console.error("Invalid time unit selected");
        return 0;
    }

    return timeValue * timeMultipliers[timeUnit];
}
