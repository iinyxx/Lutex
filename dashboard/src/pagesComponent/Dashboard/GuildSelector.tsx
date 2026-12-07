"use client";

import { useEffect, useMemo, useState } from "react";
import Image from "next/image";
import { useLocale, useTranslations } from "next-intl";
import {
    ArrowRight,
    Check,
    LogIn,
    Plus,
    RefreshCw,
    Search,
    Server,
    Users,
} from "lucide-react";
import type { APIGuild } from "discord-api-types/v10";
import { Link } from "@i18n/routing";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import useSessionStore from "@/global/store/session/sessionStore";

interface DashboardGuild extends APIGuild {
    isInGuild?: boolean;
}

function GuildCard({ guild }: { guild: DashboardGuild }) {
    const t = useTranslations("guildSelector");
    const locale = useLocale();

    return (
        <article className="flex min-w-0 flex-col rounded-xl bg-card p-5">
            <div className="flex min-w-0 items-start gap-3">
                <span className="flex size-14 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-secondary text-base font-semibold text-foreground">
                    {guild.icon ? (
                        <Image
                            src={`https://cdn.discordapp.com/icons/${guild.id}/${guild.icon}.webp?size=128`}
                            alt=""
                            width={56}
                            height={56}
                            className="size-full object-cover"
                        />
                    ) : (
                        guild.name.trim().slice(0, 2).toLocaleUpperCase(locale)
                    )}
                </span>
                <div className="min-w-0 flex-1 pt-0.5">
                    <h2
                        className="break-words text-base font-semibold leading-6 text-foreground"
                        title={guild.name}
                    >
                        {guild.name}
                    </h2>
                    <p className="mt-1 flex items-center gap-1.5 text-sm leading-5 text-muted-foreground">
                        {guild.isInGuild ? (
                            <Check
                                className="size-3.5 text-success"
                                aria-hidden="true"
                            />
                        ) : (
                            <Plus className="size-3.5" aria-hidden="true" />
                        )}
                        {guild.isInGuild ? t("installed") : t("notInstalled")}
                    </p>
                </div>
            </div>
            <div className="mt-4 min-h-5 text-sm leading-5 text-muted-foreground">
                {guild.approximate_member_count != null && (
                    <span className="inline-flex items-center gap-1.5">
                        <Users className="size-3.5" aria-hidden="true" />
                        {guild.approximate_member_count.toLocaleString(
                            locale,
                        )}{" "}
                        {t("members")}
                    </span>
                )}
            </div>
            <Button
                asChild
                variant={guild.isInGuild ? "default" : "outline"}
                className="mt-4 h-10 w-full justify-between rounded-lg"
            >
                {guild.isInGuild ? (
                    <Link
                        href={`/${guild.id}`}
                        aria-label={`${t("manage")} — ${guild.name}`}
                    >
                        {t("manage")}{" "}
                        <ArrowRight
                            className="rtl:rotate-180"
                            aria-hidden="true"
                        />
                    </Link>
                ) : (
                    <a
                        href={`/invite?guild_id=${encodeURIComponent(guild.id)}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label={`${t("addBot")} — ${guild.name}`}
                    >
                        {t("addBot")}{" "}
                        <ArrowRight
                            className="rtl:rotate-180"
                            aria-hidden="true"
                        />
                    </a>
                )}
            </Button>
        </article>
    );
}

function GuildCardSkeleton() {
    return (
        <div
            className="rounded-xl bg-card p-5"
            aria-hidden="true"
        >
            <div className="flex items-start gap-3">
                <Skeleton className="size-14 shrink-0 rounded-xl motion-reduce:animate-none" />
                <div className="flex-1 space-y-2 pt-1">
                    <Skeleton className="h-5 w-2/3 rounded motion-reduce:animate-none" />
                    <Skeleton className="h-4 w-1/3 rounded motion-reduce:animate-none" />
                </div>
            </div>
            <Skeleton className="mt-4 h-5 w-1/3 rounded motion-reduce:animate-none" />
            <Skeleton className="mt-4 h-10 w-full rounded-lg motion-reduce:animate-none" />
        </div>
    );
}

export default function GuildSelector() {
    const t = useTranslations("guildSelector");
    const locale = useLocale();
    const { guilds, status, error, fetchSession, fetchGuilds, login } =
        useSessionStore();
    const [isLoadingGuilds, setIsLoadingGuilds] = useState(true);
    const [query, setQuery] = useState("");

    useEffect(() => {
        let active = true;
        Promise.all([fetchSession(), fetchGuilds()]).finally(() => {
            if (active) setIsLoadingGuilds(false);
        });
        return () => {
            active = false;
        };
    }, [fetchGuilds, fetchSession]);

    const visibleGuilds = useMemo(() => {
        const search = query.trim().toLocaleLowerCase(locale);
        return ([...guilds] as DashboardGuild[])
            .filter((guild) =>
                guild.name.toLocaleLowerCase(locale).includes(search),
            )
            .sort(
                (a, b) =>
                    Number(Boolean(b.isInGuild)) -
                        Number(Boolean(a.isInGuild)) ||
                    a.name.localeCompare(b.name, locale),
            );
    }, [guilds, locale, query]);

    const installedCount = guilds.filter(
        (guild) => (guild as DashboardGuild).isInGuild,
    ).length;
    const loading = status === "loading" || isLoadingGuilds;
    const refresh = async () => {
        setIsLoadingGuilds(true);
        try {
            await fetchSession();
            await fetchGuilds();
        } finally {
            setIsLoadingGuilds(false);
        }
    };

    return (
        <main className="min-h-screen bg-background px-4 py-10 text-foreground sm:px-6 sm:py-16">
            <div className="mx-auto w-full max-w-5xl">
                <header className="mb-8">
                    <p className="text-sm font-semibold text-muted-foreground">
                        Lutex
                    </p>
                    <h1 className="mt-3 text-2xl font-semibold tracking-tight sm:text-3xl">
                        {t("title")}
                    </h1>
                    <p className="mt-2 text-base leading-7 text-muted-foreground">
                        {t("description")}
                    </p>
                </header>

                {status === "unauthenticated" && !loading ? (
                    <section className="flex flex-col items-center rounded-xl border bg-card px-6 py-10 text-center">
                        <Server
                            className="size-7 text-muted-foreground"
                            aria-hidden="true"
                        />
                        <h2 className="mt-4 text-base font-semibold">
                            {t("signInTitle")}
                        </h2>
                        <p className="mt-2 max-w-md text-sm text-muted-foreground">
                            {t("signInDescription")}
                        </p>
                        <Button onClick={login} className="mt-5">
                            <LogIn aria-hidden="true" />
                            {t("signIn")}
                        </Button>
                    </section>
                ) : (
                    <section aria-busy={loading}>
                        <div className="mb-4 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
                            <div>
                                <h2 className="text-base font-semibold">
                                    {t("yourServers")}
                                </h2>
                                {!loading && status === "authenticated" && (
                                    <p className="mt-1 text-sm text-muted-foreground">
                                        {guilds.length.toLocaleString(locale)}{" "}
                                        {t("servers")} ·{" "}
                                        {installedCount.toLocaleString(locale)}{" "}
                                        {t("installedCount")}
                                    </p>
                                )}
                            </div>
                            <div className="flex gap-2">
                                {(loading || guilds.length > 0) && (
                                    <div className="relative min-w-0 flex-1 sm:w-64 sm:flex-none">
                                        <Search
                                            className="pointer-events-none absolute start-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
                                            aria-hidden="true"
                                        />
                                        <Input
                                            type="search"
                                            value={query}
                                            onChange={(event) =>
                                                setQuery(event.target.value)
                                            }
                                            aria-label={t("search")}
                                            placeholder={t("search")}
                                            disabled={loading}
                                            className="h-10 rounded-lg bg-card ps-9"
                                        />
                                    </div>
                                )}
                                <Button
                                    variant="outline"
                                    size="icon"
                                    onClick={refresh}
                                    disabled={loading}
                                    aria-label={t("refresh")}
                                    className="size-10 rounded-lg"
                                >
                                    <RefreshCw aria-hidden="true" />
                                </Button>
                            </div>
                        </div>

                        {!loading && error && status === "authenticated" && (
                            <p
                                role="alert"
                                className="mb-4 rounded-lg border border-destructive/20 bg-destructive/10 px-4 py-3 text-sm text-destructive"
                            >
                                {t("loadError")}
                            </p>
                        )}
                        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
                            {loading
                                ? Array.from({ length: 6 }, (_, index) => (
                                      <GuildCardSkeleton key={index} />
                                  ))
                                : status === "authenticated"
                                  ? visibleGuilds.map((guild) => (
                                        <GuildCard
                                            key={guild.id}
                                            guild={guild}
                                        />
                                    ))
                                  : null}
                        </div>
                        {!loading &&
                            status === "authenticated" &&
                            visibleGuilds.length === 0 &&
                            (!error || guilds.length > 0) && (
                                <div className="flex flex-col items-center rounded-xl border border-dashed px-6 py-10 text-center">
                                    <Server
                                        className="size-7 text-muted-foreground"
                                        aria-hidden="true"
                                    />
                                    <h3 className="mt-4 text-sm font-semibold">
                                        {t("emptyTitle")}
                                    </h3>
                                    <p className="mt-2 max-w-md text-sm text-muted-foreground">
                                        {guilds.length
                                            ? t("emptySearch")
                                            : t("emptyDescription")}
                                    </p>
                                    {!guilds.length && (
                                        <Button
                                            asChild
                                            variant="outline"
                                            className="mt-5"
                                        >
                                            <a
                                                href="/invite"
                                                target="_blank"
                                                rel="noopener noreferrer"
                                            >
                                                <Plus aria-hidden="true" />
                                                {t("addBot")}
                                            </a>
                                        </Button>
                                    )}
                                </div>
                            )}
                    </section>
                )}
            </div>
        </main>
    );
}
