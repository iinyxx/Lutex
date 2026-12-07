"use client";

import { useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import {
    Check,
    ChevronsUpDown,
    ExternalLink,
    FileText,
    RefreshCw,
    Search,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
    Command,
    CommandEmpty,
    CommandInput,
    CommandItem,
    CommandList,
} from "@/components/ui/command";
import {
    Popover,
    PopoverContent,
    PopoverTrigger,
} from "@/components/ui/popover";
import useGuildStore from "@/global/store/guild/guildStore";
import useGuildEmbedStore from "@/global/store/database/guilds/embeds/guildsEmbedsStore";
import { useGuildConfigQuery } from "@functions_api/queries/useGuildConfigQuery";

export default function EmbedSelector({
    value,
    onChange,
}: {
    value: string;
    onChange: (id: string) => void;
}) {
    const t = useTranslations("dashboard.auto-responders.builder");
    const locale = useLocale();
    const guild = useGuildStore((state) => state.guild);
    const { embeds, setQueryEmbeds, editorGuildId } = useGuildEmbedStore();
    const { query: embedsQuery, status } = useGuildConfigQuery({
        feature: "embeds",
        endpoint: "/guild/:guildId/embeds",
        select: (data) => data?.embeds,
        hydrate: setQueryEmbeds,
        editorGuildId,
    });
    const [open, setOpen] = useState(false);
    const [query, setQuery] = useState("");
    const selected = embeds.find((embed) => embed.id === value);
    const embedPage = guild?.id
        ? `${locale === "en" ? "" : `/${locale}`}/${guild.id}/embeds`
        : null;
    const filtered = embeds.filter((embed) =>
        `${embed.label ?? ""} ${embed.title ?? ""} ${embed.id}`
            .toLocaleLowerCase(locale)
            .includes(query.trim().toLocaleLowerCase(locale)),
    );
    const unavailable = status === "error" || status === "forbidden";

    return (
        <div className="space-y-2">
            <Popover
                open={open}
                onOpenChange={(next) => {
                    setOpen(next);
                    if (!next) setQuery("");
                }}
            >
                <PopoverTrigger asChild>
                    <Button
                        type="button"
                        variant="outline"
                        role="combobox"
                        aria-expanded={open}
                        aria-label={t("selectEmbed")}
                        className="h-10 w-full justify-between rounded-lg px-3 text-start font-normal"
                    >
                        <span className="flex min-w-0 items-center gap-2">
                            <FileText className="size-4 shrink-0 text-muted-foreground" />
                            <span className="truncate">
                                {selected?.label ||
                                    selected?.title ||
                                    (value
                                        ? t("embedUnavailable")
                                        : status === "loading"
                                          ? t("loadingEmbeds")
                                          : t("selectEmbed"))}
                            </span>
                        </span>
                        <ChevronsUpDown className="size-4 shrink-0 text-muted-foreground" />
                    </Button>
                </PopoverTrigger>
                <PopoverContent
                    align="start"
                    sideOffset={6}
                    className="w-(--radix-popover-trigger-width) min-w-56 max-w-[calc(100vw-2rem)] overflow-hidden rounded-xl p-0"
                >
                    <Command shouldFilter={false}>
                        <div className="flex items-center gap-1 px-3">
                            <Search
                                className="size-4 shrink-0 text-muted-foreground"
                                aria-hidden="true"
                            />
                            <CommandInput
                                value={query}
                                onValueChange={setQuery}
                                placeholder={t("searchEmbeds")}
                                aria-label={t("searchEmbeds")}
                                className="px-1"
                            />
                        </div>
                        <CommandList className="p-1.5">
                            {status === "loading" ? (
                                <p className="px-3 py-6 text-center text-sm text-muted-foreground">
                                    {t("loadingEmbeds")}
                                </p>
                            ) : unavailable ? (
                                <p
                                    role="alert"
                                    className="px-3 py-6 text-center text-sm text-destructive"
                                >
                                    {t("embedError")}
                                </p>
                            ) : embeds.length === 0 ? (
                                <p className="px-3 py-6 text-center text-sm text-muted-foreground">
                                    {t("noEmbeds")}
                                </p>
                            ) : (
                                <>
                                    <CommandEmpty>
                                        {t("noMatchingEmbeds")}
                                    </CommandEmpty>
                                    {filtered.map((embed) => (
                                        <CommandItem
                                            key={embed.id}
                                            value={embed.id}
                                            onSelect={() => {
                                                onChange(embed.id);
                                                setOpen(false);
                                            }}
                                            className="gap-3 rounded-lg"
                                        >
                                            <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-secondary text-muted-foreground">
                                                <FileText className="size-4" />
                                            </span>
                                            <span className="min-w-0 flex-1">
                                                <span className="block truncate text-sm font-medium text-foreground">
                                                    {embed.label ||
                                                        embed.title ||
                                                        embed.id}
                                                </span>
                                                {embed.title &&
                                                    embed.label &&
                                                    embed.title !==
                                                        embed.label && (
                                                        <span className="block truncate text-xs text-muted-foreground">
                                                            {embed.title}
                                                        </span>
                                                    )}
                                            </span>
                                            {value === embed.id && (
                                                <Check className="size-4 shrink-0" />
                                            )}
                                        </CommandItem>
                                    ))}
                                </>
                            )}
                        </CommandList>
                    </Command>
                    <div className="flex flex-wrap items-center justify-between gap-1 border-t border-border/60 p-1.5">
                        {embedPage && (
                            <Button
                                asChild
                                variant="ghost"
                                size="sm"
                                className="rounded-lg text-xs"
                            >
                                <a
                                    href={embedPage}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                >
                                    {t("manageEmbeds")}
                                    <ExternalLink />
                                    <span className="sr-only">
                                        {" "}
                                        ({t("opensNewTab")})
                                    </span>
                                </a>
                            </Button>
                        )}
                        {status !== "forbidden" && (
                            <Button
                                type="button"
                                variant="ghost"
                                size="sm"
                                className="rounded-lg text-xs text-muted-foreground"
                                disabled={status === "loading"}
                                onClick={() => void embedsQuery.refetch()}
                            >
                                <RefreshCw />
                                {t("refreshEmbeds")}
                            </Button>
                        )}
                    </div>
                </PopoverContent>
            </Popover>
            {value && !selected && status === "loaded" && (
                <p className="text-xs text-destructive">
                    {t("embedUnavailable")}
                </p>
            )}
            {status === "loaded" && embeds.length === 0 && (
                <p className="text-xs text-muted-foreground">
                    {t("noEmbeds")}{" "}
                    {embedPage && (
                        <a
                            href={embedPage}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="font-medium text-foreground underline underline-offset-2"
                        >
                            {t("createEmbed")}
                            <span className="sr-only">
                                {" "}
                                ({t("opensNewTab")})
                            </span>
                        </a>
                    )}
                </p>
            )}
        </div>
    );
}
