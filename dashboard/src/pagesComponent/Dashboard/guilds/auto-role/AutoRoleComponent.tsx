"use client";

import ErrorPreview from "@/components/utilities/errorPreview";
import useAutoRoleStore from "@store/database/guilds/auto-role/AutoRoleStore";
import AutoRolesMainRoles from "./components/MainRoles";
import CustomAutoRoles from "./components/CustomRoles";
import UnsavedChanges from "@/components/ui/UnsavedChanges";
import { useTranslations } from "next-intl";
import AutoRoleLoadingUi from "./components/LoadingUi";
import { useEffect } from "react";
import { Button } from "@/components/ui/button";
import { useQuery } from "@tanstack/react-query";
import useGuildStore from "@store/guild/guildStore";
import API from "@axios/api";
import axios, { type AxiosError } from "axios";

export default function AutoRoleComponent() {
    const t = useTranslations("dashboard.auto-roles.toast");
    const page = useTranslations("dashboard.auto-roles");
    const {
        hasDataChanged,
        isSaving,
        resetData,
        saveChanges,
        setQueryAutoRole,
        editorGuildId,
    } = useAutoRoleStore();
    const guildId = useGuildStore((state) => state.guild?.id);
    const autoRoleQuery = useQuery({
        queryKey: guildId
            ? ["guild", guildId, "auto-role"]
            : ["guild", "unselected", "auto-role"],
        enabled: Boolean(guildId),
        queryFn: async () => {
            if (!guildId) throw new Error("Guild is unavailable");
            const response = await API.get(`/guild/${guildId}/auto-role`);
            return response.data?.autorole;
        },
    });

    useEffect(() => {
        if (guildId && autoRoleQuery.data) {
            setQueryAutoRole(guildId, autoRoleQuery.data);
        }
    }, [guildId, autoRoleQuery.data, setQueryAutoRole]);

    const status = autoRoleQuery.isError
        ? (autoRoleQuery.error as AxiosError).status === 403
            ? "forbidden"
            : "error"
        : editorGuildId === guildId && autoRoleQuery.data
          ? "loaded"
          : "loading";

    return (
        <div className="relative flex flex-col gap-8 pb-24">
            {status === "forbidden" ? (
                <ErrorPreview type="Forbidden" />
            ) : status === "loading" ? (
                <AutoRoleLoadingUi />
            ) : status === "error" ? (
                <div role="alert" className="rounded-xl bg-card p-6">
                    <p className="text-foreground">{page("loadError")}</p>
                    <Button
                        variant="outline"
                        className="mt-4"
                        onClick={() => void autoRoleQuery.refetch()}
                    >
                        {page("retry")}
                    </Button>
                </div>
            ) : (
                <div className="flex flex-col gap-5">
                    <AutoRolesMainRoles />
                    <CustomAutoRoles />
                </div>
            )}

            <UnsavedChanges
                show={hasDataChanged()}
                loading={isSaving}
                handleReset={() => resetData()}
                handleSave={() => saveChanges(t)}
            />
        </div>
    );
}
