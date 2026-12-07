"use client";

import { useTranslations } from "next-intl";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import ChannelsDropdown from "@/components/ui/dropdowns/discord/ChannelsDropdown";
import useAntiRaidStore from "@/global/store/database/guilds/anti-raid/AntiRaidStore";

type RaidType = "joinSpam" | "messageSpam";
type Unit = "s" | "m" | "h" | "d" | "mo";
const units = [
    ["s", "seconds"],
    ["m", "minutes"],
    ["h", "hours"],
    ["d", "days"],
    ["mo", "months"],
] as const;

function DurationField({
    id,
    label,
    value,
    onNumber,
    onUnit,
}: {
    id: string;
    label: string;
    value: string;
    onNumber: (value: string) => void;
    onUnit: (value: Unit) => void;
}) {
    const t = useTranslations("dashboard.anti-raid.vars.time-selector");
    const page = useTranslations("dashboard.anti-raid");
    const [amount, unit] = value.split("_");
    return (
        <div className="space-y-2">
            <label htmlFor={id} className="text-sm font-medium text-foreground">
                {label}
            </label>
            <div className="flex gap-2">
                <Input
                    id={id}
                    type="number"
                    min={1}
                    value={amount || ""}
                    onChange={(event) => onNumber(event.target.value || "1")}
                    className="h-10 w-28 rounded-lg"
                />
                <Select
                    value={unit || "d"}
                    onValueChange={(next) => onUnit(next as Unit)}
                >
                    <SelectTrigger
                        aria-label={page("durationUnit")}
                        className="min-w-0 flex-1 rounded-lg"
                    >
                        <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                        {units.map(([key, name]) => (
                            <SelectItem key={key} value={key}>
                                {t(name)}
                            </SelectItem>
                        ))}
                    </SelectContent>
                </Select>
            </div>
        </div>
    );
}

