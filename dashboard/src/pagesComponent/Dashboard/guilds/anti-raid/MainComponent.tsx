"use client";
import { useGuildConfigQuery } from "@functions_api/queries/useGuildConfigQuery";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";
import ErrorPreview from "@/components/utilities/errorPreview";
import UnsavedChanges from "@/components/ui/UnsavedChanges";
import useAntiRaidStore from "@/global/store/database/guilds/anti-raid/AntiRaidStore";
import RaidSettings from "./components/RaidSettings";
import RaidLoadingUi from "./components/LoadingUi";

export default function AntiRaidMainComponent() {
    const t = useTranslations("dashboard.anti-raid");
    const {
        setQueryAntiRaid,
        editorGuildId,
        hasDataChanged,
        isSaving,
        resetData,
        handleSave,
    } = useAntiRaidStore();
    const { query, status } = useGuildConfigQuery({
        feature: "antiraid",
        endpoint: "/guild/:guildId/anti-raid",
        select: (data) => ({
            joinSpam: data?.antiraid?.joinSpam,
            messageSpam: data?.antiraid?.messageSpam,
        }),
        hydrate: setQueryAntiRaid,
        editorGuildId: editorGuildId,
    });
    const [tab, setTab] = useState<"joinSpam" | "messageSpam">("joinSpam");
    if (status === "loading") return <RaidLoadingUi />;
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
        <div className="relative space-y-5 pb-24">
            <div>
                <h1 className="text-xl font-semibold tracking-tight text-foreground">
                    {t("pageTitle")}
                </h1>
                <p className="mt-1 text-sm text-muted-foreground">
                    {t("pageDescription")}
                </p>
            </div>
            <nav
                aria-label={t("pageTitle")}
                className="flex gap-1 overflow-x-auto border-b border-border/60"
            >
                {(
                    [
                        ["joinSpam", "join"],
                        ["messageSpam", "messages"],
                    ] as const
                ).map(([value, label]) => (
                    <button
                        type="button"
                        key={value}
                        aria-pressed={tab === value}
                        onClick={() => setTab(value)}
                        className={`relative shrink-0 px-3 py-2.5 text-sm transition-colors focus-visible:outline-2 focus-visible:outline-ring ${tab === value ? "font-semibold text-foreground after:absolute after:inset-x-2 after:bottom-0 after:h-0.5 after:rounded-full after:bg-foreground" : "text-muted-foreground hover:text-foreground"}`}
                    >
                        {t(`tabs.${label}`)}
                    </button>
                ))}
            </nav>
            <RaidSettings type={tab} />
            <UnsavedChanges
                show={hasDataChanged()}
                loading={isSaving}
                handleReset={resetData}
                handleSave={handleSave}
            />
        </div>
    );
}
