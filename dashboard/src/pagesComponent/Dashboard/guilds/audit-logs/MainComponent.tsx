"use client";
import { useGuildConfigQuery } from "@functions_api/queries/useGuildConfigQuery";

import useGuildLogsStore from "@/global/store/database/guilds/audit-logs/auditLogsStore";
import LogsLoadingUi from "./components/LoadingUi";
import LogsList from "./components/LogList";
import UnsavedChanges from "@/components/ui/UnsavedChanges";
import { useTranslations } from "next-intl";
import ErrorPreview from "@/components/utilities/errorPreview";
import { Button } from "@/components/ui/button";

export default function MainAuditLogComponent() {
    const t = useTranslations("dashboard.audit-logs.toast");
    const page = useTranslations("dashboard.audit-logs");

    const {
        setQueryLogs,
        editorGuildId,
        hasDataChanged,
        isSaving,
        resetData,
        saveChanges,
    } = useGuildLogsStore();
    const { query, status } = useGuildConfigQuery({
        feature: "logs",
        endpoint: "/guild/:guildId/audit-logs",
        select: (data) => data?.logs,
        hydrate: setQueryLogs,
        editorGuildId: editorGuildId,
    });

    if (status === "loading") return <LogsLoadingUi />;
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
        <div>
            <LogsList />
            <UnsavedChanges
                show={hasDataChanged()}
                loading={isSaving}
                handleReset={() => resetData()}
                handleSave={() => saveChanges(t)}
            />
        </div>
    );
}
