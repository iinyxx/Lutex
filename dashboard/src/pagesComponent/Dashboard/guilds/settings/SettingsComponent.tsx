"use client";

import UnsavedChanges from "@/components/ui/UnsavedChanges";
import { Button } from "@/components/ui/button";
import MainSettings from "./components/MainBotSettings";
import PluginManagement from "./components/PluginsManagement";
import PluginsLoadingLayout from "./components/PluginsLoadingLayout";
import useGuildSettingsStore from "@store/database/guilds/settings/settingsStore";
import { useTranslations } from "next-intl";
import ErrorPreview from "@/components/utilities/errorPreview";
import { useGuildConfigQuery } from "@functions_api/queries/useGuildConfigQuery";

export default function DashboardSettingsComponent() {
    const t = useTranslations("dashboard.settingsPage.toast_messages");
    const page = useTranslations("dashboard.settingsPage");
    const {
        hasDataChanged,
        resetData,
        saveSettings,
        isSaving,
        editorGuildId,
        setQuerySettings,
    } = useGuildSettingsStore();
    const { query, status } = useGuildConfigQuery({
        feature: "settings",
        endpoint: "/guild/:guildId/settings",
        select: (data) => ({
            plugins: data?.plugins,
            settings: data?.settings,
        }),
        hydrate: setQuerySettings,
        editorGuildId,
    });

    if (status === "forbidden") return <ErrorPreview type="Forbidden" />;
    if (status === "loading") return <PluginsLoadingLayout />;
    if (status === "error")
        return (
            <div role="alert" className="rounded-xl bg-card p-6">
                <p className="text-sm text-foreground">{page("loadError")}</p>
                <Button
                    className="mt-4"
                    variant="outline"
                    onClick={() => void query.refetch()}
                >
                    {page("retry")}
                </Button>
            </div>
        );

    return (
        <div className="relative flex flex-col gap-8 pb-24">
            <MainSettings />
            <PluginManagement />
            <UnsavedChanges
                show={hasDataChanged()}
                loading={isSaving}
                handleReset={resetData}
                handleSave={() => saveSettings(t)}
            />
        </div>
    );
}
