class User {
    user: string;
    guild: string;
    texts: number[];

    constructor(user: string, guild: string, texts: number[]) {
        this.guild = guild
        this.texts = texts
        this.user = user
    }
}

class DuplicatedTextManager {
    users: User[];

    constructor() {
        this.users = [];
    }

    addUser(user: string, guild: string) {
        const userFound = this.users.find((u) => u.guild === guild && u.user === user)
        if (userFound) return;

        this.users.push({
            user,
            guild,
            texts: []
        })
    }

    addMessage(user: string, guild: string, number: number, time: number) {
        const userFound = this.users.find((u) => u.guild === guild && u.user === user)
        const newMessages = Array.from({ length: number }, () => Date.now());
        if (!userFound) {
            this.users.push({
                user,
                guild,
                texts: newMessages
            })
            return newMessages.length;
        }
        const DateBeforeTime = Date.now() - time
        userFound.texts.push(...newMessages);

        const length = userFound.texts.filter((text) => text >= DateBeforeTime).length

        userFound.texts = userFound.texts.filter((text) => text >= DateBeforeTime)

        return length
    }

    resetUser(user: string, guild: string) {
        const userFound = this.users.find((u) => u.guild === guild && u.user === user)
        if (!userFound) return;

        userFound.texts = []
    }

    getMessageCountPerTime(user: string, guild: string, time: number): number {
        const DateBeforeTime = Date.now() - time

        const userFound = this.users.find((u) => u.guild === guild && u.user === user)
        if (!userFound) return 0

        return userFound.texts.filter((text) => text >= DateBeforeTime).length
    }

}

export default DuplicatedTextManager;