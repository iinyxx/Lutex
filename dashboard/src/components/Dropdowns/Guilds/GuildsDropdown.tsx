"use client";

import { useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useLocale, useTranslations } from "next-intl";
import { Check, ChevronsUpDown, Plus, Search, UserRound } from "lucide-react";
import type { APIGuild } from "discord-api-types/v10";
import useSessionStore from "@/global/store/session/sessionStore";
import useGuildStore from "@/global/store/guild/guildStore";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { cn } from "@/lib/utils";

interface ExtendedGuild extends APIGuild {
    isInGuild: boolean;
}

interface GuildsProps {
    showProfile?: boolean;
    bg?: string;
    selected?: string;
    link?: boolean;
    showUnAdded?: boolean;
    handleGuildSelected?: (guild: ExtendedGuild) => void;
    onNavigate?: () => void;
}

function GuildIcon({
    guild,
    size = "default",
}: {
    guild: Pick<APIGuild, "id" | "name" | "icon">;
    size?: "default" | "small";
}) {
    return (
        <span
            className={cn(
                "flex shrink-0 items-center justify-center overflow-hidden rounded-xl bg-secondary text-sm font-semibold text-foreground",
                size === "small" ? "size-9" : "size-10",
            )}
        >
            {guild.icon ? (
                <Image
                    src={`https://cdn.discordapp.com/icons/${guild.id}/${guild.icon}.webp?size=128`}
                    alt=""
                    width={40}
                    height={40}
                    className="size-full object-cover"
                />
            ) : (
                guild.name.trim().slice(0, 2).toLocaleUpperCase()
            )}
        </span>
    );
}

