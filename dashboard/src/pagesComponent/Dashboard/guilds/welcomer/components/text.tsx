"use client";

import { useRef, useState } from "react";
import { useTranslations } from "next-intl";
import { Switch } from "@/components/ui/switch";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import ChannelsDropdown from "@/components/ui/dropdowns/discord/ChannelsDropdown";
import useGuildWelcomer from "@/global/store/database/guilds/welcomer/welcomer.store";
import WelcomerVariables from "./WelcomerVariables";

type Variant = "normal" | "bot" | "self" | "vanity" | "unknown";
const variants: Variant[] = ["normal", "unknown", "vanity", "self", "bot"];
export default function WelcomerTextUi({
    type = "welcomerText",
}: {
    type: "welcomerText" | "goodbye" | "dmWelcomer";
}) {
    const t = useTranslations("dashboard.welcomer");
    const [variant, setVariant] = useState<Variant>("normal");
    const textareaRef = useRef<HTMLTextAreaElement>(null);
    const { welcomer, updateText, toggleText, updateWelcomerChannel } =
        useGuildWelcomer();
    if (!welcomer) return null;
    const settings = welcomer[type];
    const message = settings[variant] ?? "";
    const insertVariable = (value: string) => {
        const input = textareaRef.current;
        const start = input?.selectionStart ?? message.length;
        const end = input?.selectionEnd ?? message.length;
        updateText(
            type,
            variant,
            message.slice(0, start) + value + message.slice(end),
        );
        requestAnimationFrame(() => {
            input?.focus();
            input?.setSelectionRange(
                start + value.length,
                start + value.length,
            );
        });
    };
    return (
        <section className="space-y-5 rounded-xl bg-card p-4 sm:p-5">
            <div className="flex items-start justify-between gap-4">
                <div>
                    <h2
                        id={`welcomer-enabled-${type}`}
                        className="text-sm font-semibold text-foreground"
                    >
                        {t(`options.${type}.title`)}
                    </h2>
                    <p className="mt-1 text-sm text-muted-foreground">
                        {t(`options.${type}.description`)}
                    </p>
                </div>
                <Switch
                    checked={settings.enabled}
                    aria-labelledby={`welcomer-enabled-${type}`}
                    onCheckedChange={() => toggleText(type)}
                />
            </div>
            <div
                className={`grid gap-4 ${type !== "dmWelcomer" ? "sm:grid-cols-2" : ""}`}
            >
                <div className="space-y-2">
                    <p className="text-sm font-medium">{t("texts.type")}</p>
                    <Select
                        value={variant}
                        onValueChange={(value) => setVariant(value as Variant)}
                    >
                        <SelectTrigger
                            aria-label={t("texts.type")}
                            className="w-full rounded-lg"
                        >
                            <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                            {variants.map((item) => (
                                <SelectItem key={item} value={item}>
                                    {t(`types.${item}.title`)}
                                </SelectItem>
                            ))}
                        </SelectContent>
                    </Select>
                    <p className="text-xs text-muted-foreground">
                        {t(`types.${variant}.description`)}
                    </p>
                </div>
                {type !== "dmWelcomer" && (
                    <div className="space-y-2">
                        <p className="text-sm font-medium">
                            {t("texts.channel")}
                        </p>
                        <ChannelsDropdown
                            selectedChannels={
                                settings.channel ? [settings.channel] : []
                            }
                            channelTypes={["announcement", "text"]}
                            channelsChanged={(channel) =>
                                updateWelcomerChannel(type, channel.id)
                            }
                            showSelected
                        />
                    </div>
                )}
            </div>
            <div className="space-y-2">
                <div className="flex items-center justify-between gap-3">
                    <label
                        htmlFor={`welcomer-message-${type}`}
                        className="text-sm font-medium"
                    >
                        {t("messageLabel")}
                    </label>
                    <span className="text-xs tabular-nums text-muted-foreground">
                        {message.length} / 3000
                    </span>
                </div>
                <textarea
                    ref={textareaRef}
                    id={`welcomer-message-${type}`}
                    className="min-h-32 w-full resize-y rounded-lg border border-input bg-transparent px-3 py-2 text-sm text-foreground outline-none placeholder:text-muted-foreground focus-visible:ring-2 focus-visible:ring-ring"
                    value={message}
                    maxLength={3000}
                    onChange={(event) =>
                        updateText(type, variant, event.target.value)
                    }
                />
            </div>
            <WelcomerVariables onInsert={insertVariable} />
        </section>
    );
}