export default function RaidSettings({ type }: { type: RaidType }) {
    const t = useTranslations("dashboard.anti-raid");
    const copy = useTranslations(
        `dashboard.anti-raid.${type === "joinSpam" ? "joins-spam" : "message-spam"}`,
    );
    const actionLabels = useTranslations("dashboard.anti-raid.vars.actions");
    const store = useAntiRaidStore();
    const raid = store.antiRaid[type];
    const settings = raid.settings;
    const threshold =
        type === "joinSpam"
            ? store.antiRaid.joinSpam.settings.noUsers
            : store.antiRaid.messageSpam.settings.noMessage;
    const channelLock = store.antiRaid.messageSpam.settings.lockChannel;
    return (
        <div className="space-y-6">
            <div className="flex items-start gap-4">
                <div className="min-w-0 flex-1">
                    <h2
                        id={`raid-${type}`}
                        className="text-base font-semibold text-foreground"
                    >
                        {t(type === "joinSpam" ? "tabs.join" : "tabs.messages")}
                    </h2>
                    <p className="mt-1 text-sm text-muted-foreground">
                        {copy("description")}
                    </p>
                </div>
                <Switch
                    checked={raid.enabled}
                    aria-labelledby={`raid-${type}`}
                    onCheckedChange={() => store.toggleSpamEnabled(type)}
                />
            </div>
            <section className="space-y-4 rounded-xl border border-border/60 bg-card p-4 sm:p-5">
                <div>
                    <h3 className="text-sm font-semibold text-foreground">
                        {t("detection")}
                    </h3>
                    <p className="mt-1 text-sm text-muted-foreground">
                        {t("detectionDescription")}
                    </p>
                </div>
                <div className="grid gap-4 sm:grid-cols-2">
                    <div className="space-y-2">
                        <label
                            htmlFor={`raid-threshold-${type}`}
                            className="text-sm font-medium text-foreground"
                        >
                            {copy(
                                type === "joinSpam"
                                    ? "no-users"
                                    : "no-messages",
                            )}
                        </label>
                        <Input
                            id={`raid-threshold-${type}`}
                            type="number"
                            min={1}
                            max={1000}
                            value={threshold}
                            onChange={(event) =>
                                store.updateNoUsers(
                                    type,
                                    Number(event.target.value) || 1,
                                )
                            }
                            className="rounded-lg"
                        />
                    </div>
                    <div className="space-y-2">
                        <label
                            htmlFor={`raid-window-${type}`}
                            className="text-sm font-medium text-foreground"
                        >
                            {copy("time-interval")}
                        </label>
                        <Input
                            id={`raid-window-${type}`}
                            type="number"
                            min={1}
                            max={60}
                            value={settings.time}
                            onChange={(event) =>
                                store.updateTime(
                                    type,
                                    Number(event.target.value) || 1,
                                )
                            }
                            className="rounded-lg"
                        />
                    </div>
                </div>
                <div className="flex items-start justify-between gap-4">
                    <div>
                        <p
                            id={`raid-age-${type}`}
                            className="text-sm font-medium text-foreground"
                        >
                            {copy("account-age.title")}
                        </p>
                        <p className="mt-1 text-sm text-muted-foreground">
                            {copy("account-age.description")}
                        </p>
                    </div>
                    <Switch
                        checked={settings.accountAge.enabled}
                        aria-labelledby={`raid-age-${type}`}
                        onCheckedChange={() =>
                            store.toggleSpamAccountAgeEnabled(type)
                        }
                    />
                </div>
                {settings.accountAge.enabled && (
                    <DurationField
                        id={`raid-age-duration-${type}`}
                        label={t("accountAgeDuration")}
                        value={settings.accountAge.date}
                        onNumber={(value) =>
                            store.updateAccountAgeNumber(type, value)
                        }
                        onUnit={(value) =>
                            store.updateAccountAgeUnit(type, value)
                        }
                    />
                )}
            </section>
            <section className="space-y-4 rounded-xl border border-border/60 bg-card p-4 sm:p-5">
                <h3 className="text-sm font-semibold text-foreground">
                    {t("response")}
                </h3>
                <div
                    className={`grid gap-4 ${settings.action !== "kick" ? "sm:grid-cols-2" : ""}`}
                >
                    <div className="space-y-2">
                        <label
                            htmlFor={`raid-action-${type}`}
                            className="text-sm font-medium text-foreground"
                        >
                            {t("action")}
                        </label>
                        <Select
                            value={settings.action}
                            onValueChange={(value) =>
                                store.updateAction(
                                    type,
                                    value as
                                        | "kick"
                                        | "ban"
                                        | "mute"
                                        | "timeout",
                                )
                            }
                        >
                            <SelectTrigger
                                id={`raid-action-${type}`}
                                className="w-full rounded-lg"
                            >
                                <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                                {(
                                    ["kick", "ban", "mute", "timeout"] as const
                                ).map((action) => (
                                    <SelectItem key={action} value={action}>
                                        {actionLabels(`${action}.title`)}
                                    </SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                    </div>
                    {settings.action !== "kick" && (
                        <DurationField
                            id={`raid-action-duration-${type}`}
                            label={t("actionDuration")}
                            value={settings.actionDuration}
                            onNumber={(value) =>
                                store.updateActionDurationNumber(type, value)
                            }
                            onUnit={(value) =>
                                store.updateActionDurationUnit(type, value)
                            }
                        />
                    )}
                </div>
                {type === "joinSpam" ? (
                    <div className="flex items-start justify-between gap-4">
                        <div>
                            <p
                                id="raid-welcomer"
                                className="text-sm font-medium text-foreground"
                            >
                                {copy("welcomer-disable.title")}
                            </p>
                            <p className="mt-1 text-sm text-muted-foreground">
                                {copy("welcomer-disable.description")}
                            </p>
                        </div>
                        <Switch
                            checked={
                                store.antiRaid.joinSpam.settings.disableWelcomer
                            }
                            aria-labelledby="raid-welcomer"
                            onCheckedChange={store.toggleDisableWelcomer}
                        />
                    </div>
                ) : (
                    <>
                        <div className="flex items-start justify-between gap-4">
                            <div>
                                <p
                                    id="raid-lock"
                                    className="text-sm font-medium text-foreground"
                                >
                                    {copy("channel-lock.title")}
                                </p>
                                <p className="mt-1 text-sm text-muted-foreground">
                                    {copy("channel-lock.description")}
                                </p>
                            </div>
                            <Switch
                                checked={channelLock.enabled}
                                aria-labelledby="raid-lock"
                                onCheckedChange={store.toggleLockChannel}
                            />
                        </div>
                        {channelLock.enabled && (
                            <DurationField
                                id="raid-lock-duration"
                                label={t("lockDuration")}
                                value={channelLock.duration}
                                onNumber={store.updateLockChannelNumber}
                                onUnit={store.updateLockChannelUnit}
                            />
                        )}
                    </>
                )}
            </section>
            <section className="space-y-4 rounded-xl border border-border/60 bg-card p-4 sm:p-5">
                <div>
                    <h3 className="text-sm font-semibold text-foreground">
                        {copy("message-config.title")}
                    </h3>
                    <p className="mt-1 text-sm text-muted-foreground">
                        {copy("message-config.description")}
                    </p>
                </div>
                <div className="space-y-2">
                    <p className="text-sm font-medium text-foreground">
                        {copy("message-config.raid-channel.title")}
                    </p>
                    <ChannelsDropdown
                        selectedChannels={
                            raid.message.channel ? [raid.message.channel] : []
                        }
                        channelsChanged={(channel) =>
                            store.updateMessageChannel(type, channel.id)
                        }
                        channelTypes={["text", "announcement"]}
                    />
                </div>
                <div className="grid gap-4 sm:grid-cols-2">
                    {(["start", "end"] as const).map((key) => (
                        <div key={key} className="space-y-2">
                            <label
                                htmlFor={`raid-${type}-${key}`}
                                className="text-sm font-medium text-foreground"
                            >
                                {copy(
                                    `message-config.raid-${key}-message.title`,
                                )}
                            </label>
                            <textarea
                                id={`raid-${type}-${key}`}
                                value={raid.message[key]}
                                onChange={(event) =>
                                    key === "start"
                                        ? store.updateMessageStart(
                                              type,
                                              event.target.value,
                                          )
                                        : store.updateMessageEnd(
                                              type,
                                              event.target.value,
                                          )
                                }
                                placeholder={copy(
                                    `message-config.raid-${key}-message.holder`,
                                )}
                                maxLength={2000}
                                className="min-h-28 w-full resize-y rounded-lg border border-input bg-background p-3 text-sm text-foreground outline-none placeholder:text-muted-foreground focus-visible:ring-2 focus-visible:ring-ring/50"
                            />
                            <p className="text-xs text-muted-foreground">
                                {t(
                                    key === "start"
                                        ? type === "joinSpam"
                                            ? "startVariablesJoin"
                                            : "startVariablesMessage"
                                        : type === "joinSpam"
                                          ? "endVariablesJoin"
                                          : "endVariablesMessage",
                                )}
                            </p>
                        </div>
                    ))}
                </div>
            </section>
        </div>
    );
}
