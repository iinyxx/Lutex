"use client";
import { useGuildConfigQuery } from "@functions_api/queries/useGuildConfigQuery";

import TabsSwitcher from "@/components/ui/tabSwitcher";
import { useTranslations } from "next-intl";
import { useState } from "react";
import useLevelingStore from "@/global/store/database/guilds/leveling/LevelingStore";
import LevelingLoadingState from "./LoadingState";
import ErrorPreview from "@/components/utilities/errorPreview";
import MainLevelingComponentHandler from "./components/Main";
import UnsavedChanges from "@/components/ui/UnsavedChanges";
import { Button } from "@/components/ui/button";

export default function MainLevelingComponent() {
    const t = useTranslations("dashboard.leveling-page");
    const t2 = useTranslations("dashboard.leveling-page.toast");

    const {
        setQueryLeveling,
        editorGuildId,
        hasDataChanged,
        resetData,
        isSaving,
        handleSaveData,
    } = useLevelingStore();
    const { query, status } = useGuildConfigQuery({
        feature: "leveling",
        endpoint: "/guild/:guildId/leveling",
        select: (data) => data?.leveling,
        hydrate: setQueryLeveling,
        editorGuildId: editorGuildId,
    });

    const [tab, setTab] = useState({
        id: "text",
        label: t("tabs.text"),
    });

    const tabs = [
        {
            id: "text",
            label: t("tabs.text"),
            component: (
                <div className="mt-5">
                    <MainLevelingComponentHandler currentLevelingType="text" />
                </div>
            ),
        },
        {
            id: "voice",
            label: t("tabs.voice"),
            component: (
                <div className="mt-5">
                    <MainLevelingComponentHandler currentLevelingType="voice" />
                </div>
            ),
        },
    ];
    if (status === "loading") return <LevelingLoadingState />;
    if (status === "forbidden") return <ErrorPreview type="Forbidden" />;
    if (status === "error")
        return (
            <div role="alert" className="rounded-xl bg-card p-6">
                <p className="text-foreground">{t("loadError")}</p>
                <Button
                    variant="outline"
                    className="mt-4"
                    onClick={() => void query.refetch()}
                >
                    {t("retry")}
                </Button>
            </div>
        );

    return (
        <div className="flex flex-col gap-5 pb-24">
            <TabsSwitcher
                tabs={tabs}
                selectedTab={tab}
                onTabChange={(newTab) => setTab(newTab)}
            />

            <UnsavedChanges
                show={hasDataChanged()}
                loading={isSaving}
                handleReset={() => resetData()}
                handleSave={() => handleSaveData(t2)}
            />
        </div>
    );
}
