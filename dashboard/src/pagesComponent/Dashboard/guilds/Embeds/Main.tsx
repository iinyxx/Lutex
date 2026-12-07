"use client";
import { useGuildConfigQuery } from "@functions_api/queries/useGuildConfigQuery";

import { useEffect, useRef, useState } from "react";
import { useTranslations } from "next-intl";
import { ArrowLeft, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog";
import useEmbedStore from "@store/components/embedsStore";
import useGuildEmbedStore from "@/global/store/database/guilds/embeds/guildsEmbedsStore";
import ErrorPreview from "@/components/utilities/errorPreview";
import EmbedList from "./components/EmbedsList";
import EmbedLoadingUi from "./components/LoadingUi";
import EmbedSettings from "./create/EmbedSettings/EmbedSettings";
import EmbedContent from "./create/EmbedSettings/EmbedContent";

export default function MainEmbedComponent() {
    const t = useTranslations("dashboard.embeds");
    const { embed, settings, resetEmbed, resetSettings } = useEmbedStore();
    const { setQueryEmbeds, editorGuildId } = useGuildEmbedStore();
    const { query, status } = useGuildConfigQuery({
        feature: "embeds",
        endpoint: "/guild/:guildId/embeds",
        select: (data) => data?.embeds,
        hydrate: setQueryEmbeds,
        editorGuildId: editorGuildId,
    });
    const [editing, setEditing] = useState(false);
    const [confirmDiscard, setConfirmDiscard] = useState(false);
    const snapshot = useRef("");
    const capture = () => {
        const state = useEmbedStore.getState();
        snapshot.current = JSON.stringify({
            embed: state.embed,
            settings: state.settings,
        });
    };
    if (status === "loading") return <EmbedLoadingUi />;
    if (status === "forbidden") return <ErrorPreview type="Forbidden" />;
    if (status === "error")
        return (
            <div role="alert" className="rounded-xl bg-card p-6">
                <p>{t("loadError")}</p>
                <Button
                    className="mt-4"
                    variant="outline"
                    onClick={() => void query.refetch()}
                >
                    {t("retry")}
                </Button>
            </div>
        );
    const startCreate = () => {
        resetEmbed();
        resetSettings();
        capture();
        setEditing(true);
    };
    const back = () => {
        if (snapshot.current !== JSON.stringify({ embed, settings }))
            setConfirmDiscard(true);
        else setEditing(false);
    };
    return (
        <div className="space-y-5 pb-24">
            <div className="flex items-center justify-between gap-3">
                {editing ? (
                    <Button variant="ghost" size="sm" onClick={back}>
                        <ArrowLeft className="rtl:rotate-180" />
                        {t("cancel")}
                    </Button>
                ) : (
                    <div className="ms-auto">
                        <Button size="sm" onClick={startCreate}>
                            <Plus />
                            {t("create_embed_button.title")}
                        </Button>
                    </div>
                )}
            </div>
            {editing ? (
                <div className="space-y-5">
                    <EmbedSettings />
                    <EmbedContent editClicked={() => setEditing(false)} />
                </div>
            ) : (
                <EmbedList
                    editClicked={() => {
                        capture();
                        setEditing(true);
                    }}
                    onCreate={startCreate}
                />
            )}
            <Dialog open={confirmDiscard} onOpenChange={setConfirmDiscard}>
                <DialogContent className="rounded-2xl sm:max-w-md">
                    <DialogHeader>
                        <DialogTitle>{t("discardTitle")}</DialogTitle>
                        <DialogDescription>
                            {t("discardDescription")}
                        </DialogDescription>
                    </DialogHeader>
                    <DialogFooter>
                        <Button
                            variant="outline"
                            onClick={() => setConfirmDiscard(false)}
                        >
                            {t("keepEditing")}
                        </Button>
                        <Button
                            variant="destructive"
                            onClick={() => {
                                setConfirmDiscard(false);
                                setEditing(false);
                            }}
                        >
                            {t("discard")}
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </div>
    );
}
