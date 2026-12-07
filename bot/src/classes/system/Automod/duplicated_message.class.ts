interface Message {
    date: number;
    content: string;
}

class User {
    guild: string;
    user: string;
    messages: Message[];
    count: number;

    constructor(guild: string, user: string, _message: Message[], count: number) {
        this.guild = guild
        this.user = user
        this.messages = []
        this.count = count
    }
}


class DuplicatedMessageManager {

    users: User[];

    constructor() {
        this.users = [];
    }

    addMessage(user: string, guild: string, message: string) {

        const foundUser = this.users.find((u) => u.user === user && u.guild === guild)
        if (!foundUser) {
            this.users.push(
                new User(guild, user, [], 0)
            )
            return;
        }
        foundUser.messages.push({
            content: message,
            date: Date.now()
        })
    }

    checkAndReset(user: string, guild: string, time: number): number {
        const timeOlder = Date.now() - time;

        // Find the user in the list
        const userFound = this.users.find((u) => u.user === user && u.guild === guild);
        if (!userFound) return 0;

        const filteredMessages = userFound.messages.filter((m) => m.date >= timeOlder);

        if (filteredMessages.length === 0) {
            userFound.messages = [];
            return 0;
        }

        const contentCounts = new Map<string, number>();
        filteredMessages.forEach((message) => {
            contentCounts.set(message.content, (contentCounts.get(message.content) || 0) + 1);
        });

        let totalLength = 0;
        contentCounts.forEach((count) => {
            if (count >= 2) {
                totalLength += count;
            }
        });

        userFound.messages = filteredMessages;

        return totalLength;
    }

}

export default DuplicatedMessageManager