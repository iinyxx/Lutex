"use client";
import { useGuildConfigQuery } from "@functions_api/queries/useGuildConfigQuery";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { Plus } from "lucide-react";
import useGuildResponderStore from "@store/database/guilds/auto-responder/ResponderStore";
import ResponderLoadingUi from "./components/loadingUi";
import ErrorPreview from "@/components/utilities/errorPreview";
import ResponderList from "./components/ResponderList";
import ResponderPopup from "./components/PopupContent";
import UnsavedChanges from "@/components/ui/UnsavedChanges";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent } from "@/components/ui/dialog";

export default function MainAutoResponder() {
    const t = useTranslations("dashboard.auto-responders");
    const tToast = useTranslations("dashboard.auto-responders.toast");
    const {
        setQueryResponders,
        editorGuildId,
        hasChanged,
        isSaving,
        resetData,
        handleSave,
    } = useGuildResponderStore();
    const { query, status } = useGuildConfigQuery({
        feature: "responders",
        endpoint: "/guild/:guildId/auto-responder",
        select: (data) => data?.responders,
        hydrate: setQueryResponders,
        editorGuildId: editorGuildId,
    });
    const [open, setOpen] = useState(false);
    const [responderId, setResponderId] = useState<string | null>(null);
    const [editorSession, setEditorSession] = useState(0);
    function openEditor(id: string | null) {
        setResponderId(id);
        setEditorSession((session) => session + 1);
        setOpen(true);
    }
    if (status === "loading") return <ResponderLoadingUi />;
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
            <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                    <h1 className="text-xl font-semibold tracking-tight text-foreground">
                        {t("pageTitle")}
                    </h1>
                    <p className="mt-1 text-sm text-muted-foreground">
                        {t("pageDescription")}
                    </p>
                </div>
                <Button
                    type="button"
                    variant="secondary"
                    size="sm"
                    onClick={() => openEditor(null)}
                >
                    <Plus />
                    {t("add_responder")}
                </Button>
            </div>
            <ResponderList idClicked={openEditor} />
            <Dialog open={open} onOpenChange={setOpen}>
                <DialogContent
                    showCloseButton={false}
                    onEscapeKeyDown={(event) => event.preventDefault()}
                    onPointerDownOutside={(event) => event.preventDefault()}
                    className="max-h-[85dvh] overflow-y-auto rounded-2xl sm:max-w-3xl"
                >
                    <ResponderPopup
                        key={editorSession}
                        responderId={responderId}
                        handleClose={() => setOpen(false)}
                    />
                </DialogContent>
            </Dialog>
            <UnsavedChanges
                show={hasChanged()}
                loading={isSaving}
                handleReset={resetData}
                handleSave={() => handleSave(tToast)}
            />
        </div>
    );
}
