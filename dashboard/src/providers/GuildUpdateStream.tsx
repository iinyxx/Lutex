import { useEffect } from "react";
import { guildUpdateSchema } from "@lutex/contracts/guild-update";
import type { GuildRole } from "@store/guild/guildStore";
import config from "@config";
import useGuildStore from "@store/guild/guildStore";

interface StreamProps {
    guild: string;
}

const GuildUpdateStream = ({ guild }: StreamProps) => {
    const updateRoles = useGuildStore((state) => state.updateRole);
    const removeRole = useGuildStore((state) => state.removeRole);
    const updateChannels = useGuildStore((state) => state.updateChannel);
    const removeChannels = useGuildStore((state) => state.removeChannel);
    const updatePosition = useGuildStore((state) => state.updateClientPosition);

    useEffect(() => {
        if (!guild) return;

        const apiUrl = config.api.replace(/\/$/, "");
        const stream = new EventSource(
            `${apiUrl}/guild/${encodeURIComponent(guild)}/events`,
            { withCredentials: true },
        );

        stream.addEventListener("guild-update", (event) => {
            let payload: unknown;
            try {
                payload = JSON.parse((event as MessageEvent<string>).data);
            } catch {
                return;
            }

            const parsed = guildUpdateSchema.safeParse(payload);
            if (!parsed.success || parsed.data.guildId !== guild) return;

            switch (parsed.data.kind) {
                case "guild-updated": {
                    const details = parsed.data.guild;
                    useGuildStore.setState(state => state.guild?.id === guild
                        ? { guild: { ...state.guild, ...details } } : {});
                    return;
                }
                case "role-updated":
                    updateRoles(parsed.data.role as unknown as GuildRole);
                    updatePosition(parsed.data.clientPosition);
                    return;
                case "role-deleted":
                    removeRole(parsed.data.roleId);
                    updatePosition(parsed.data.clientPosition);
                    return;
                case "channel-updated":
                    updateChannels(parsed.data.channel);
                    return;
                case "channel-deleted":
                    removeChannels(parsed.data.channelId);
                    return;
                case "client-position-updated":
                    updatePosition(parsed.data.clientPosition);
                    return;
            }
        });

        return () => stream.close();
    }, [
        guild,
        removeChannels,
        removeRole,
        updateChannels,
        updatePosition,
        updateRoles,
    ]);

    return null;
};

export default GuildUpdateStream;
