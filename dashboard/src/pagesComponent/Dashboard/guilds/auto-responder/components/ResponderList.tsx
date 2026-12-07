"use client";

import { MessageSquare, Pencil, Search, Trash2 } from "lucide-react";
import { useState } from "react";
import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import useGuildResponderStore from "@/global/store/database/guilds/auto-responder/ResponderStore";

export default function ResponderList({
    idClicked,
}: {
    idClicked: (id: string) => void;
}) {
    const { responders, toggleResponse, removeResponder } =
        useGuildResponderStore();
    const t = useTranslations("dashboard.auto-responders");
    const [search, setSearch] = useState("");
    const items = responders.filter(
        (responder) => responder.id !== "newResponder",
    );
    const visible = items.filter((responder) =>
        responder.trigger
            .toLocaleLowerCase()
            .includes(search.trim().toLocaleLowerCase()),
    );

    return (
        <div className="space-y-4">
            {items.length > 0 && (
                <div className="relative w-full sm:max-w-xs">
                    <Search
                        aria-hidden="true"
                        className="pointer-events-none absolute start-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
                    />
                    <Input
                        type="search"
                        value={search}
                        onChange={(event) => setSearch(event.target.value)}
                        aria-label={t("responder-list.search")}
                        placeholder={t("responder-list.search")}
                        className="h-9 rounded-lg bg-card ps-9"
                    />
                </div>
            )}
            {visible.length > 0 ? (
                <div className="overflow-hidden rounded-xl border border-border/60 bg-card">
                    {visible.map((responder) => (
                        <article
                            key={responder.id}
                            className="flex flex-wrap items-center gap-x-3 gap-y-3 border-b border-border/50 px-4 py-4 last:border-0 sm:flex-nowrap sm:px-5"
                        >
                            <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-secondary text-muted-foreground">
                                <MessageSquare
                                    className="size-4"
                                    aria-hidden="true"
                                />
                            </span>
                            <div className="min-w-0 flex-1">
                                <h2
                                    id={`responder-${responder.id}`}
                                    className="break-words text-sm font-semibold text-foreground"
                                >
                                    {responder.trigger || t("untitled")}
                                </h2>
                                <p className="mt-1 text-sm text-muted-foreground">
                                    {t(
                                        responder.triggerType === 1
                                            ? "builder.exact"
                                            : "builder.contains",
                                    )}
                                    {" · "}
                                    {t("responseCount", {
                                        count: responder.responds.length,
                                    })}
                                </p>
                            </div>
                            <div className="ms-auto flex shrink-0 items-center gap-2">
                                <Switch
                                    checked={responder.enabled}
                                    aria-labelledby={`responder-${responder.id}`}
                                    onCheckedChange={() =>
                                        toggleResponse(responder.id)
                                    }
                                />
                                <Button
                                    type="button"
                                    variant="ghost"
                                    size="icon-sm"
                                    aria-label={t("editResponder", {
                                        name:
                                            responder.trigger || t("untitled"),
                                    })}
                                    onClick={() => idClicked(responder.id)}
                                >
                                    <Pencil />
                                </Button>
                                <Button
                                    type="button"
                                    variant="ghost"
                                    size="icon-sm"
                                    className="text-muted-foreground hover:text-destructive"
                                    aria-label={t("deleteResponder", {
                                        name:
                                            responder.trigger || t("untitled"),
                                    })}
                                    onClick={() =>
                                        removeResponder(responder.id)
                                    }
                                >
                                    <Trash2 />
                                </Button>
                            </div>
                        </article>
                    ))}
                </div>
            ) : (
                <div
                    role="status"
                    className="rounded-xl border border-border/60 bg-card px-5 py-10 text-center"
                >
                    <MessageSquare
                        className="mx-auto size-5 text-muted-foreground"
                        aria-hidden="true"
                    />
                    <p className="mt-3 text-sm font-medium text-foreground">
                        {items.length ? t("noResults") : t("emptyTitle")}
                    </p>
                    <p className="mt-1 text-sm text-muted-foreground">
                        {items.length
                            ? t("noResultsHint")
                            : t("emptyDescription")}
                    </p>
                </div>
            )}
        </div>
    );
}
