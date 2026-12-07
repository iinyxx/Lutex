"use client";

import API from "@axios/api";
import { useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import useGuildStore from "@store/guild/guildStore";

interface UseGuildConfigQueryOptions<TData> {
    feature: string;
    endpoint: string;
    select: (response: any) => TData;
    hydrate: (guildId: string, data: TData) => void;
    editorGuildId: string | null;
}

export function useGuildConfigQuery<TData>({
    feature,
    endpoint,
    select,
    hydrate,
    editorGuildId,
}: UseGuildConfigQueryOptions<TData>) {
    const guildId = useGuildStore((state) => state.guild?.id);
    const query = useQuery({
        queryKey: guildId
            ? ["guild", guildId, feature]
            : ["guild", "unselected", feature],
        enabled: Boolean(guildId),
        queryFn: async () => {
            if (!guildId) throw new Error("Guild is unavailable");
            const response = await API.get(
                endpoint.replace(":guildId", guildId),
            );
            return select(response.data);
        },
    });

    useEffect(() => {
        if (guildId && query.isSuccess) hydrate(guildId, query.data);
    }, [guildId, query.data, query.isSuccess, hydrate]);

    return {
        guildId,
        query,
        status: query.isError
            ? (query.error as { status?: number }).status === 403
                ? "forbidden"
                : "error"
            : query.isSuccess && editorGuildId === guildId
              ? "loaded"
              : "loading",
    } as const;
}
