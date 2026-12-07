"use client";

import Image from "next/image";
import Link from "next/link";
import { Archivo } from "next/font/google";
import { useLocale, useTranslations } from "next-intl";
import { LayoutGrid, Plus } from "lucide-react";
import type { APIGuild } from "discord-api-types/v10";
import useSessionStore from "@store/session/sessionStore";
import useGuildStore from "@/global/store/guild/guildStore";
import GuildsDropdown from "@/components/Dropdowns/Guilds/GuildsDropdown";
import PagesPreview from "./components/PagesPreview";
import { Sidebar, useSidebar } from "../ui/sidebar";
import { Tooltip, TooltipContent, TooltipTrigger } from "../ui/tooltip";
import { useDir } from "@/contexts/DirContext";

type DashboardGuild = Pick<APIGuild, "id" | "name" | "icon"> & { isInGuild?: boolean };

const wordmarkFont = Archivo({
    subsets: ["latin"],
    weight: "900",
    style: "italic",
    display: "swap",
});

export default function SidebarComponent() {
    const { guilds } = useSessionStore();
    const { guild } = useGuildStore();
    const { setOpenMobile, isMobile } = useSidebar();
    const locale = useLocale();
    const t = useTranslations("guildSelector");
    const dir = useDir();
    const localePrefix = locale === "en" ? "" : `/${locale}`;
    const available = guilds as DashboardGuild[];
    const servers: DashboardGuild[] =
        guild && !available.some((item) => item.id === guild.id)
            ? [{ ...guild, isInGuild: true }, ...available]
            : available;
    const closeMobile = () => {
        if (isMobile) setOpenMobile(false);
    };

    return (
        <Sidebar
            variant="inset"
            className="bg-sidebar"
            side={dir === "rtl" ? "right" : "left"}
            dir={dir}
        >
            <div className="flex h-full min-h-0 w-full">
                <nav
                    aria-label={t("servers")}
                    className="hidden w-16 shrink-0 flex-col items-center gap-2 overflow-y-auto bg-background/40 px-2 py-4 lg:flex"
                >
                    <Tooltip>
                        <TooltipTrigger asChild>
                            <Link
                                href={`${localePrefix}/`}
                                onClick={closeMobile}
                                aria-label={t("dashboard")}
                                className="flex size-11 shrink-0 items-center justify-center rounded-2xl bg-secondary text-foreground transition-colors hover:bg-sidebar-accent focus-visible:outline-2 focus-visible:outline-ring"
                            >
                                <LayoutGrid className="size-5" />
                            </Link>
                        </TooltipTrigger>
                        <TooltipContent side={dir === "rtl" ? "left" : "right"}>
                            {t("dashboard")}
                        </TooltipContent>
                    </Tooltip>
                    <div className="h-2 shrink-0" />
                    {servers.map((server) => {
                        const active = server.id === guild?.id;
                        const installed = active || server.isInGuild === true;
                        const icon = server.icon ? (
                            <Image
                                src={`https://cdn.discordapp.com/icons/${server.id}/${server.icon}.webp?size=128`}
                                alt=""
                                width={44}
                                height={44}
                                className="size-11 object-cover"
                            />
                        ) : (
                            <span className="flex size-11 items-center justify-center bg-secondary text-sm font-semibold text-foreground">
                                {server.name.slice(0, 2).toUpperCase()}
                            </span>
                        );
                        const iconContent = (
                            <>
                                <span
                                    className={`absolute -start-2 w-1 rounded-e-full bg-foreground transition-all ${active ? "h-8" : "h-2 opacity-0 group-hover/guild:opacity-70"}`}
                                />
                                <span
                                    className={`size-11 overflow-hidden transition-[border-radius,opacity,filter] duration-200 ${active ? "rounded-2xl" : "rounded-full group-hover/guild:rounded-2xl group-focus-visible/guild:rounded-2xl"} ${installed ? "" : "opacity-45 grayscale"}`}
                                >
                                    {icon}
                                </span>
                                {!installed && (
                                    <span
                                        aria-hidden="true"
                                        className="absolute inset-0 flex items-center justify-center rounded-2xl bg-black/55 text-white opacity-0 transition-opacity group-hover/guild:opacity-100 group-focus-visible/guild:opacity-100 [@media(hover:none)]:opacity-100"
                                    >
                                        <Plus className="size-5" />
                                    </span>
                                )}
                            </>
                        );
                        return (
                            <Tooltip key={server.id}>
                                <TooltipTrigger asChild>
                                    {installed ? (
                                        <Link
                                            href={`${localePrefix}/${server.id}`}
                                            onClick={closeMobile}
                                            aria-label={server.name}
                                            aria-current={
                                                active ? "page" : undefined
                                            }
                                            className="group/guild relative flex size-11 shrink-0 items-center justify-center rounded-2xl focus-visible:outline-2 focus-visible:outline-ring"
                                        >
                                            {iconContent}
                                        </Link>
                                    ) : (
                                        <a
                                            href={`/invite?guild_id=${encodeURIComponent(server.id)}`}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            aria-label={`${t("addBot")} — ${server.name}`}
                                            className="group/guild relative flex size-11 shrink-0 items-center justify-center rounded-2xl focus-visible:outline-2 focus-visible:outline-ring"
                                        >
                                            {iconContent}
                                        </a>
                                    )}
                                </TooltipTrigger>
                                <TooltipContent
                                    side={dir === "rtl" ? "left" : "right"}
                                >
                                    {server.name}
                                    {!installed && ` · ${t("addBot")}`}
                                </TooltipContent>
                            </Tooltip>
                        );
                    })}
                    <Tooltip>
                        <TooltipTrigger asChild>
                            <Link
                                href={`${localePrefix}/`}
                                onClick={closeMobile}
                                aria-label={t("browseServers")}
                                className="flex size-11 shrink-0 items-center justify-center rounded-full bg-secondary text-muted-foreground transition-all hover:rounded-2xl hover:bg-sidebar-accent hover:text-foreground focus-visible:outline-2 focus-visible:outline-ring"
                            >
                                <Plus className="size-5" />
                            </Link>
                        </TooltipTrigger>
                        <TooltipContent side={dir === "rtl" ? "left" : "right"}>
                            {t("browseServers")}
                        </TooltipContent>
                    </Tooltip>
                </nav>
                <div className="flex min-w-0 flex-1 flex-col">
                    <div className="flex min-h-16 shrink-0 items-center justify-center px-4 pt-1">
                        <span
                            className={`${wordmarkFont.className} sidebar-wordmark text-3xl tracking-wide text-sidebar-foreground`}
                            dir="ltr"
                            aria-label="Lutex"
                        >
                            {"Lutex".split("").map((letter, index) => (
                                <span
                                    key={index}
                                    aria-hidden="true"
                                    className="sidebar-wordmark-letter"
                                    style={{
                                        animationDelay: `${index * 80}ms`,
                                    }}
                                >
                                    {letter}
                                </span>
                            ))}
                        </span>
                    </div>
                    <div className="px-3 pb-2 lg:hidden">
                        <GuildsDropdown
                            selected={guild?.id}
                            showProfile={false}
                            link
                            onNavigate={closeMobile}
                        />
                    </div>
                    <nav
                        className="min-h-0 flex-grow overflow-y-auto px-2 py-3"
                        aria-label={t("serverSettings")}
                    >
                        <PagesPreview />
                    </nav>
                </div>
            </div>
        </Sidebar>
    );
}
