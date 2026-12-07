class User {
    id: string;
    command: string;
    lastTime: number;
    warned: boolean;

    constructor(id: string, command: string, lastTime: number | undefined) {
        this.id = id;
        this.command = command;
        this.lastTime = lastTime ?? Date.now();
        this.warned = false;
    }
}

class CommandsTimeoutsManager {
    users: User[];

    constructor() {
        this.users = [];
    }

    checkUser(id: string, commandName: string, lastTime?: number): { user: User | null; existed: boolean } {
        let user = this.users.find(u => u.id === id && u.command === commandName);

        if (user) {
            return {
                user: user,
                existed: true
            };
        }

        user = new User(id, commandName, lastTime);
        this.users.push(user);
        return {
            user: user,
            existed: false
        };
    }

    updateDate(id: string, commandName: string) {
        const user = this.users.find(u => u.id === id);

        if (user) {
            user.lastTime = Date.now();
            user.command = commandName;
        }
    }

    markAsWarned(id: string, commandName: string) {
        const user = this.users.find(u => u.id === id && u.command === commandName);
        if (user) {
            user.warned = true
        }
    }

    removeWarn(id: string, commandName: string) {
        const user = this.users.find(u => u.id === id && u.command === commandName);
        if (user) {
            user.warned = false
        }
    }
}

export default CommandsTimeoutsManager;
