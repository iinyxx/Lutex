import { scheduleAt } from "../../../scheduling/timers";

export { cancelTimer as clearUTimeout } from "../../../scheduling/timers";

export function setUTimeout(callback: () => void | Promise<void>, delay: number): string {
    return scheduleAt(Date.now() + delay, callback);
}
