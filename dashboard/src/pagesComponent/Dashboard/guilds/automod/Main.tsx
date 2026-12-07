"use client";

import useAutomodStore from "@/global/store/database/guilds/automod/automod.store";
import useGuildStore from "@store/guild/guildStore";
import ModsListComponent from "./components/ModsList";
import UnsavedChanges from "@/components/ui/UnsavedChanges";
import AutomodLoadingUi from "./LoadingUi";
import ErrorPreview from "@/components/utilities/errorPreview";
import { useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import axios, { type AxiosError } from "axios";
import {
    fetchGuildAutomod,
    guildAutomodQueryKey,
} from "@functions_api/queries/automod";
import { Button } from "@/components/ui/button";
import { useTranslations } from "next-intl";

export default function AutoModerationComponent() {
    const {
        hasDataChanged,
        isSaving,
        resetData,
        handleSave,
        setQueryAutomod,
        editorGuildId,
    } = useAutomodStore();
    const guildId = useGuildStore((state) => state.guild?.id);
    const automodQuery = useQuery({
        queryKey: guildId
            ? guildAutomodQueryKey(guildId)
            : ["guild", "unselected", "automod"],
        enabled: Boolean(guildId),
        queryFn: async () => {
            if (!guildId) throw new Error("Guild is unavailable");
            return fetchGuildAutomod(guildId);
        },
    });

    const t = useTranslations("dashboard.automod-page");

    useEffect(() => {
        if (guildId && automodQuery.data) {
            setQueryAutomod(guildId, automodQuery.data);
        }
    }, [guildId, automodQuery.data, setQueryAutomod]);

    const status = automodQuery.isError
        ? (automodQuery.error as AxiosError).status === 403
            ? "forbidden"
            : "error"
        : editorGuildId === guildId && automodQuery.data
          ? "loaded"
          : "loading";

    if (status === "loading") return <AutomodLoadingUi />;
    if (status === "forbidden") return <ErrorPreview type="Forbidden" />;
    if (status === "error")
        return (
            <div role="alert" className="rounded-xl bg-card p-6">
                <p className="text-foreground">{t("loadError")}</p>
                <Button
                    variant="outline"
                    className="mt-4"
                    onClick={() => void automodQuery.refetch()}
                >
                    {t("retry")}
                </Button>
            </div>
        );

    return (
        <div>
            <ModsListComponent />
            <UnsavedChanges
                show={hasDataChanged()}
                loading={isSaving}
                handleReset={() => resetData()}
                handleSave={() => handleSave()}
            />
        </div>
    );
}
