"use client";
import GuildUpdateStream from "./GuildUpdateStream";
import useGuildStore from "@store/guild/guildStore";
import type { DashboardGuild } from "@store/guild/guildStore";
import { useLayoutEffect } from "react";

interface GuildProviderProps {
    initialGuild: DashboardGuild;
    children: React.ReactNode;
}

const GuildProvider: React.FC<GuildProviderProps> = ({
    initialGuild,
    children,
}) => {
    useLayoutEffect(() => {
        useGuildStore.setState({ guild: initialGuild });
    }, [initialGuild]);

    return (
        <>
            <GuildUpdateStream guild={initialGuild.id} />
            {children}
        </>
    );
};

export default GuildProvider;
