"use client";

import useGuildWelcomer from "@/global/store/database/guilds/welcomer/welcomer.store";
import { useEffect, useState } from "react";
import ErrorPreview from "@/components/utilities/errorPreview";
import TabsSwitcher from "@/components/ui/tabSwitcher";
import { useTranslations } from "next-intl";
import WelcomerLoadingUi from "./components/LoadingUi";
import WelcomerTextUi from "./components/text";
import WelcomerImage from "./components/WelcomerImage";
import UnsavedChanges from "@/components/ui/UnsavedChanges";
import { Button } from "@/components/ui/button";
import { useGuildConfigQuery } from "@functions_api/queries/useGuildConfigQuery";

export default function MainWelcomer() {
    const t = useTranslations("dashboard.welcomer");
    const t2 = useTranslations("dashboard.welcomer.toast");

    const {
        setQueryWelcomer,
        editorGuildId,
        hasDataChanged,
        isSaving,
        resetData,
        saveData,
    } = useGuildWelcomer();
    const { query, status } = useGuildConfigQuery({
        feature: "welcomer",
        endpoint: "/guild/:guildId/welcomer",
        select: (data) => data?.welcomer ?? null,
        hydrate: setQueryWelcomer,
        editorGuildId,
    });

    const [tab, setTab] = useState({
        id: "welcomer",
        label: t("tabs.welcomer"),
    });

    if (status === "loading") return <WelcomerLoadingUi />;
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

    const tabs = [
        {
            id: "welcomer",
            label: t("tabs.welcomer"),
            component: (
                <div className="flex flex-col gap-5 mt-5">
                    <WelcomerTextUi type="welcomerText" />
                    <WelcomerTextUi type="dmWelcomer" />
                    <WelcomerImage />
                </div>
            ),
        },

        {
            id: "goodbye",
            label: t("tabs.goodbye"),
            component: (
                <div className="flex flex-col gap-5 mt-5">
                    <WelcomerTextUi type="goodbye" />
                </div>
            ),
        },
    ];

    return (
        <div className="flex flex-col gap-5 pb-24">
            <TabsSwitcher
                tabs={tabs}
                onTabChange={(tab) => setTab(tab)}
                selectedTab={tab}
            />

            <UnsavedChanges
                show={hasDataChanged()}
                loading={isSaving}
                handleReset={() => resetData()}
                handleSave={() => saveData(t2)}
            />
        </div>
    );
}
