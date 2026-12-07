import { randomUUID } from "node:crypto";

const maxDelay = 2 ** 31 - 1;
const timers = new Map<string, ReturnType<typeof setTimeout>>();
let stopped = false;

export function scheduleAt(deadline: number, callback: () => void): string {
    if (!Number.isFinite(deadline)) throw new RangeError("Invalid timer deadline");
    const id = randomUUID();
    function arm() {
        if (stopped) return;
        const delay = Math.max(1, Math.min(deadline - Date.now(), maxDelay));
        timers.set(id, setTimeout(() => {
            timers.delete(id);
            if (Date.now() < deadline) arm();
            else callback();
        }, delay));
    }
    arm();
    return id;
}

export function cancelTimer(id: string) {
    clearTimeout(timers.get(id));
    timers.delete(id);
}

export function stopTimers() {
    stopped = true;
    for (const timer of timers.values()) clearTimeout(timer);
    timers.clear();
}

export function scheduleRecurring(lastRun: number, period: number, run: (started: number) => Promise<void>) {
    if (!Number.isFinite(period) || period <= 0) throw new RangeError("Invalid recurrence period");
    async function tick() {
        const started = Date.now();
        try {
            await run(started);
        } catch {
            // Retry at the next scheduled run. A failed run does not advance the saved date.
        } finally {
            const next = started + period;
            scheduleAt(next > Date.now() ? next : Date.now() + period, tick);
        }
    }
    scheduleAt(lastRun + period, tick);
}
