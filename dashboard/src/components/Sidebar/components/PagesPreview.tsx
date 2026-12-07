"use client";

import profilePages from "@json/sidebar/profile.json";
import dashboardPages from "@json/sidebar/dashboard.json";
import extendedIcons from "@json/sidebar/extendends.json";
import Icons from "@/components/ui/Icons";
import { useLocale, useTranslations } from "next-intl";
import { IconsInterface } from "@/components/ui/Icons";
import { usePathname } from "next/navigation";
import Link from "next/link";
import { useState } from "react";
import { useSidebar } from "@/components/ui/sidebar";

interface Page {
    page: string;
    label: string;
    icon: IconsInterface["IconName"];
    extended: string | undefined;
}

interface Category {
    show: boolean;
    label: string;
    pages: Page[];
}

interface ExIcon {
    icon: string;
    textColor: string;
    bgColor: string;
    label: string;
    borderColor: string;
}

interface ExtendedIcons {
    [key: string]: ExIcon;
}

const icons: ExtendedIcons = extendedIcons as ExtendedIcons;

const defaultPagesIconsSizes = 19;

export default function PagesPreview() {
    const [expandedCategories, setExpandedCategories] = useState<{
        [key: string]: boolean;
    }>({});
    const cLabels = useTranslations("sidebar_component.channels_label");
    const pathname = usePathname();
    const locale = useLocale();
    const { isMobile, setOpenMobile } = useSidebar();

    const dashRegex = /^\/(?:[a-z]{2}(?:-[A-Z]{2})?\/)?([0-9]{7,})(\/|$)/;
    const isItDashboard = dashRegex.test(pathname || "");
    const categories: Category[] = (
        isItDashboard ? dashboardPages : profilePages
    ) as Category[];
    const currentGuild = pathname?.match(dashRegex)?.[1] || null;

    const toggleCategory = (categoryIndex: string) => {
        setExpandedCategories((prev) => ({
            ...prev,
            [categoryIndex]: !(prev[categoryIndex] ?? true),
        }));
    };

    function isActivePage(page: string): boolean {
        if (currentGuild === null) return pathname?.endsWith(page || "");
        return (
            (pathname?.includes(page) && page.length > 0) ||
            (page.length === 0 && pathname?.endsWith(currentGuild || ""))
        );
    }

    const categoryHasActivePage = (pages: Page[]) => {
        return pages.some((page) => isActivePage(page.page));
    };

    return (
        <div className="flex flex-col gap-5">
            {categories.map((category, categoryIndex) => {
                const isCategoryVisible = category.show;
                const isExpanded =
                    expandedCategories[categoryIndex] ?? category.show;
                const hasActivePage = categoryHasActivePage(category.pages);
                const showPages = isCategoryVisible
                    ? isExpanded || hasActivePage
                    : true;
                const chevronRotation = !isExpanded
                    ? "rotate-[180deg]"
                    : "rotate-[270deg]";

                return (
                    <div key={categoryIndex} className="flex flex-col gap-1">
                        {category.show && (
                            <button
                                onClick={() =>
                                    toggleCategory(String(categoryIndex))
                                }
                                className="flex w-full justify-between items-center px-3 py-2 text-muted-foreground hover:text-foreground transition-colors"
                                aria-expanded={isExpanded || hasActivePage}
                            >
                                <p className="text-xs font-semibold tracking-wide">
                                    {cLabels(
                                        category.label,
                                    ).toLocaleUpperCase()}
                                </p>
                                <div
                                    className={`${chevronRotation} transition-transform`}
                                >
                                    <Icons
                                        IconName="chevron-back"
                                        height={17}
                                        width={17}
                                    />
                                </div>
                            </button>
                        )}

                        {showPages && (
                            <div className="flex flex-col gap-1">
                                {category.pages
                                    .filter(
                                        (channel) =>
                                            !isCategoryVisible ||
                                            isExpanded ||
                                            isActivePage(channel.page),
                                    )
                                    .map((channel, pageIndex) => {
                                        const activeClass = isActivePage(
                                            channel.page,
                                        )
                                            ? "bg-sidebar-accent text-sidebar-accent-foreground font-semibold"
                                            : "";

                                        if (
                                            channel.extended === "soon" ||
                                            channel.extended ===
                                                "maintenance" ||
                                            isActivePage(channel.page)
                                        ) {
                                            return (
                                                <div
                                                    key={pageIndex}
                                                    aria-current={
                                                        isActivePage(
                                                            channel.page,
                                                        )
                                                            ? "page"
                                                            : undefined
                                                    }
                                                    className={`flex min-h-10 px-3 py-2 rounded-lg items-center justify-between text-muted-foreground ${activeClass} gap-2`}
                                                >
                                                    <div className="flex gap-3 items-center">
                                                        <span
                                                            className={
                                                                isActivePage(
                                                                    channel.page,
                                                                )
                                                                    ? "text-foreground"
                                                                    : ""
                                                            }
                                                        >
                                                            <Icons
                                                                IconName={
                                                                    channel.icon
                                                                }
                                                                height={
                                                                    defaultPagesIconsSizes
                                                                }
                                                                width={
                                                                    defaultPagesIconsSizes
                                                                }
                                                            />
                                                        </span>
                                                        <p
                                                            className={`text-sm ${activeClass}`}
                                                        >
                                                            {cLabels(
                                                                channel.label,
                                                            )}
                                                        </p>
                                                    </div>
                                                    {channel.extended && (
                                                        <ExtendedIcon
                                                            icon={
                                                                channel.extended
                                                            }
                                                        />
                                                    )}
                                                </div>
                                            );
                                        }

                                        const localePrefix =
                                            locale === "en" ? "" : `/${locale}`;
                                        const linkHref = isItDashboard
                                            ? `${localePrefix}/${currentGuild}${channel.page}`
                                            : `${localePrefix}/${channel.page}`;

                                        return (
                                            <Link
                                                href={linkHref}
                                                onClick={() => {
                                                    if (isMobile)
                                                        setOpenMobile(false);
                                                }}
                                                key={pageIndex}
                                                className={`flex min-h-10 hover:bg-sidebar-accent px-3 py-2 rounded-lg items-center justify-between text-muted-foreground hover:text-sidebar-accent-foreground transition-colors ${activeClass} gap-2`}
                                            >
                                                <div className="flex gap-3 items-center">
                                                    <span
                                                        className={
                                                            isActivePage(
                                                                channel.page,
                                                            )
                                                                ? "text-bot-color"
                                                                : ""
                                                        }
                                                    >
                                                        <Icons
                                                            IconName={
                                                                channel.icon
                                                            }
                                                            height={
                                                                defaultPagesIconsSizes
                                                            }
                                                            width={
                                                                defaultPagesIconsSizes
                                                            }
                                                        />
                                                    </span>
                                                    <p
                                                        className={`text-sm ${activeClass}`}
                                                    >
                                                        {cLabels(channel.label)}
                                                    </p>
                                                </div>
                                                {channel.extended && (
                                                    <ExtendedIcon
                                                        icon={channel.extended}
                                                    />
                                                )}
                                            </Link>
                                        );
                                    })}
                            </div>
                        )}
                    </div>
                );
            })}
        </div>
    );

    function ExtendedIcon({ icon }: { icon: string }) {
        const eLabels = useTranslations("sidebar_component.extended");
        const exIcon = icons[icon];

        if (!exIcon) return null;

        return (
            <div
                className="flex items-center justify-center gap-1 text-xs rounded-lg p-1"
                style={{ color: exIcon.textColor }}
            >
                <Icons
                    IconName={exIcon.icon as IconsInterface["IconName"]}
                    height={14}
                    width={14}
                />
                <span>{eLabels(exIcon.label)}</span>
            </div>
        );
    }
}
