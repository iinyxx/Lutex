"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { FileText, Pencil, Search, Trash2 } from "lucide-react";
import API from "@/axios/api";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog";
import useEmbedStore from "@/global/store/components/embedsStore";
import useGuildStore from "@/global/store/guild/guildStore";
import useNotificationsStore from "@/global/store/ui/NotificationsStore";
import useGuildEmbedStore from "@store/database/guilds/embeds/guildsEmbedsStore";
import { numberToHexColor } from "@/functions/javascript/colors/numberToHex";

export default function EmbedList({
    editClicked,
    onCreate,
}: {
    editClicked: () => void;
    onCreate: () => void;
}) {
    const t = useTranslations("dashboard.embeds");
    const guild = useGuildStore((state) => state.guild);
    const { embeds, removeEmbedById } = useGuildEmbedStore();
    const { resetEmbed, resetSettings, updateEmbed, updateSettings } =
        useEmbedStore();
    const addNotifications = useNotificationsStore(
        (state) => state.addNotifications,
    );
    const [search, setSearch] = useState("");
    const [deletingId, setDeletingId] = useState<string | null>(null);
    const [deleting, setDeleting] = useState(false);
    const filtered = embeds.filter((embed) =>
        (embed.label ?? "")
            .toLocaleLowerCase()
            .includes(search.trim().toLocaleLowerCase()),
    );
    const item = embeds.find((embed) => embed.id === deletingId);
    const handleDelete = async () => {
        if (!deletingId || !guild?.id || deleting) return;
        setDeleting(true);
        try {
            await API.delete(`/guild/${guild.id}/embeds/${deletingId}`);
            removeEmbedById(deletingId);
            setDeletingId(null);
            addNotifications({
                type: "success",
                title: t("embed-list.toast.success.embed-deleted.title"),
                message: t("embed-list.toast.success.embed-deleted.message"),
                time: 3000,
            });
        } catch {
            addNotifications({
                type: "failed",
                title: t("embed-list.toast.failed.embed-not-deleted.title"),
                message: t("embed-list.toast.failed.embed-not-deleted.message"),
                time: 3000,
            });
        } finally {
            setDeleting(false);
        }
    };
    if (!embeds.length)
        return (
            <div className="flex flex-col items-center rounded-xl bg-card px-5 py-12 text-center">
                <FileText
                    className="size-8 text-muted-foreground"
                    aria-hidden="true"
                />
                <h2 className="mt-4 text-sm font-semibold">
                    {t("emptyTitle")}
                </h2>
                <p className="mt-1 max-w-sm text-sm text-muted-foreground">
                    {t("emptyDescription")}
                </p>
                <Button className="mt-4" size="sm" onClick={onCreate}>
                    {t("create_embed_button.title")}
                </Button>
            </div>
        );
    return (
        <div className="space-y-4">
            <div className="relative max-w-md">
                <Search
                    className="pointer-events-none absolute start-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
                    aria-hidden="true"
                />
                <Input
                    type="search"
                    className="h-10 ps-9"
                    value={search}
                    onChange={(event) => setSearch(event.target.value)}
                    placeholder={t("embed-list.search-holder")}
                    aria-label={t("embed-list.search-holder")}
                />
            </div>
            {filtered.length ? (
                <div className="overflow-hidden rounded-xl border border-border/60 bg-card">
                    {filtered.map((embed) => (
                        <article
                            key={embed.id}
                            className="flex items-center gap-3 border-b border-border/50 px-4 py-4 last:border-0 sm:px-5"
                        >
                            <span
                                className="h-9 w-1 shrink-0 rounded-full bg-muted-foreground/30"
                                style={
                                    embed.color != null
                                        ? {
                                              backgroundColor: String(
                                                  numberToHexColor(embed.color),
                                              ),
                                          }
                                        : undefined
                                }
                            />
                            <div className="min-w-0 flex-1">
                                <p className="truncate text-sm font-semibold">
                                    {embed.label || t("unnamed")}
                                </p>
                                <p className="mt-1 truncate text-sm text-muted-foreground">
                                    {guild?.channels?.find(
                                        (channel) =>
                                            channel.id === embed.channel,
                                    )?.name
                                        ? `#${guild.channels.find((channel) => channel.id === embed.channel)?.name}`
                                        : t("channelUnavailable")}
                                </p>
                            </div>
                            <Button
                                size="icon-sm"
                                variant="ghost"
                                aria-label={t("editNamed", {
                                    name: embed.label || t("unnamed"),
                                })}
                                onClick={() => {
                                    resetEmbed();
                                    resetSettings();
                                    updateEmbed(embed);
                                    updateSettings({
                                        channel: embed.channel,
                                        label: embed.label,
                                    });
                                    editClicked();
                                }}
                            >
                                <Pencil />
                            </Button>
                            <Button
                                size="icon-sm"
                                variant="ghost"
                                aria-label={t("deleteNamed", {
                                    name: embed.label || t("unnamed"),
                                })}
                                onClick={() => setDeletingId(embed.id)}
                            >
                                <Trash2 />
                            </Button>
                        </article>
                    ))}
                </div>
            ) : (
                <p className="rounded-xl bg-card p-5 text-sm text-muted-foreground">
                    {t("noResults")}
                </p>
            )}
            <Dialog
                open={!!deletingId}
                onOpenChange={(open) => {
                    if (!open && !deleting) setDeletingId(null);
                }}
            >
                <DialogContent className="rounded-2xl sm:max-w-md">
                    <DialogHeader>
                        <DialogTitle>
                            {t("embed-list.delete-comp.title")}
                        </DialogTitle>
                        <DialogDescription>
                            {t("deleteDescription", {
                                name: item?.label || t("unnamed"),
                            })}
                        </DialogDescription>
                    </DialogHeader>
                    <DialogFooter>
                        <Button
                            variant="outline"
                            disabled={deleting}
                            onClick={() => setDeletingId(null)}
                        >
                            {t("embed-list.delete-comp.cancel")}
                        </Button>
                        <Button
                            variant="destructive"
                            disabled={deleting}
                            onClick={handleDelete}
                        >
                            {deleting
                                ? t("deleting")
                                : t("embed-list.delete-comp.delete")}
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </div>
    );
}
