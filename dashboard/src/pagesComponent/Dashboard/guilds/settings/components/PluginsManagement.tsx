"use client";

import { useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import {
    Bell,
    Bot,
    Gamepad2,
    Gift,
    Hand,
    Link2,
    ListChecks,
    MessageSquare,
    Radio,
    Search,
    Shield,
    ShieldAlert,
    Sparkles,
    Ticket,
    TrendingUp,
    UserPlus,
    Users,
    type LucideIcon,
} from "lucide-react";
import { Input } from "@/components/ui/input";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import useGuildSettingsStore, {
    PluginConfig,
    PluginsConfig,
} from "@store/database/guilds/settings/settingsStore";

const icons: Record<string, LucideIcon> = {
    welcomer: Hand,
    autoroles: UserPlus,
    selfroles: Users,
    auditlogs: ListChecks,
    responder: MessageSquare,
    protection: Shield,
    antiraid: ShieldAlert,
    leveling: TrendingUp,
    automod: Bot,
    tickets: Ticket,
    giveaways: Gift,
    trackinvites: Link2,
    games: Gamepad2,
    youtube: Radio,
    twitch: Radio,
    instagram: Bell,
    redit: MessageSquare,
    x: MessageSquare,
    facebook: Users,
};

type StatusFilter = "all" | "on" | "off";

export default function PluginManagement() {
    const t = useTranslations("dashboard.settingsPage.plugins");
    const locale = useLocale();
    const { plugins, togglePlugin } = useGuildSettingsStore();
    const [query, setQuery] = useState("");
    const [filter, setFilter] = useState<StatusFilter>("all");
    const search = query.trim().toLocaleLowerCase(locale);
    const categories = Object.entries(plugins ?? {})
        .map(([category, pluginData]) => {
            const translationCategory =
                category === "integrationsPlugins"
                    ? "integerationsPlugins"
                    : category;
            const entries = Object.entries(
                pluginData as Record<string, PluginConfig>,
            ).filter(([key, value]) => {
                const matchesStatus =
                    filter === "all" || value.enabled === (filter === "on");
                const text =
                    `${t(`${translationCategory}.${key}.title`)} ${t(`${translationCategory}.${key}.description`)}`.toLocaleLowerCase(
                        locale,
                    );
                return matchesStatus && (!search || text.includes(search));
            });
            return { category, translationCategory, entries };
        })
        .filter(({ entries }) => entries.length > 0);

    return (
        <section aria-labelledby="plugins-heading">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <h2
                    id="plugins-heading"
                    className="text-lg font-semibold text-foreground"
                >
                    {t("heading")}
                </h2>
                <div className="flex flex-col gap-2 min-[420px]:flex-row sm:w-auto">
                    <div className="relative min-w-0 sm:w-64">
                        <Search
                            aria-hidden="true"
                            className="pointer-events-none absolute start-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
                        />
                        <Input
                            type="search"
                            aria-label={t("search")}
                            placeholder={t("search")}
                            value={query}
                            onChange={(event) => setQuery(event.target.value)}
                            className="h-10 rounded-lg bg-card ps-9"
                        />
                    </div>
                    <Select
                        value={filter}
                        onValueChange={(value) =>
                            setFilter(value as StatusFilter)
                        }
                    >
                        <SelectTrigger
                            aria-label={t("filterLabel")}
                            className="rounded-lg bg-card min-[420px]:w-36"
                        >
                            <SelectValue />
                        </SelectTrigger>
                        <SelectContent className="rounded-xl">
                            <SelectItem value="all" className="rounded-lg">
                                {t("filterAll")}
                            </SelectItem>
                            <SelectItem value="on" className="rounded-lg">
                                {t("filterOn")}
                            </SelectItem>
                            <SelectItem value="off" className="rounded-lg">
                                {t("filterOff")}
                            </SelectItem>
                        </SelectContent>
                    </Select>
                </div>
            </div>

            {categories.length === 0 ? (
                <p
                    role="status"
                    className="mt-5 rounded-xl bg-card px-5 py-8 text-center text-sm text-muted-foreground"
                >
                    {t("noResults")}
                </p>
            ) : (
                <div className="mt-6 space-y-8">
                    {categories.map(
                        ({ category, translationCategory, entries }) => (
                            <section key={category}>
                                <h3 className="text-base font-semibold text-muted-foreground">
                                    {t(`${translationCategory}.title`)}
                                </h3>
                                <div className="mt-3 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
                                    {entries.map(([key, value]) => {
                                        const Icon = icons[key] ?? Sparkles;
                                        return (
                                            <div
                                                key={key}
                                                className="flex min-w-0 items-center gap-3 rounded-xl bg-card p-5"
                                            >
                                                <span className="flex size-12 shrink-0 items-center justify-center rounded-lg bg-secondary text-foreground">
                                                    <Icon
                                                        className="size-7"
                                                        aria-hidden="true"
                                                    />
                                                </span>
                                                <div className="min-w-0 flex-1">
                                                    <h4
                                                        id={`plugin-${category}-${key}`}
                                                        className="text-base font-semibold leading-6 text-foreground"
                                                    >
                                                        {t(
                                                            `${translationCategory}.${key}.title`,
                                                        )}
                                                    </h4>
                                                    <p
                                                        id={`plugin-description-${category}-${key}`}
                                                        className="mt-1 text-base leading-6 text-muted-foreground"
                                                    >
                                                        {t(
                                                            `${translationCategory}.${key}.description`,
                                                        )}
                                                    </p>
                                                </div>
                                                <Switch
                                                    className="mt-1"
                                                    aria-labelledby={`plugin-${category}-${key}`}
                                                    aria-describedby={`plugin-description-${category}-${key}`}
                                                    checked={value.enabled}
                                                    onCheckedChange={() =>
                                                        togglePlugin(
                                                            category as keyof PluginsConfig,
                                                            key,
                                                        )
                                                    }
                                                />
                                            </div>
                                        );
                                    })}
                                </div>
                            </section>
                        ),
                    )}
                </div>
            )}
        </section>
    );
}
