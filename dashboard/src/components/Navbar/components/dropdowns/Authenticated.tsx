"use client";
import Link from "next/link";
import { useLocale, useTranslations } from "next-intl";
import useNavDropdown from "../../store/openDropdown";
import useSessionStore from "@/global/store/session/sessionStore";
import { useState } from "react";
import Icons from "@/components/ui/Icons";
import Image from "next/image";
import { useTheme } from "next-themes";
import dynamic from "next/dynamic";

const LanguageSelector = dynamic(() => import("./LanguageSelector"));
const ThemesSelector = dynamic(() => import("./ThemesSelector"));

export default function NavDropAuthenticated() {
    const locale = useLocale();
    const t = useTranslations("navbar_component");
    const t2 = useTranslations("global.components.themes_selector");
    const t3 = useTranslations("guildSelector");
    const { close } = useNavDropdown();
    const { logout } = useSessionStore();
    const [logoutStatus, setLogoutstatus] = useState<"loading" | null>(null);
    const [currentPage, setCurrentPage] = useState<
        "default" | "language" | "themes"
    >("default");

    const { resolvedTheme } = useTheme();

    const handleLogoutFunc = async () => {
        setLogoutstatus("loading");
        const loggedOut = await logout();
        if (!loggedOut) setLogoutstatus(null);
        return;
    };

    if (currentPage !== "default")
        return (
            <div className="flex flex-col gap-3">
                <button
                    className="transition-all duration-200 hover:bg-card cursor-pointer hover:text-header-color flex gap-2 items-center w-full py-3 px-3 text-left border-b-[1px] border-border-transparent"
                    onClick={() => setCurrentPage("default")}
                >
                    <Icons
                        IconName="chevron-back"
                        height={20}
                        width={20}
                        className="mt-1"
                    />
                    <p>{t("buttons.back")}</p>
                </button>
                {currentPage === "language" && <LanguageSelector />}
                {currentPage === "themes" && <ThemesSelector />}
            </div>
        );

    return (
        <ul className="flex flex-col">
            <li className="transition-all duration-200 hover:bg-card cursor-pointer hover:text-header-color">
                <Link
                    href="/"
                    className="block w-full py-3 px-7"
                    onClick={close}
                >
                    {t3("dashboard")}
                </Link>
            </li>

            <div className="h-[1px] w-full bg-card my-2"></div>

            <div className="h-[1px] w-full bg-card my-2"></div>

            <li
                className="transition-all duration-200 hover:bg-card cursor-pointer hover:text-header-color"
                onClick={() => setCurrentPage("language")}
            >
                <button className="w-full py-3 px-7 text-left flex items-center justify-between">
                    <div className="flex items-center gap-3">
                        <Image
                            src={`/flags/${locale}.png`}
                            height={25}
                            width={40}
                            alt={locale}
                            quality={100}
                            className="rounded-sm"
                        />
                        <p>{locale}</p>
                    </div>
                    <Icons
                        IconName="chevron-back"
                        height={20}
                        width={20}
                        className="rotate-180"
                    />
                </button>
            </li>

            <li
                className="transition-all duration-200 hover:bg-card cursor-pointer hover:text-header-color"
                onClick={() => setCurrentPage("themes")}
            >
                <button className="w-full py-3 px-7 text-left flex items-center justify-between">
                    <div className="flex items-center gap-3">
                        <p>{t2(`themes.${resolvedTheme}`)}</p>
                    </div>
                    <Icons
                        IconName="chevron-back"
                        height={20}
                        width={20}
                        className="rotate-180"
                    />
                </button>
            </li>

            <div className="h-[1px] w-full bg-card my-2"></div>

            <li className="transition-all duration-200 hover:bg-card cursor-pointer hover:text-danger">
                <button
                    className="w-full py-3 px-7 text-left text-danger"
                    onClick={handleLogoutFunc}
                >
                    {logoutStatus === "loading" && (
                        <Icons IconName="loading" height={20} width={20} />
                    )}
                    {logoutStatus === null && t("buttons.logout")}
                </button>
            </li>
        </ul>
    );
}
