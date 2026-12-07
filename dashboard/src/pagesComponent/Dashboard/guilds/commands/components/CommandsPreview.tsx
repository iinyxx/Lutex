"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import {
    ChevronDown,
    Hash,
    Minus,
    Plus,
    Search,
    Terminal,
    UsersRound,
    X,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import MentionCombobox, {
    type MentionOption,
} from "@/components/ui/dropdowns/discord/MentionCombobox";
import useGuildCommandsStore from "@store/database/guilds/commands/commandsStore";
import useGuildStore from "@store/guild/guildStore";
import improvedSearch from "@functions_javascript/strings/ImprovedSearch";

export default function CommandsPreview({
    currentTab,
    categories,
    onCategoryChange,
}: {
    currentTab: { id: string; label: string };
    categories: string[];
    onCategoryChange: (category: string) => void;
}) {
    const {
        commands,
        removeShortcut,
        addShortcut,
        toggleCommand,
        addChannels,
        toggleChannelState,
        addRoles,
        toggleRolesState,
        toggleDeleteTime,
        toggleAutoDelete,
        changeDeleteTime,
        changeCmdDeleteTime,
    } = useGuildCommandsStore();
    const guild = useGuildStore((state) => state.guild);
    const t = useTranslations("dashboard.commandsPage");
    const [filter, setFilter] = useState("");
    const [expanded, setExpanded] = useState<string[]>([]);
    const [shortcuts, setShortcuts] = useState<Record<string, string>>({});
    const channels: MentionOption[] = (guild?.channels ?? [])
        .filter((channel) => [0, 5, 15].includes(channel.type))
        .map((channel) => ({
            id: channel.id,
            name: channel.name ?? channel.id,
            type: "channel",
            channelType: channel.type,
        }));
    const roles: MentionOption[] = [...(guild?.roles ?? [])]
        .sort((a, b) => b.position - a.position)
        .filter((role) => role.id !== guild?.id)
        .map((role) => ({
            id: role.id,
            name: role.name,
            type: "role",
            color: role.color,
            icon: role.icon,
            emoji: role.unicode_emoji,
            selectable:
                guild?.clientPosition == null ||
                (role.position ?? role.rawPosition ?? -1) <=
                    guild.clientPosition,
        }));
    const visible = commands.filter(
        (cmd) =>
            (currentTab.id === "all" || cmd.category === currentTab.id) &&
            (!filter.trim() ||
                improvedSearch(cmd.name, filter.trim()) ||
                improvedSearch(cmd.description, filter.trim())),
    );

    return (
        <section className="space-y-5">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
                <div className="space-y-1">
                    <h1 className="text-xl font-semibold tracking-tight text-foreground">
                        {t("directoryTitle")}
                    </h1>
                    <p className="text-sm text-muted-foreground">
                        {t("directoryDescription")}
                    </p>
                </div>
                {commands.length > 0 && (
                    <div className="relative w-full sm:max-w-xs">
                        <Search
                            aria-hidden="true"
                            className="pointer-events-none absolute start-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
                        />
                        <Input
                            type="search"
                            aria-label={t("searchTitle")}
                            placeholder={t("searchTitle")}
                            value={filter}
                            onChange={(event) => setFilter(event.target.value)}
                            className="h-9 rounded-lg bg-card ps-9"
                        />
                    </div>
                )}
            </div>
            {commands.length > 0 && (
                <nav
                    aria-label={t("categoryLabel")}
                    className="flex gap-1 overflow-x-auto border-b border-border/60 pb-px"
                >
                    {categories.map((category) => {
                        const selected = currentTab.id === category;
                        const count =
                            category === "all"
                                ? commands.length
                                : commands.filter(
                                      (cmd) => cmd.category === category,
                                  ).length;
                        return (
                            <button
                                key={category}
                                type="button"
                                aria-pressed={selected}
                                onClick={() => onCategoryChange(category)}
                                className={`relative inline-flex shrink-0 items-center gap-2 px-3 py-2.5 text-sm transition-colors focus-visible:outline-2 focus-visible:outline-ring ${selected ? "font-semibold text-foreground after:absolute after:inset-x-2 after:bottom-0 after:h-0.5 after:rounded-full after:bg-foreground" : "text-muted-foreground hover:text-foreground"}`}
                            >
                                {t.has(`categories.${category}`)
                                    ? t(`categories.${category}`)
                                    : category}
                                <span className="text-xs tabular-nums text-muted-foreground">
                                    {count}
                                </span>
                            </button>
                        );
                    })}
                </nav>
            )}
            {visible.length === 0 && (
                <p
                    role="status"
                    className="rounded-xl bg-card px-5 py-8 text-center text-sm text-muted-foreground"
                >
                    {commands.length ? t("noResults") : t("empty")}
                </p>
            )}
            <div
                className={
                    visible.length
                        ? "overflow-hidden rounded-xl border border-border/60 bg-card"
                        : ""
                }
            >
                {visible.map((command) => {
                    const isOpen = expanded.includes(command.name);
                    const titleId = `command-${command.name}`;
                    const add = () => {
                        const value = shortcuts[command.name];
                        if (value && addShortcut(command.name, value, t))
                            setShortcuts((old) => ({
                                ...old,
                                [command.name]: "",
                            }));
                    };
                    return (
                        <article
                            key={command.name}
                            className="border-b border-border/50 last:border-b-0"
                        >
                            <div className="flex flex-wrap items-center gap-x-3 gap-y-3 px-4 py-4 sm:flex-nowrap sm:px-5">
                                <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-secondary text-muted-foreground">
                                    <Terminal
                                        className="size-4"
                                        aria-hidden="true"
                                    />
                                </span>
                                <div className="min-w-0 flex-1">
                                    <h3
                                        id={titleId}
                                        className="break-words text-sm font-semibold text-foreground"
                                    >
                                        {command.name}
                                    </h3>
                                    <p className="mt-1 text-sm leading-5 text-muted-foreground">
                                        {command.description}
                                    </p>
                                </div>
                                <div className="ms-auto flex shrink-0 items-center gap-3">
                                    <Switch
                                        checked={command.enabled}
                                        aria-labelledby={titleId}
                                        onCheckedChange={() =>
                                            toggleCommand(command.name)
                                        }
                                    />
                                    <Button
                                        type="button"
                                        variant="ghost"
                                        size="sm"
                                        className="gap-1 rounded-lg text-muted-foreground hover:text-foreground"
                                        aria-label={`${t("configure")} — ${command.name}`}
                                        aria-expanded={isOpen}
                                        aria-controls={
                                            isOpen
                                                ? `settings-${command.name}`
                                                : undefined
                                        }
                                        onClick={() =>
                                            setExpanded((old) =>
                                                isOpen
                                                    ? old.filter(
                                                          (name) =>
                                                              name !==
                                                              command.name,
                                                      )
                                                    : [...old, command.name],
                                            )
                                        }
                                    >
                                        <span className="hidden sm:inline">
                                            {t("settings")}
                                        </span>
                                        <ChevronDown
                                            className={`transition-transform motion-reduce:transition-none ${isOpen ? "rotate-180" : ""}`}
                                        />
                                    </Button>
                                </div>
                            </div>
                            {isOpen && (
                                <div
                                    id={`settings-${command.name}`}
                                    className="space-y-6 bg-muted/30 px-4 py-5 sm:px-5"
                                >
                                    <section className="space-y-3">
                                        <div>
                                            <h3 className="text-sm font-semibold text-foreground">
                                                {t("alias")}
                                            </h3>
                                            <p className="mt-1 text-sm text-muted-foreground">
                                                {t("shortcutDescription")}
                                            </p>
                                        </div>
                                        {command.shortcuts.length > 0 && (
                                            <div className="flex flex-wrap gap-2">
                                                {command.shortcuts.map(
                                                    (shortcut) => (
                                                        <span
                                                            key={shortcut}
                                                            className="inline-flex items-center gap-1 rounded-md bg-secondary ps-2.5 text-sm text-foreground"
                                                        >
                                                            <span dir="auto">
                                                                {shortcut}
                                                            </span>
                                                            <Button
                                                                type="button"
                                                                variant="ghost"
                                                                size="icon-xs"
                                                                aria-label={t(
                                                                    "removeItem",
                                                                    {
                                                                        name: shortcut,
                                                                    },
                                                                )}
                                                                onClick={() =>
                                                                    removeShortcut(
                                                                        command.name,
                                                                        shortcut,
                                                                        t,
                                                                    )
                                                                }
                                                            >
                                                                <X />
                                                            </Button>
                                                        </span>
                                                    ),
                                                )}
                                            </div>
                                        )}
                                        <form
                                            className="flex max-w-md gap-2"
                                            onSubmit={(event) => {
                                                event.preventDefault();
                                                add();
                                            }}
                                        >
                                            <Input
                                                aria-label={t(
                                                    "shortcutPlaceholder",
                                                )}
                                                placeholder={t(
                                                    "shortcutPlaceholder",
                                                )}
                                                value={
                                                    shortcuts[command.name] ??
                                                    ""
                                                }
                                                onChange={(event) =>
                                                    setShortcuts((old) => ({
                                                        ...old,
                                                        [command.name]:
                                                            event.target.value,
                                                    }))
                                                }
                                                className="h-10 rounded-lg bg-background"
                                            />
                                            <Button
                                                type="submit"
                                                variant="secondary"
                                                className="h-10 rounded-lg"
                                                disabled={
                                                    !shortcuts[command.name]
                                                }
                                            >
                                                <Plus />
                                                {t("addShortcut")}
                                            </Button>
                                        </form>
                                    </section>
                                    <div className="grid gap-5 lg:grid-cols-2">
                                        {[
                                            {
                                                type: "channels" as const,
                                                icon: Hash,
                                                options: channels,
                                                selected: command.channels,
                                                state: command.channelsState,
                                                changeState: () =>
                                                    toggleChannelState(
                                                        command.name,
                                                    ),
                                                change: (id: string) =>
                                                    addChannels(
                                                        command.name,
                                                        id,
                                                        t,
                                                    ),
                                            },
                                            {
                                                type: "roles" as const,
                                                icon: UsersRound,
                                                options: roles,
                                                selected: command.roles,
                                                state: command.rolesState,
                                                changeState: () =>
                                                    toggleRolesState(
                                                        command.name,
                                                    ),
                                                change: (id: string) =>
                                                    addRoles(
                                                        command.name,
                                                        id,
                                                        t,
                                                    ),
                                            },
                                        ].map(
                                            ({
                                                type,
                                                icon: Icon,
                                                options,
                                                selected,
                                                state,
                                                changeState,
                                                change,
                                            }) => (
                                                <section
                                                    key={type}
                                                    className="space-y-3"
                                                >
                                                    <h3 className="flex items-center gap-2 text-sm font-semibold text-foreground">
                                                        <Icon className="size-4 text-muted-foreground" />
                                                        {t(type)}
                                                    </h3>
                                                    <Select
                                                        value={state}
                                                        onValueChange={(
                                                            value,
                                                        ) => {
                                                            if (value !== state)
                                                                changeState();
                                                        }}
                                                    >
                                                        <SelectTrigger
                                                            aria-label={t(type)}
                                                            className="rounded-lg bg-background"
                                                        >
                                                            <SelectValue />
                                                        </SelectTrigger>
                                                        <SelectContent className="rounded-xl">
                                                            <SelectItem
                                                                value="enabled"
                                                                className="rounded-lg"
                                                            >
                                                                {t(
                                                                    `toggles.${type}.enabled`,
                                                                )}
                                                            </SelectItem>
                                                            <SelectItem
                                                                value="disabled"
                                                                className="rounded-lg"
                                                            >
                                                                {t(
                                                                    `toggles.${type}.disabled`,
                                                                )}
                                                            </SelectItem>
                                                        </SelectContent>
                                                    </Select>
                                                    <MentionCombobox
                                                        kind={
                                                            type === "channels"
                                                                ? "channel"
                                                                : "role"
                                                        }
                                                        label={t(
                                                            type === "channels"
                                                                ? "selectChannels"
                                                                : "selectRoles",
                                                        )}
                                                        options={options}
                                                        selected={selected}
                                                        onToggle={change}
                                                    />
                                                </section>
                                            ),
                                        )}
                                    </div>
                                    <div className="grid gap-3 lg:grid-cols-2">
                                        {[
                                            {
                                                key: "auto_delete" as const,
                                                enabled: command.autodelete,
                                                value: command.cmddeleteafter,
                                                toggle: () =>
                                                    toggleAutoDelete(
                                                        command.name,
                                                    ),
                                                change: (value: number) =>
                                                    changeCmdDeleteTime(
                                                        command.name,
                                                        value,
                                                    ),
                                            },
                                            {
                                                key: "response_delete" as const,
                                                enabled: command.deletetime,
                                                value: command.deleteafter,
                                                toggle: () =>
                                                    toggleDeleteTime(
                                                        command.name,
                                                    ),
                                                change: (value: number) =>
                                                    changeDeleteTime(
                                                        command.name,
                                                        value,
                                                    ),
                                            },
                                        ].map(
                                            ({
                                                key,
                                                enabled,
                                                value,
                                                toggle,
                                                change,
                                            }) => (
                                                <section
                                                    key={key}
                                                    className="rounded-lg bg-secondary/60 p-4"
                                                >
                                                    <div className="flex items-start gap-3">
                                                        <div className="min-w-0 flex-1">
                                                            <h3
                                                                id={`${command.name}-${key}`}
                                                                className="text-sm font-semibold text-foreground"
                                                            >
                                                                {t(
                                                                    `options.${key}.title`,
                                                                )}
                                                            </h3>
                                                            <p className="mt-1 text-sm leading-5 text-muted-foreground">
                                                                {t(
                                                                    `options.${key}.description`,
                                                                )}
                                                            </p>
                                                        </div>
                                                        <Switch
                                                            checked={enabled}
                                                            aria-labelledby={`${command.name}-${key}`}
                                                            onCheckedChange={
                                                                toggle
                                                            }
                                                        />
                                                    </div>
                                                    {enabled && (
                                                        <div className="mt-4 space-y-2">
                                                            <label
                                                                htmlFor={`${command.name}-${key}-seconds`}
                                                                className="text-sm font-medium text-foreground"
                                                            >
                                                                {t(
                                                                    "options.delete_time.seconds",
                                                                )}
                                                            </label>
                                                            <div className="flex items-center gap-2">
                                                                <Input
                                                                    id={`${command.name}-${key}-seconds`}
                                                                    type="number"
                                                                    min={1}
                                                                    max={60}
                                                                    value={
                                                                        value
                                                                    }
                                                                    aria-label={t(
                                                                        "timeFor",
                                                                        {
                                                                            setting:
                                                                                t(
                                                                                    `options.${key}.title`,
                                                                                ),
                                                                        },
                                                                    )}
                                                                    onChange={(
                                                                        event,
                                                                    ) => {
                                                                        const n =
                                                                            parseInt(
                                                                                event
                                                                                    .target
                                                                                    .value,
                                                                                10,
                                                                            );
                                                                        if (
                                                                            Number.isFinite(
                                                                                n,
                                                                            )
                                                                        )
                                                                            change(
                                                                                Math.max(
                                                                                    1,
                                                                                    Math.min(
                                                                                        60,
                                                                                        n,
                                                                                    ),
                                                                                ),
                                                                            );
                                                                    }}
                                                                    className="h-10 min-w-0 flex-1 rounded-lg bg-background text-base"
                                                                />
                                                                <Button
                                                                    type="button"
                                                                    variant="outline"
                                                                    size="icon"
                                                                    className="size-10 shrink-0 rounded-lg"
                                                                    aria-label={t(
                                                                        "decreaseTime",
                                                                        {
                                                                            setting:
                                                                                t(
                                                                                    `options.${key}.title`,
                                                                                ),
                                                                        },
                                                                    )}
                                                                    disabled={
                                                                        value <=
                                                                        1
                                                                    }
                                                                    onClick={() =>
                                                                        change(
                                                                            Math.max(
                                                                                1,
                                                                                value -
                                                                                    1,
                                                                            ),
                                                                        )
                                                                    }
                                                                >
                                                                    <Minus />
                                                                </Button>
                                                                <Button
                                                                    type="button"
                                                                    variant="outline"
                                                                    size="icon"
                                                                    className="size-10 shrink-0 rounded-lg"
                                                                    aria-label={t(
                                                                        "increaseTime",
                                                                        {
                                                                            setting:
                                                                                t(
                                                                                    `options.${key}.title`,
                                                                                ),
                                                                        },
                                                                    )}
                                                                    disabled={
                                                                        value >=
                                                                        60
                                                                    }
                                                                    onClick={() =>
                                                                        change(
                                                                            Math.max(
                                                                                1,
                                                                                Math.min(
                                                                                    60,
                                                                                    value +
                                                                                        1,
                                                                                ),
                                                                            ),
                                                                        )
                                                                    }
                                                                >
                                                                    <Plus />
                                                                </Button>
                                                            </div>
                                                        </div>
                                                    )}
                                                </section>
                                            ),
                                        )}
                                    </div>
                                </div>
                            )}
                        </article>
                    );
                })}
            </div>
        </section>
    );
}
