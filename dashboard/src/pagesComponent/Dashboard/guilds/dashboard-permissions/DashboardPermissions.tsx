"use client";

import { useEffect } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import axios, { AxiosError } from "axios";
import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";
import ErrorPreview from "@/components/utilities/errorPreview";
import useGuildDashboardPermissionsStore from "@/global/store/database/guilds/dashboard-permissions/DashboardPermissionsStore";
import useNotificationsStore from "@/global/store/ui/NotificationsStore";
import useGuildStore from "@store/guild/guildStore";
import UnsavedChanges from "@ui/UnsavedChanges";
import { apiErrorResponseSchema } from "@lutex/contracts/guild-commands";
import {
    type DashboardPermissionPage,
    type DashboardPermissionsPatchRequest,
} from "@lutex/contracts/dashboard-permissions";
import DashboardPermsPages from "./components/PagesComponent";
import DashPermsLoadingUi from "./components/loadingUi";
import {
    dashboardPermissionsQueryKey,
    fetchDashboardPermissions,
    saveDashboardPermissions,
} from "@functions_api/queries/dashboardPermissions";

export default function DashboardPermissionsPage() {
    const t = useTranslations("dashboard.dashboard-permissions");
    const queryClient = useQueryClient();
    const guildId = useGuildStore((state) => state.guild?.id);
    const editorGuildId = useGuildDashboardPermissionsStore(
        (state) => state.editorGuildId,
    );
    const hasDataChanged = useGuildDashboardPermissionsStore(
        (state) => state.hasDataChanged,
    );
    const resetData = useGuildDashboardPermissionsStore(
        (state) => state.resetData,
    );
    const setQueryPermissions = useGuildDashboardPermissionsStore(
        (state) => state.setQueryPermissions,
    );

    const queryKey = guildId
        ? dashboardPermissionsQueryKey(guildId)
        : (["guild", "unselected", "dashboard-permissions"] as const);
    const permissionsQuery = useQuery({
        queryKey,
        enabled: Boolean(guildId),
        queryFn: async () => {
            if (!guildId) throw new Error("Guild is unavailable");
            return fetchDashboardPermissions(guildId);
        },
    });

    useEffect(() => {
        if (guildId && permissionsQuery.data) {
            setQueryPermissions(guildId, permissionsQuery.data);
        }
    }, [guildId, permissionsQuery.data, setQueryPermissions]);

    const saveMutation = useMutation({
        mutationFn: async (
            targetGuildId: string,
        ): Promise<DashboardPermissionPage[]> => {
            const { initialPermissions, permissions } =
                useGuildDashboardPermissionsStore.getState();
            const changedPermissions = permissions.filter((permission) => {
                const initial = initialPermissions.find(
                    (page) => page.page === permission.page,
                );
                return (
                    initial &&
                    JSON.stringify(initial) !== JSON.stringify(permission)
                );
            });
            const payload: DashboardPermissionsPatchRequest = {
                permissions: changedPermissions,
            };
            await saveDashboardPermissions(targetGuildId, payload);
            return permissions;
        },
        onSuccess: (savedPermissions, targetGuildId) => {
            useGuildDashboardPermissionsStore
                .getState()
                .acceptSavedPermissions(targetGuildId, savedPermissions);
            queryClient.setQueryData(
                dashboardPermissionsQueryKey(targetGuildId),
                savedPermissions,
            );
            useNotificationsStore.getState().addNotifications({
                type: "success",
                time: 3500,
                message: t("toast_saving.success.updated.message"),
                title: t("toast_saving.success.updated.title"),
            });
        },
        onError: (error) => {
            const axiosError = error as AxiosError;
            const parsedError = apiErrorResponseSchema.safeParse(
                axiosError.response?.data,
            );
            const errorMessage = parsedError.success
                ? parsedError.data.errors
                : "";

            if (
                axiosError.response?.status === 400 &&
                errorMessage === "unknown page exists in the request"
            ) {
                useNotificationsStore.getState().addNotifications({
                    type: "failed",
                    time: 3500,
                    message: t("toast_saving.failed.wrong_page.message"),
                    title: t("toast_saving.failed.wrong_page.title"),
                });
                return;
            }

            useNotificationsStore.getState().addNotifications({
                type: "failed",
                time: 3500,
                message: t("toast_saving.failed.unknown.message"),
                title: t("toast_saving.failed.unknown.title"),
            });
        },
    });

    const queryError = permissionsQuery.error as AxiosError | null;
    if (
        permissionsQuery.isError &&
        axios.isAxiosError(queryError) &&
        queryError.response?.status === 403
    ) {
        return <ErrorPreview type="Forbidden" />;
    }

    if (
        permissionsQuery.isPending ||
        (permissionsQuery.isSuccess && editorGuildId !== guildId)
    ) {
        return <DashPermsLoadingUi />;
    }

    if (permissionsQuery.isError) {
        return (
            <div role="alert" className="rounded-xl bg-card p-6">
                <p className="text-foreground">{t("loadError")}</p>
                <Button
                    variant="outline"
                    className="mt-4"
                    onClick={() => permissionsQuery.refetch()}
                >
                    {t("retry")}
                </Button>
            </div>
        );
    }

    return (
        <div className="relative flex flex-col gap-5">
            <DashboardPermsPages />
            <UnsavedChanges
                show={hasDataChanged()}
                loading={saveMutation.isPending}
                handleReset={resetData}
                handleSave={() => {
                    if (guildId) saveMutation.mutate(guildId);
                }}
            />
        </div>
    );
}