export default function GuildsDropdown({
    showProfile = false,
    bg,
    selected,
    link = true,
    showUnAdded = true,
    handleGuildSelected,
    onNavigate,
}: GuildsProps) {
    const { guilds, user } = useSessionStore();
    const { guild: currentGuild } = useGuildStore();
    const locale = useLocale();
    const t = useTranslations("guildsDropdown");
    const labels = useTranslations("guildSelector");
    const [query, setQuery] = useState("");
    const isUserSelected = Boolean(user && selected === user.id);
    const selectedGuild =
        guilds.find((item) => item.id === selected) ??
        (currentGuild?.id === selected ? currentGuild : undefined);
    const visibleGuilds = useMemo(() => {
        const search = query.trim().toLocaleLowerCase(locale);
        return (guilds as ExtendedGuild[])
            .filter(
                (item) =>
                    item.id !== selected &&
                    (showUnAdded || item.isInGuild) &&
                    item.name.toLocaleLowerCase(locale).includes(search),
            )
            .slice()
            .sort(
                (a, b) =>
                    Number(Boolean(b.isInGuild)) -
                        Number(Boolean(a.isInGuild)) ||
                    a.name.localeCompare(b.name, locale),
            );
    }, [guilds, selected, showUnAdded, query, locale]);

    return (
        <DropdownMenu
            onOpenChange={(open) => {
                if (!open) setQuery("");
            }}
        >
            <DropdownMenuTrigger asChild>
                <button
                    type="button"
                    aria-label={t("select_server")}
                    className={cn(
                        "group flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-start outline-none transition-colors hover:bg-sidebar-accent focus-visible:ring-2 focus-visible:ring-ring data-[state=open]:bg-sidebar-accent",
                        bg ?? "bg-secondary/60",
                    )}
                >
                    {isUserSelected ? (
                        <span className="flex size-10 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-secondary">
                            {user?.image_url ? (
                                <Image
                                    src={user.image_url}
                                    alt=""
                                    width={40}
                                    height={40}
                                    className="size-full object-cover"
                                />
                            ) : (
                                <UserRound className="size-5 text-muted-foreground" />
                            )}
                        </span>
                    ) : selectedGuild ? (
                        <GuildIcon guild={selectedGuild} />
                    ) : (
                        <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-secondary text-muted-foreground">
                            <Plus className="size-5" />
                        </span>
                    )}
                    <span className="min-w-0 flex-1">
                        <span className="block truncate text-sm font-semibold text-foreground">
                            {isUserSelected
                                ? user?.global_name || user?.username
                                : selectedGuild?.name || t("select_server")}
                        </span>
                        <span className="mt-0.5 block truncate text-xs text-muted-foreground">
                            {isUserSelected
                                ? t("profile_overview")
                                : selectedGuild
                                  ? t("current_server")
                                  : t("choose_server")}
                        </span>
                    </span>
                    <ChevronsUpDown
                        className="size-4 shrink-0 text-muted-foreground transition-colors group-hover:text-foreground"
                        aria-hidden="true"
                    />
                </button>
            </DropdownMenuTrigger>
            <DropdownMenuContent
                align="start"
                sideOffset={8}
                className="w-[var(--radix-dropdown-menu-trigger-width)] min-w-56 max-w-[calc(100vw-2rem)] rounded-xl p-1.5 shadow-xl"
                onCloseAutoFocus={() => setQuery("")}
            >
                <div className="relative px-1 pb-1.5 pt-1">
                    <Search
                        className="pointer-events-none absolute start-3 top-3 size-4 text-muted-foreground"
                        aria-hidden="true"
                    />
                    <input
                        value={query}
                        onChange={(event) => setQuery(event.target.value)}
                        onKeyDown={(event) => {
                            if (
                                event.key !== "Escape" &&
                                event.key !== "Tab" &&
                                event.key !== "ArrowDown" &&
                                event.key !== "ArrowUp"
                            )
                                event.stopPropagation();
                        }}
                        aria-label={t("search")}
                        placeholder={t("search")}
                        className="h-9 w-full rounded-lg bg-muted ps-9 pe-3 text-sm text-foreground outline-none placeholder:text-muted-foreground focus-visible:ring-2 focus-visible:ring-ring/50"
                    />
                </div>
                {showProfile && user && !isUserSelected && (
                    <>
                        <DropdownMenuItem asChild className="rounded-lg">
                            <Link
                                href={locale === "en" ? "/" : `/${locale}`}
                                onClick={onNavigate}
                            >
                                <UserRound className="size-4" />
                                {t("profile_overview")}
                            </Link>
                        </DropdownMenuItem>
                        <DropdownMenuSeparator />
                    </>
                )}
                <p className="px-3 pb-1 pt-2 text-xs font-medium text-muted-foreground">
                    {t("your_servers")}
                </p>
                {visibleGuilds.length === 0 ? (
                    <p className="px-3 py-5 text-center text-sm text-muted-foreground">
                        {query.trim() ? t("no_results") : t("no_other_servers")}
                    </p>
                ) : (
                    visibleGuilds.map((guild) => {
                        const row = (
                            <>
                                <GuildIcon guild={guild} size="small" />
                                <span className="min-w-0 flex-1">
                                    <span className="block truncate text-sm font-medium text-foreground">
                                        {guild.name}
                                    </span>
                                    <span className="mt-0.5 block truncate text-xs font-normal text-muted-foreground">
                                        {guild.approximate_member_count != null
                                            ? `${guild.approximate_member_count.toLocaleString(locale)} ${t("members")}`
                                            : guild.isInGuild
                                              ? labels("installed")
                                              : labels("notInstalled")}
                                    </span>
                                </span>
                                {guild.isInGuild ? (
                                    <Check
                                        className="size-4 shrink-0 text-success"
                                        aria-hidden="true"
                                    />
                                ) : (
                                    <Plus
                                        className="size-4 shrink-0 text-muted-foreground"
                                        aria-hidden="true"
                                    />
                                )}
                            </>
                        );
                        const className =
                            "flex min-w-0 gap-3 rounded-lg px-2 py-2 text-start";
                        return link ? (
                            <DropdownMenuItem
                                key={guild.id}
                                asChild
                                className={className}
                            >
                                <Link
                                    href={
                                        guild.isInGuild
                                            ? `${locale === "en" ? "" : `/${locale}`}/${guild.id}`
                                            : `/invite?guild_id=${encodeURIComponent(guild.id)}`
                                    }
                                    target={
                                        guild.isInGuild ? undefined : "_blank"
                                    }
                                    rel={
                                        guild.isInGuild
                                            ? undefined
                                            : "noopener noreferrer"
                                    }
                                    onClick={
                                        guild.isInGuild ? onNavigate : undefined
                                    }
                                    aria-label={
                                        !guild.isInGuild
                                            ? `${labels("addBot")} — ${guild.name}`
                                            : undefined
                                    }
                                >
                                    {row}
                                </Link>
                            </DropdownMenuItem>
                        ) : (
                            <DropdownMenuItem
                                key={guild.id}
                                className={className}
                                onSelect={() => handleGuildSelected?.(guild)}
                            >
                                {row}
                            </DropdownMenuItem>
                        );
                    })
                )}
            </DropdownMenuContent>
        </DropdownMenu>
    );
}
