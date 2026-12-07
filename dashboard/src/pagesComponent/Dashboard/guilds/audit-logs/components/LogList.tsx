"use client";

import { useMemo, useState } from "react";
import { useTranslations } from "next-intl";
import { ChevronRight, ScrollText, Search } from "lucide-react";
import ColorPicker from "@/components/ui/ColorPicker";
import ChannelsDropdown from "@/components/ui/dropdowns/discord/ChannelsDropdown";
import RolesDropdown from "@/components/ui/dropdowns/discord/RolesDropdown";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import useGuildLogsStore from "@store/database/guilds/audit-logs/auditLogsStore";
import useGuildStore from "@store/guild/guildStore";
import logsJSON from "@json/dashboard/audit-logs.json";
import improvedSearch from "@/functions/javascript/strings/ImprovedSearch";

export default function LogsList() {
    const t = useTranslations("dashboard.audit-logs");
    const {
        logs,
        toggleLog,
        updateLogChannel,
        updateColor,
        toggleChannelsState,
        toggleRolesState,
        updateChannels,
        updateRoles,
        toggleExecutor,
    } = useGuildLogsStore();
    const guild = useGuildStore((state) => state.guild);
    const [category, setCategory] = useState("all");
    const [search, setSearch] = useState("");
    const [currentLog, setCurrentLog] = useState<string | null>(null);
    const [dialogOpen, setDialogOpen] = useState(false);
    const categories = [
        "all",
        ...new Set(logsJSON.map((item) => item.category)),
    ];
    const categoriesByType = useMemo(
        () => new Map(logsJSON.map((item) => [item.type, item.category])),
        [],
    );
    const visible = logs.filter((log) => {
        const categoryMatch =
            category === "all" || categoriesByType.get(log.type) === category;
        const query = search.trim();
        return (
            categoryMatch &&
            (!query ||
                improvedSearch(t(`logs-list.${log.type}.title`), query) ||
                improvedSearch(t(`logs-list.${log.type}.description`), query))
        );
    });
    const selected = logs.find((log) => log.type === currentLog);

    return (
        <section className="w-full space-y-5 pb-24">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
                <div className="space-y-1">
                    <h1 className="text-xl font-semibold tracking-tight text-foreground">
                        {t("directoryTitle")}
                    </h1>
                    <p className="text-sm text-muted-foreground">
                        {t("directoryDescription")}
                    </p>
                </div>
                <div className="relative w-full sm:max-w-xs">
                    <Search
                        aria-hidden="true"
                        className="pointer-events-none absolute start-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
                    />
                    <Input
                        type="search"
                        aria-label={t("search")}
                        placeholder={t("search")}
                        value={search}
                        onChange={(event) => setSearch(event.target.value)}
                        className="h-9 rounded-lg bg-card ps-9"
                    />
                </div>
            </div>
            <nav
                aria-label={t("categoryLabel")}
                className="flex gap-1 overflow-x-auto border-b border-border/60 pb-px"
            >
                {categories.map((item) => {
                    const active = category === item;
                    const count =
                        item === "all"
                            ? logs.length
                            : logs.filter(
                                  (log) =>
                                      categoriesByType.get(log.type) === item,
                              ).length;
                    return (
                        <button
                            key={item}
                            type="button"
                            aria-pressed={active}
                            onClick={() => setCategory(item)}
                            className={`relative inline-flex shrink-0 items-center gap-2 px-3 py-2.5 text-sm transition-colors focus-visible:outline-2 focus-visible:outline-ring ${active ? "font-semibold text-foreground after:absolute after:inset-x-2 after:bottom-0 after:h-0.5 after:rounded-full after:bg-foreground" : "text-muted-foreground hover:text-foreground"}`}
                        >
                            {t(`categories.${item}`)}
                            <span className="text-xs tabular-nums text-muted-foreground">
                                {count}
                            </span>
                        </button>
                    );
                })}
            </nav>
            {visible.length > 0 ? (
                <>
                    <div className="overflow-hidden rounded-xl border border-border/60 bg-card">
                        {visible.map((log) => {
                            const labelId = `audit-log-${log.type}`;
                            const channel = guild?.channels?.find(
                                (item) => item.id === log.channel,
                            );
                            return (
                                <article
                                    key={log.type}
                                    className="flex flex-wrap items-center gap-x-3 gap-y-3 border-b border-border/50 px-4 py-4 last:border-b-0 sm:flex-nowrap sm:px-5"
                                >
                                    <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-secondary text-muted-foreground">
                                        <ScrollText
                                            className="size-4"
                                            aria-hidden="true"
                                        />
                                    </span>
                                    <div className="min-w-0 flex-1">
                                        <h3
                                            id={labelId}
                                            className="text-sm font-semibold text-foreground"
                                        >
                                            {t(`logs-list.${log.type}.title`)}
                                        </h3>
                                        <p className="mt-1 text-sm leading-5 text-muted-foreground">
                                            {t(
                                                `logs-list.${log.type}.description`,
                                            )}
                                        </p>
                                        <p className="mt-1 text-xs text-muted-foreground">
                                            {log.channel
                                                ? `#${channel?.name ?? log.channel}`
                                                : t("noChannel")}
                                        </p>
                                    </div>
                                    <div className="ms-auto flex shrink-0 items-center gap-3">
                                        <Switch
                                            checked={log.enabled}
                                            aria-labelledby={labelId}
                                            onCheckedChange={() =>
                                                toggleLog(log.type)
                                            }
                                        />
                                        <Button
                                            type="button"
                                            variant="ghost"
                                            size="sm"
                                            className="gap-1 rounded-lg text-muted-foreground hover:text-foreground"
                                            aria-label={`${t("config-button")} — ${t(`logs-list.${log.type}.title`)}`}
                                            onClick={() => {
                                                setCurrentLog(log.type);
                                                setDialogOpen(true);
                                            }}
                                        >
                                            <span className="hidden sm:inline">
                                                {t("settings")}
                                            </span>
                                            <ChevronRight className="rtl:rotate-180" />
                                        </Button>
                                    </div>
                                </article>
                            );
                        })}
                    </div>
                </>
            ) : (
                <div
                    role="status"
                    className="rounded-xl bg-card px-5 py-10 text-center text-sm text-muted-foreground"
                >
                    {logs.length ? t("noResults") : t("empty")}
                </div>
            )}
            <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
                {selected && (
                    <DialogContent className="flex max-h-[min(85dvh,48rem)] flex-col gap-0 overflow-hidden rounded-2xl p-0 sm:max-w-xl">
                        <DialogHeader className="shrink-0 px-5 pb-5 pt-5 pe-14 sm:px-6 sm:pt-6 sm:pe-16">
                            <DialogTitle className="text-lg font-semibold">
                                {t(`logs-list.${selected.type}.title`)}
                            </DialogTitle>
                            <DialogDescription className="leading-relaxed">
                                {t(`logs-list.${selected.type}.description`)}
                            </DialogDescription>
                        </DialogHeader>
                        <div className="min-h-0 flex-1 space-y-5 overflow-y-auto overscroll-contain px-5 pb-5 sm:px-6 sm:pb-6">
                            <section className="space-y-3">
                                <div>
                                    <h3 className="text-sm font-semibold text-foreground">
                                        {t("destination")}
                                    </h3>
                                    <p className="mt-1 text-sm text-muted-foreground">
                                        {t("destinationDescription")}
                                    </p>
                                </div>
                                <ChannelsDropdown
                                    selectedChannels={
                                        selected.channel
                                            ? [selected.channel]
                                            : []
                                    }
                                    channelsChanged={(channel) =>
                                        updateLogChannel(
                                            selected.type,
                                            channel.id,
                                        )
                                    }
                                    channelTypes={["announcement", "text"]}
                                    maxHeight={200}
                                />
                            </section>
                            <section className="space-y-3">
                                <h3 className="text-sm font-semibold text-foreground">
                                    {t("appearance")}
                                </h3>
                                <div className="flex flex-wrap items-center justify-between gap-3">
                                    <div className="min-w-0 flex-1">
                                        <p className="text-sm font-medium text-foreground">
                                            {t("color")}
                                        </p>
                                        <p className="mt-1 text-sm text-muted-foreground">
                                            {t("colorDescription")}
                                        </p>
                                    </div>
                                    <ColorPicker
                                        color={selected.color}
                                        onChange={(color) =>
                                            updateColor(selected.type, color)
                                        }
                                        type="Colorful"
                                        className="flex h-9 shrink-0 items-center gap-2 rounded-lg bg-background px-3 text-sm text-foreground ring-1 ring-border hover:bg-secondary focus-visible:outline-2 focus-visible:outline-ring"
                                        element={
                                            <button
                                                type="button"
                                                aria-label={t("color")}
                                            >
                                                <span
                                                    aria-hidden="true"
                                                    className="size-4 rounded-full ring-1 ring-foreground/10"
                                                    style={{
                                                        backgroundColor:
                                                            selected.color,
                                                    }}
                                                />
                                                <span className="font-mono text-xs">
                                                    {selected.color}
                                                </span>
                                            </button>
                                        }
                                    />
                                </div>
                            </section>
                            {selected.executor !== undefined && (
                                <section className="flex items-center justify-between gap-4">
                                    <span
                                        id="audit-executor"
                                        className="text-sm font-medium text-foreground"
                                    >
                                        {t("executor")}
                                    </span>
                                    <Switch
                                        checked={selected.executor}
                                        aria-labelledby="audit-executor"
                                        onCheckedChange={() =>
                                            toggleExecutor(selected.type)
                                        }
                                    />
                                </section>
                            )}
                            {(selected.channels !== undefined ||
                                selected.roles !== undefined) && (
                                <section className="space-y-3">
                                    <div>
                                        <h3 className="text-sm font-semibold text-foreground">
                                            {t("filters")}
                                        </h3>
                                        <p className="mt-1 text-sm text-muted-foreground">
                                            {t("filtersDescription")}
                                        </p>
                                    </div>
                                    {selected.channels !== undefined && (
                                        <div className="space-y-2">
                                            <h4 className="text-sm font-medium text-foreground">
                                                {t("channels")}
                                            </h4>
                                            <Select
                                                value={
                                                    selected.channelsState ??
                                                    "disabled"
                                                }
                                                onValueChange={(value) => {
                                                    if (
                                                        value !==
                                                        (selected.channelsState ??
                                                            "disabled")
                                                    )
                                                        toggleChannelsState(
                                                            selected.type,
                                                        );
                                                }}
                                            >
                                                <SelectTrigger
                                                    aria-label={t("channels")}
                                                    className="w-full rounded-lg"
                                                >
                                                    <SelectValue />
                                                </SelectTrigger>
                                                <SelectContent>
                                                    <SelectItem value="enabled">
                                                        {t(
                                                            "toggles.channels.enabled",
                                                        )}
                                                    </SelectItem>
                                                    <SelectItem value="disabled">
                                                        {t(
                                                            "toggles.channels.disabled",
                                                        )}
                                                    </SelectItem>
                                                </SelectContent>
                                            </Select>
                                            <ChannelsDropdown
                                                selectedChannels={
                                                    selected.channels
                                                }
                                                channelsChanged={(channel) =>
                                                    updateChannels(
                                                        selected.type,
                                                        channel.id,
                                                    )
                                                }
                                                channelTypes={[
                                                    "text",
                                                    "announcement",
                                                ]}
                                            />
                                        </div>
                                    )}
                                    {selected.roles !== undefined && (
                                        <div className="space-y-2">
                                            <h4 className="text-sm font-medium text-foreground">
                                                {t("roles")}
                                            </h4>
                                            <Select
                                                value={
                                                    selected.rolesState ??
                                                    "disabled"
                                                }
                                                onValueChange={(value) => {
                                                    if (
                                                        value !==
                                                        (selected.rolesState ??
                                                            "disabled")
                                                    )
                                                        toggleRolesState(
                                                            selected.type,
                                                        );
                                                }}
                                            >
                                                <SelectTrigger
                                                    aria-label={t("roles")}
                                                    className="w-full rounded-lg"
                                                >
                                                    <SelectValue />
                                                </SelectTrigger>
                                                <SelectContent>
                                                    <SelectItem value="enabled">
                                                        {t(
                                                            "toggles.roles.enabled",
                                                        )}
                                                    </SelectItem>
                                                    <SelectItem value="disabled">
                                                        {t(
                                                            "toggles.roles.disabled",
                                                        )}
                                                    </SelectItem>
                                                </SelectContent>
                                            </Select>
                                            <RolesDropdown
                                                selectedRoles={selected.roles}
                                                rolesChanged={(role) =>
                                                    updateRoles(
                                                        selected.type,
                                                        role.id,
                                                    )
                                                }
                                            />
                                        </div>
                                    )}
                                </section>
                            )}
                        </div>
                    </DialogContent>
                )}
            </Dialog>
        </section>
    );
}
