interface functionOption {
    channels: string[];
    selectedChannel: string;
    type: "enabled" | "disabled"
}

export default function LogsCheckChannelsValidation({ channels, selectedChannel, type }: functionOption): boolean {
    if (channels.length === 0) return true;
    if (type === "disabled") { // ignore all roles except those in 'roles'
        if (!channels.includes(selectedChannel)) return false;
    }

    if (type === "enabled") { // target all roles except those in 'roles'
        if (channels.includes(selectedChannel)) return false;
    }
    return true;
}
