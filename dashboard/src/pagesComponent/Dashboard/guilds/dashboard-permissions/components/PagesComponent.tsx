"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { ChevronDown, Search, ShieldCheck, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import useGuildDashboardPermissionsStore from "@/global/store/database/guilds/dashboard-permissions/DashboardPermissionsStore";
import useGuildStore from "@/global/store/guild/guildStore";
import dashboardSidebar from "@json/sidebar/dashboard.json";
import improvedSearch from "@functions_javascript/strings/ImprovedSearch";
import DashPermsAddRole from "./addRole";

export default function DashboardPermsPages() {
    const t = useTranslations("dashboard.dashboard-permissions");
    const labels = useTranslations("sidebar_component.channels_label");
    const { permissions, updateRole, removeRole } =
        useGuildDashboardPermissionsStore();
    const guild = useGuildStore((state) => state.guild);
    const [filter, setFilter] = useState("");
    const categories = dashboardSidebar
        .map((category) => ({
            ...category,
            pages: category.pages.flatMap((page) => {
                const match = permissions.find(
                    (item) => item.page === page.label,
                );
                return match &&
                    (!filter.trim() ||
                        improvedSearch(labels(page.label), filter.trim()))
                    ? [{ ...page, roles: match.roles }]
                    : [];
            }),
        }))
        .filter((category) => category.pages.length > 0);
    const permissionOptions = ["block", "read_only", "full_access"] as const;
    return (
        <div className="space-y-5 pb-24">
            <div className="rounded-xl bg-card p-4 text-sm leading-6 text-muted-foreground sm:p-5">
                <p>{t("accessExplanation")}</p>
                <p className="mt-1">{t("accessPrecedence")}</p>
            </div>
            <div className="relative max-w-md">
                <Search
                    className="pointer-events-none absolute start-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
                    aria-hidden="true"
                />
                <Input
                    type="search"
                    value={filter}
                    onChange={(event) => setFilter(event.target.value)}
                    placeholder={t("search.placeholder")}
                    aria-label={t("search.placeholder")}
                    className="h-10 ps-9"
                />
            </div>
            {categories.length === 0 ? (
                <p className="rounded-xl bg-card p-5 text-sm text-muted-foreground">
                    {filter.trim() ? t("noResults") : t("noPages")}
                </p>
            ) : (
                categories.map((category) => (
                    <section key={category.label} className="space-y-3">
                        <h2 className="px-1 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                            {labels(category.label)}
                        </h2>
                        <div className="overflow-hidden rounded-xl border border-border/60 bg-card">
                            {category.pages.map((page) => (
                                <details
                                    key={page.label}
                                    className="group border-b border-border/50 last:border-0"
                                >
                                    <summary className="flex cursor-pointer list-none items-center gap-3 px-4 py-4 outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring sm:px-5 [&::-webkit-details-marker]:hidden">
                                        <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-secondary text-muted-foreground">
                                            <ShieldCheck
                                                className="size-4"
                                                aria-hidden="true"
                                            />
                                        </span>
                                        <span className="min-w-0 flex-1">
                                            <span className="block text-sm font-semibold text-foreground">
                                                {labels(page.label)}
                                            </span>
                                            <span className="mt-1 block text-sm text-muted-foreground">
                                                {page.roles.length
                                                    ? t("roleCount", {
                                                          count: page.roles
                                                              .length,
                                                      })
                                                    : t("defaultAccess")}
                                            </span>
                                        </span>
                                        <ChevronDown className="size-4 shrink-0 text-muted-foreground transition-transform group-open:rotate-180 motion-reduce:transition-none" />
                                    </summary>
                                    <div className="space-y-3 px-4 pb-5 sm:px-5">
                                        <div className="flex items-center justify-between gap-3">
                                            <p className="text-sm font-medium">
                                                {t("tabel.roles")}
                                            </p>
                                            <DashPermsAddRole
                                                page={page.label}
                                                existingRoles={page.roles.map(
                                                    (role) => role.id,
                                                )}
                                            />
                                        </div>
                                        {page.roles.length === 0 ? (
                                            <p className="rounded-lg bg-secondary/50 px-4 py-3 text-sm text-muted-foreground">
                                                {t("noRoles")}
                                            </p>
                                        ) : (
                                            <div className="divide-y divide-border/50">
                                                {page.roles.map(
                                                    (role, index) => {
                                                        const roleName =
                                                            guild?.roles?.find(
                                                                (item) =>
                                                                    item.id ===
                                                                    role.id,
                                                            )?.name ?? role.id;
                                                        return (
                                                            <div
                                                                key={`${role.id}-${index}`}
                                                                className="flex flex-wrap items-center gap-3 py-3 sm:flex-nowrap"
                                                            >
                                                                <div className="min-w-0 flex-1">
                                                                    <p className="truncate text-sm font-medium">
                                                                        @
                                                                        {
                                                                            roleName
                                                                        }
                                                                    </p>
                                                                </div>
                                                                <Select
                                                                    value={String(
                                                                        role.permission,
                                                                    )}
                                                                    onValueChange={(
                                                                        value,
                                                                    ) =>
                                                                        updateRole(
                                                                            page.label,
                                                                            index,
                                                                            role.id,
                                                                            Number(
                                                                                value,
                                                                            ) as
                                                                                | 0
                                                                                | 1
                                                                                | 2,
                                                                        )
                                                                    }
                                                                >
                                                                    <SelectTrigger
                                                                        aria-label={t(
                                                                            "rolePermission",
                                                                            {
                                                                                role: roleName,
                                                                            },
                                                                        )}
                                                                        className="w-36 rounded-lg"
                                                                    >
                                                                        <SelectValue />
                                                                    </SelectTrigger>
                                                                    <SelectContent>
                                                                        {permissionOptions.map(
                                                                            (
                                                                                option,
                                                                                index,
                                                                            ) => (
                                                                                <SelectItem
                                                                                    key={
                                                                                        option
                                                                                    }
                                                                                    value={String(
                                                                                        index,
                                                                                    )}
                                                                                >
                                                                                    {t(
                                                                                        `permissions_options.${option}.title`,
                                                                                    )}
                                                                                </SelectItem>
                                                                            ),
                                                                        )}
                                                                    </SelectContent>
                                                                </Select>
                                                                <Button
                                                                    type="button"
                                                                    variant="ghost"
                                                                    size="icon-sm"
                                                                    aria-label={t(
                                                                        "removeRole",
                                                                        {
                                                                            role: roleName,
                                                                        },
                                                                    )}
                                                                    onClick={() =>
                                                                        removeRole(
                                                                            page.label,
                                                                            index,
                                                                        )
                                                                    }
                                                                >
                                                                    <Trash2 />
                                                                </Button>
                                                            </div>
                                                        );
                                                    },
                                                )}
                                            </div>
                                        )}
                                    </div>
                                </details>
                            ))}
                        </div>
                    </section>
                ))
            )}
        </div>
    );
}
