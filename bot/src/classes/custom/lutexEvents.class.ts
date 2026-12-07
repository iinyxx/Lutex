import { EventEmitter } from 'events';
import LutexEvents from '@interfaces/LutexEvents';

class BotEvents extends EventEmitter {
    constructor() {
        super();
    }

    listen<T extends keyof LutexEvents>(eventName: T, listener: (...args: LutexEvents[T]) => void) {
        this.on(eventName, listener);
    }

    emitEvent<T extends keyof LutexEvents>(eventName: T, ...args: LutexEvents[T]) {
        this.emit(eventName, ...args);
    }
}

export default BotEvents;
