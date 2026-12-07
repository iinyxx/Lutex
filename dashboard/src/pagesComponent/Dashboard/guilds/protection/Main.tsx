"use client";
import { useGuildConfigQuery } from "@functions_api/queries/useGuildConfigQuery";

import useGuildProtectionStore from "@/global/store/database/guilds/protection/ProtectionStore";
import LoadingProtectionUI from "./components/LoadingUi";
import ErrorPreview from "@/components/utilities/errorPreview";
import ProtectionList from "./components/ProtectionList";
import UnsavedChanges from "@/components/ui/UnsavedChanges";
import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";

export default function MainProtectionComponent() {
    const t = useTranslations("dashboard.protection-page.toast");
    const page = useTranslations("dashboard.protection-page");

    const {
        setQueryProtections,
        editorGuildId,
        hasDataChanged,
        resetData,
        isSaving,
        handleSaveFunction,
    } = useGuildProtectionStore();
    const { query, status } = useGuildConfigQuery({
        feature: "protections",
        endpoint: "/guild/:guildId/protection",
        select: (data) => data?.protection,
        hydrate: setQueryProtections,
        editorGuildId: editorGuildId,
    });

    if (status === "loading") return <LoadingProtectionUI />;
    if (status === "forbidden") return <ErrorPreview type="Forbidden" />;
    if (status === "error")
        return (
            <div role="alert" className="rounded-xl bg-card p-6">
                <p className="text-foreground">{page("loadError")}</p>
                <Button
                    variant="outline"
                    className="mt-4"
                    onClick={() => void query.refetch()}
                >
                    {page("retry")}
                </Button>
            </div>
        );

    return (
        <div className="space-y-3">
            <ProtectionList />

            <UnsavedChanges
                show={hasDataChanged()}
                loading={isSaving}
                handleReset={resetData}
                handleSave={() => handleSaveFunction(t)}
            />
        </div>
    );
}
