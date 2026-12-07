"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useLocale, useTranslations } from "next-intl";
import { useTheme } from "next-themes";
import { useEffect, useRef, useState } from "react";
import {
    ArrowLeft,
    ChevronRight,
    Globe,
    LayoutDashboard,
    LogOut,
    Moon,
    Sun,
    UserRound,
} from "lucide-react";
import dashboardPages from "@json/sidebar/dashboard.json";
import useSessionStore from "@/global/store/session/sessionStore";
import useGuildStore from "@/global/store/guild/guildStore";
import useGuildSettingsStore from "@/global/store/database/guilds/settings/settingsStore";
import { SidebarTrigger } from "@/components/ui/sidebar";
import { Button } from "@/components/ui/button";
import { useGuildConfigQuery } from "@functions_api/queries/useGuildConfigQuery";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuRadioGroup,
    DropdownMenuRadioItem,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

const plugins: Record<string, string> = {
    "/audit-logs": "auditlogs",
    "/auto-responders": "responder",
    "/protection": "protection",
    "/welcomer": "welcomer",
    "/auto-roles": "autoroles",
    "/leveling": "leveling",
    "/automod": "automod",
    "/anti-raid": "antiraid",
};

export default function DashboardHeader() {
    const pathname = usePathname();
    const router = useRouter();
    const locale = useLocale();
    const { resolvedTheme, setTheme } = useTheme();
    const { user, logout } = useSessionStore();
    const guild = useGuildStore((state) => state.guild);
    const {
        plugins: settings,
        setQuerySettings,
        editorGuildId,
        togglePluginImmedietly,
    } = useGuildSettingsStore();
    const { status } = useGuildConfigQuery({
        feature: "settings",
        endpoint: "/guild/:guildId/settings",
        select: (data) => ({
            plugins: data?.plugins,
            settings: data?.settings,
        }),
        hydrate: setQuerySettings,
        editorGuildId,
    });
    const [saving, setSaving] = useState(false);
    const [menuView, setMenuView] = useState<"account" | "language" | "theme">(
        "account",
    );
    const menuBackRef = useRef<HTMLDivElement>(null);
    const t = useTranslations("sidebar_component.channels_label");
    const account = useTranslations("guildSelector");
    const themes = useTranslations("global.components.themes_selector.themes");
    const match = pathname.match(
        /^\/(?:[a-z]{2}(?:-[A-Z]{2})?\/)?\d{7,}(\/[^/]+)?\/?$/,
    );
    const route = match?.[1] ?? "";
    const page = dashboardPages
        .flatMap((category) => category.pages)
        .find((item) => item.page === route);
    const plugin = plugins[route];
    const enabled = plugin
        ? (settings?.systemPlugins?.[
              plugin as keyof typeof settings.systemPlugins
          ]?.enabled ?? false)
        : false;
    const name = user?.global_name || user?.username || account("account");

    useEffect(() => {
        if (menuView !== "account") menuBackRef.current?.focus();
    }, [menuView]);

    async function togglePlugin() {
        if (!plugin || saving) return;
        setSaving(true);
        try {
            await togglePluginImmedietly("systemPlugins", plugin);
        } finally {
            setSaving(false);
        }
    }

    function changeLanguage(nextLocale: string) {
        const path = pathname.replace(/^\/(?:en|ar)(?=\/|$)/, "") || "/";
        router.push(
            nextLocale === "en"
                ? path
                : `/${nextLocale}${path === "/" ? "" : path}`,
        );
    }

    return (
        <header className="flex h-14 shrink-0 items-center gap-3 px-4 sm:px-6">
            <SidebarTrigger className="shrink-0 text-muted-foreground hover:text-foreground" />
            <div className="flex min-w-0 flex-1 items-center gap-2 text-sm">
                <span className="truncate text-muted-foreground">
                    {guild?.name ?? "Lutex"}
                </span>
                {page && (
                    <>
                        <ChevronRight
                            aria-hidden="true"
                            className="size-4 shrink-0 text-muted-foreground/60 rtl:rotate-180"
                        />
                        <span className="truncate font-medium text-foreground">
                            {t(page.label)}
                        </span>
                    </>
                )}
            </div>
            {plugin && status === "loaded" && (
                <Button
                    variant="outline"
                    size="sm"
                    disabled={saving}
                    aria-pressed={enabled}
                    onClick={togglePlugin}
                >
                    <span
                        className={`size-2 rounded-full ${enabled ? "bg-success" : "bg-muted-foreground"}`}
                    />
                    <span className="hidden sm:inline">
                        {account(enabled ? "enabled" : "disabled")}
                    </span>
                    <span className="sr-only sm:hidden">
                        {account(enabled ? "enabled" : "disabled")}
                    </span>
                </Button>
            )}
            <DropdownMenu
                onOpenChange={(open) => {
                    if (!open) setMenuView("account");
                }}
            >
                <DropdownMenuTrigger asChild>
                    <button
                        type="button"
                        aria-label={account("account")}
                        className="flex size-9 shrink-0 items-center justify-center overflow-hidden rounded-full bg-secondary text-foreground outline-none ring-offset-background focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                    >
                        {user?.image_url ? (
                            <Image
                                src={user.image_url}
                                width={36}
                                height={36}
                                alt=""
                                className="size-full object-cover"
                            />
                        ) : (
                            <UserRound className="size-4" aria-hidden="true" />
                        )}
                    </button>
                </DropdownMenuTrigger>
                <DropdownMenuContent
                    align="end"
                    sideOffset={8}
                    className="w-56 max-w-[calc(100vw-2rem)] rounded-xl p-1.5"
                >
                    {menuView === "account" ? (
                        <>
                            <DropdownMenuLabel className="flex items-center gap-3 px-2 py-2 font-normal">
                                <span className="flex size-9 shrink-0 items-center justify-center overflow-hidden rounded-full bg-secondary">
                                    {user?.image_url ? (
                                        <Image
                                            src={user.image_url}
                                            width={36}
                                            height={36}
                                            alt=""
                                            className="size-full object-cover"
                                        />
                                    ) : (
                                        <UserRound className="size-4 text-muted-foreground" />
                                    )}
                                </span>
                                <span className="min-w-0">
                                    <span className="block truncate text-sm font-semibold text-foreground">
                                        {name}
                                    </span>
                                    {user?.username &&
                                        user.username !== name && (
                                            <span className="block truncate text-xs text-muted-foreground">
                                                @{user.username}
                                            </span>
                                        )}
                                </span>
                            </DropdownMenuLabel>
                            <DropdownMenuSeparator />
                            <DropdownMenuItem asChild className="rounded-lg">
                                <Link href="/">
                                    <LayoutDashboard />
                                    {account("dashboard")}
                                </Link>
                            </DropdownMenuItem>
                            <DropdownMenuItem
                                className="rounded-lg"
                                onSelect={(event) => {
                                    event.preventDefault();
                                    setMenuView("language");
                                }}
                            >
                                <Globe />
                                {account("language")}
                                <span className="ms-auto text-xs uppercase text-muted-foreground">
                                    {locale}
                                </span>
                                <ChevronRight className="size-4 text-muted-foreground rtl:rotate-180" />
                            </DropdownMenuItem>
                            <DropdownMenuItem
                                className="rounded-lg"
                                onSelect={(event) => {
                                    event.preventDefault();
                                    setMenuView("theme");
                                }}
                            >
                                {resolvedTheme === "light" ? <Sun /> : <Moon />}
                                {account("theme")}
                                <ChevronRight className="ms-auto size-4 text-muted-foreground rtl:rotate-180" />
                            </DropdownMenuItem>
                            <DropdownMenuSeparator />
                            <DropdownMenuItem
                                variant="destructive"
                                className="rounded-lg"
                                onSelect={async () => {
                                    if (await logout()) router.push("/");
                                }}
                            >
                                <LogOut />
                                {account("logout")}
                            </DropdownMenuItem>
                        </>
                    ) : (
                        <>
                            <DropdownMenuItem
                                ref={menuBackRef}
                                className="rounded-lg text-muted-foreground"
                                onSelect={(event) => {
                                    event.preventDefault();
                                    setMenuView("account");
                                }}
                            >
                                <ArrowLeft className="rtl:rotate-180" />
                                <span className="font-medium text-foreground">
                                    {account(menuView)}
                                </span>
                                <span className="sr-only">
                                    {account("back")}
                                </span>
                            </DropdownMenuItem>
                            <DropdownMenuSeparator />
                            {menuView === "language" ? (
                                <DropdownMenuRadioGroup
                                    value={locale}
                                    onValueChange={changeLanguage}
                                >
                                    <DropdownMenuRadioItem
                                        value="en"
                                        className="rounded-lg"
                                    >
                                        English
                                    </DropdownMenuRadioItem>
                                    <DropdownMenuRadioItem
                                        value="ar"
                                        className="rounded-lg"
                                    >
                                        <span lang="ar">العربية</span>
                                    </DropdownMenuRadioItem>
                                </DropdownMenuRadioGroup>
                            ) : (
                                <DropdownMenuRadioGroup
                                    value={resolvedTheme}
                                    onValueChange={setTheme}
                                >
                                    <DropdownMenuRadioItem
                                        value="dark"
                                        className="rounded-lg"
                                    >
                                        <Moon />
                                        {themes("dark")}
                                    </DropdownMenuRadioItem>
                                    <DropdownMenuRadioItem
                                        value="light"
                                        className="rounded-lg"
                                    >
                                        <Sun />
                                        {themes("light")}
                                    </DropdownMenuRadioItem>
                                </DropdownMenuRadioGroup>
                            )}
                        </>
                    )}
                </DropdownMenuContent>
            </DropdownMenu>
        </header>
    );
}
