"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import ChannelsDropdown from "@/components/ui/dropdowns/discord/ChannelsDropdown";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import useLevelingStore from "@/global/store/database/guilds/leveling/LevelingStore";

const variables = [
    "userName",
    "userGlobalName",
    "user",
    "userXP",
    "levelOld",
    "level",
    "levelNext",
    "levelRank",
    "nextXP",
    "nextRole",
    "nextRoleName",
    "nextRoleMention",
    "rolePrevious",
    "rolePreviousName",
    "rolePreviousMention",
    "roleCurrent",
    "roleCurrentName",
    "roleCurrentMention",
    "levelUpTime",
] as const;
export default function LevelingMessageComponent({
    currentLevelingType: type,
}: {
    currentLevelingType: "text" | "voice";
}) {
    const t = useTranslations("dashboard.leveling-page.text.message-settings");
    const vars = useTranslations("dashboard.leveling-page.text.vars");
    const page = useTranslations("dashboard.leveling-page");
    const {
        leveling,
        updateMessageChannel,
        updateMessage,
        updateDmMessage,
        toggleDmEnabled,
    } = useLevelingStore();
    const [target, setTarget] = useState<"message" | "dm">("message");
    const messages = leveling[type].messages;
    const textareaClass =
        "min-h-28 w-full resize-y rounded-lg border border-input bg-transparent px-3 py-2 text-sm text-foreground outline-none placeholder:text-muted-foreground focus-visible:ring-2 focus-visible:ring-ring";
    return (
        <section className="space-y-5 rounded-xl bg-card p-4 sm:p-5">
            <div>
                <h2 className="text-sm font-semibold text-foreground">
                    {t("title")}
                </h2>
                <p className="mt-1 text-sm text-muted-foreground">
                    {t("description")}
                </p>
            </div>
            <div className="space-y-2">
                <p className="text-sm font-medium">
                    {page("announcementChannel")}
                </p>
                <ChannelsDropdown
                    selectedChannels={
                        messages.channel ? [messages.channel] : []
                    }
                    channelTypes={["announcement", "text"]}
                    channelsChanged={(channel) =>
                        updateMessageChannel(type, channel.id)
                    }
                    showSelected
                />
            </div>
            <div className="space-y-2">
                <label
                    htmlFor={`level-message-${type}`}
                    className="text-sm font-medium"
                >
                    {page("announcementMessage")}
                </label>
                <textarea
                    id={`level-message-${type}`}
                    className={textareaClass}
                    placeholder={t("content-holder")}
                    maxLength={2000}
                    value={messages.message ?? ""}
                    onFocus={() => setTarget("message")}
                    onChange={(event) =>
                        updateMessage(type, event.target.value)
                    }
                />
            </div>
            <div className="flex items-start justify-between gap-4">
                <div>
                    <p
                        id={`dm-enabled-${type}`}
                        className="text-sm font-medium"
                    >
                        {t("dm.title")}
                    </p>
                    <p className="mt-1 text-sm text-muted-foreground">
                        {t("dm.description")}
                    </p>
                </div>
                <Switch
                    checked={messages.dm.enabled}
                    aria-labelledby={`dm-enabled-${type}`}
                    onCheckedChange={() => {
                        toggleDmEnabled(type);
                        if (messages.dm.enabled) setTarget("message");
                    }}
                />
            </div>
            {messages.dm.enabled && (
                <div className="space-y-2">
                    <label
                        htmlFor={`level-dm-${type}`}
                        className="text-sm font-medium"
                    >
                        {page("directMessage")}
                    </label>
                    <textarea
                        id={`level-dm-${type}`}
                        className={textareaClass}
                        placeholder={t("content-holder")}
                        maxLength={2000}
                        value={messages.dm.message ?? ""}
                        onFocus={() => setTarget("dm")}
                        onChange={(event) =>
                            updateDmMessage(type, event.target.value)
                        }
                    />
                </div>
            )}
            <details className="group">
                <summary className="cursor-pointer text-sm font-medium text-foreground">
                    {vars("variables-title")}
                </summary>
                <p className="mt-2 text-sm text-muted-foreground">
                    {target === "dm"
                        ? page("variablesDm")
                        : page("variablesAnnouncement")}
                </p>
                <div className="mt-3 flex flex-wrap gap-2">
                    {variables.map((key) => (
                        <Button
                            key={key}
                            type="button"
                            variant="secondary"
                            size="sm"
                            title={vars(key)}
                            className="h-8 font-mono text-xs"
                            onClick={() => {
                                const label = `[${key}]`;
                                if (target === "dm")
                                    updateDmMessage(
                                        type,
                                        `${messages.dm.message ?? ""} ${label}`.trimStart(),
                                    );
                                else
                                    updateMessage(
                                        type,
                                        `${messages.message ?? ""} ${label}`.trimStart(),
                                    );
                            }}
                        >{`[${key}]`}</Button>
                    ))}
                </div>
            </details>
        </section>
    );
}
