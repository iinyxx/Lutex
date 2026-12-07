import { initializeBot } from "./startup/initializeBot";

import { stopTimers } from "./scheduling/timers";

function shutdown() {
    stopTimers();
    process.exit(0);
}

process.once("SIGTERM", shutdown);
process.once("SIGINT", shutdown);
await initializeBot();
