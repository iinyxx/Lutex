"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { useLocale, useTranslations } from "next-intl";
import {
    Check,
    ChevronsUpDown,
    Hash,
    Megaphone,
    MessagesSquare,
    Volume2,
    Folder,
    X,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
    Command,
    CommandEmpty,
    CommandInput,
    CommandItem,
    CommandList,
} from "@/components/ui/command";
import {
    Popover,
    PopoverAnchor,
    PopoverContent,
    PopoverTrigger,
} from "@/components/ui/popover";

export type MentionOption = {
    id: string;
    name: string;
    type: "channel" | "role";
    channelType?: number;
    color?: number;
    icon?: string | null;
    emoji?: string | null;
    selectable?: boolean;
};

function MentionIcon({ option }: { option: MentionOption }) {
    if (option.type === "channel") {
        const Icon =
            option.channelType === 2
                ? Volume2
                : option.channelType === 4
                  ? Folder
                  : option.channelType === 5
                    ? Megaphone
                    : option.channelType === 15
                      ? MessagesSquare
                      : Hash;
        return (
            <Icon
                className="size-4 shrink-0 text-muted-foreground"
                aria-hidden="true"
            />
        );
    }
    const color = option.color
        ? `#${option.color.toString(16).padStart(6, "0")}`
        : undefined;
    return (
        <span
            className="relative flex size-5 shrink-0 items-center justify-center"
            aria-hidden="true"
        >
            {option.icon ? (
                <Image
                    src={`https://cdn.discordapp.com/role-icons/${option.id}/${option.icon}.png?size=32`}
                    width={20}
                    height={20}
                    alt=""
                    className="size-5 object-contain"
                />
            ) : option.emoji ? (
                <span className="text-base leading-none">{option.emoji}</span>
            ) : (
                <span
                    className="size-3 rounded-full bg-muted-foreground"
                    style={color ? { backgroundColor: color } : undefined}
                />
            )}
            {(option.icon || option.emoji) && (
                <span
                    className="absolute -bottom-0.5 -end-0.5 size-2 rounded-full bg-muted-foreground ring-1 ring-popover"
                    style={color ? { backgroundColor: color } : undefined}
                />
            )}
        </span>
    );
}

export default function MentionCombobox({
    label,
    kind,
    options,
    selected,
    onToggle,
    disabled = false,
    loading = false,
    showSelected = true,
    background,
    maxHeight = 300,
}: {
    label: string;
    kind: "channel" | "role";
    options: MentionOption[];
    selected: string[];
    onToggle: (id: string) => void;
    disabled?: boolean;
    loading?: boolean;
    showSelected?: boolean;
    background?: string;
    maxHeight?: number;
}) {
    const t = useTranslations("global.components.mentionSelector");
    const locale = useLocale();
    const [open, setOpen] = useState(false);
    const [query, setQuery] = useState("");
    useEffect(() => {
        if (disabled || loading) setOpen(false);
    }, [disabled, loading]);
    const needle = query.replace(/^[#@]/, "").trim().toLocaleLowerCase(locale);
    const filtered = options.filter(
        (option) =>
            (option.selectable !== false || selected.includes(option.id)) &&
            (showSelected || !selected.includes(option.id)) &&
            option.name.toLocaleLowerCase(locale).includes(needle),
    );
    const optionMap = new Map(options.map((option) => [option.id, option]));

    return (
        <Popover
            open={open}
            onOpenChange={(value) => {
                setOpen(value && !disabled && !loading);
                if (!value) setQuery("");
            }}
        >
            <PopoverAnchor asChild>
                <div
                    className={`flex min-h-12 w-full flex-wrap items-center gap-2 rounded-lg border ${background ?? "bg-background"} px-2 py-1.5 focus-within:border-ring focus-within:ring-3 focus-within:ring-ring/30 ${disabled || loading ? "opacity-60" : ""}`}
                >
                    {selected.map((id) => {
                        const option = optionMap.get(id);
                        return (
                            <span
                                key={id}
                                className="inline-flex min-h-8 max-w-full items-center gap-1.5 rounded-md bg-secondary ps-2.5 text-base text-foreground"
                            >
                                {option && <MentionIcon option={option} />}
                                <span className="truncate">
                                    {option?.name ?? id}
                                </span>
                                <Button
                                    type="button"
                                    disabled={disabled || loading}
                                    variant="ghost"
                                    size="icon-sm"
                                    className="hover:bg-transparent dark:hover:bg-transparent"
                                    aria-label={t("removeItem", {
                                        name: option?.name ?? id,
                                    })}
                                    onClick={() => onToggle(id)}
                                >
                                    <X />
                                </Button>
                            </span>
                        );
                    })}
                    <PopoverTrigger asChild>
                        <Button
                            type="button"
                            disabled={disabled || loading}
                            variant="ghost"
                            role="combobox"
                            aria-expanded={open}
                            aria-label={label}
                            className="h-9 min-w-10 flex-1 justify-between rounded-md px-2 text-base font-normal hover:bg-transparent aria-expanded:bg-transparent dark:hover:bg-transparent dark:aria-expanded:bg-transparent"
                        >
                            {selected.length === 0 && (
                                <span className="flex min-w-0 items-center gap-2 text-muted-foreground">
                                    <span
                                        aria-hidden="true"
                                        className="text-base font-semibold"
                                    >
                                        {kind === "role" ? "@" : "#"}
                                    </span>
                                    <span className="truncate">{label}</span>
                                </span>
                            )}
                            <ChevronsUpDown className="ms-auto text-muted-foreground" />
                        </Button>
                    </PopoverTrigger>
                </div>
            </PopoverAnchor>
            <PopoverContent
                align="start"
                side="top"
                sideOffset={6}
                className="w-(--radix-popover-trigger-width) min-w-56 max-w-[calc(100vw-2rem)] overflow-hidden rounded-xl p-0"
            >
                <Command shouldFilter={false}>
                    <div className="flex items-center gap-1 px-2">
                        <span
                            aria-hidden="true"
                            className="ps-2 text-base font-semibold text-muted-foreground"
                        >
                            {kind === "role" ? "@" : "#"}
                        </span>
                        <CommandInput
                            autoFocus
                            aria-label={label}
                            placeholder={t("searchOptions")}
                            value={query}
                            onValueChange={setQuery}
                            className="h-12 ps-1 text-base"
                        />
                    </div>
                    <CommandList className="p-1.5" style={{ maxHeight }}>
                        <CommandEmpty>{t("noOptions")}</CommandEmpty>
                        {filtered.map((option) => (
                            <CommandItem
                                className="min-h-10 text-base"
                                key={option.id}
                                value={option.id}
                                onSelect={() => onToggle(option.id)}
                            >
                                <MentionIcon option={option} />
                                <span className="min-w-0 flex-1 truncate">
                                    {option.name}
                                </span>
                                {selected.includes(option.id) && (
                                    <Check
                                        className="size-4 shrink-0 text-foreground"
                                        aria-hidden="true"
                                    />
                                )}
                            </CommandItem>
                        ))}
                    </CommandList>
                </Command>
            </PopoverContent>
        </Popover>
    );
}
