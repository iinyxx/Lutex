"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { ChevronRight, ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import RolesDropdown from "@/components/ui/dropdowns/discord/RolesDropdown";
import ChannelsDropdown from "@/components/ui/dropdowns/discord/ChannelsDropdown";
import useGuildProtectionStore from "@/global/store/database/guilds/protection/ProtectionStore";
import protectionOptions from "@json/dashboard/protection.json";

type Punishment = "kick" | "ban" | "roles" | "admin_roles";
type Unit = "s" | "m" | "h" | "d" | "mo";

export default function ProtectionList() {
    const t = useTranslations("dashboard.protection-page");
    const [selected, setSelected] = useState<string | null>(null);
    const [open, setOpen] = useState(false);
    const {
        protections,
        toggleType,
        toggleLimit,
        changeLimit,
        toggleRecover,
        changeLogChannel,
        updateWhitelist,
        updatePunishment,
        updateTimeNumber,
        updateUnitType,
    } = useGuildProtectionStore();
    const protection = protections.find((item) => item.type === selected);
    const units: { value: Unit; label: string }[] = [
        { value: "s", label: t("options.time-selector.seconds") },
        { value: "m", label: t("options.time-selector.minutes") },
        { value: "h", label: t("options.time-selector.hours") },
        { value: "d", label: t("options.time-selector.days") },
        { value: "mo", label: t("options.time-selector.months") },
    ];
    const [duration, unit] = (protection?.limitTime || "10_s").split("_");

    return (
        <section className="space-y-5 pb-24">
            {protections.length === 0 ? (
                <p className="rounded-xl bg-card p-6 text-sm text-muted-foreground">
                    {t("no-protection")}
                </p>
            ) : (
                <div className="overflow-hidden rounded-xl border border-border/60 bg-card">
                    {protections.map((item) => (
                        <article
                            key={item.type}
                            className="flex items-center gap-3 border-b border-border/50 px-4 py-4 last:border-0 sm:px-5"
                        >
                            <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-secondary text-muted-foreground">
                                <ShieldCheck
                                    className="size-4"
                                    aria-hidden="true"
                                />
                            </span>
                            <div className="min-w-0 flex-1">
                                <h2
                                    id={`protection-${item.type}`}
                                    className="text-sm font-semibold text-foreground"
                                >
                                    {t(`list.${item.type}.title`)}
                                </h2>
                                <p className="mt-1 text-sm leading-5 text-muted-foreground">
                                    {t(`list.${item.type}.description`)}
                                </p>
                            </div>
                            <div className="flex shrink-0 items-center gap-2 sm:gap-3">
                                <Switch
                                    checked={item.enabled}
                                    aria-labelledby={`protection-${item.type}`}
                                    onCheckedChange={() =>
                                        toggleType(item.type)
                                    }
                                />
                                <Button
                                    type="button"
                                    variant="ghost"
                                    size="sm"
                                    className="gap-1 rounded-lg text-muted-foreground hover:text-foreground"
                                    aria-label={`${t("settings")} — ${t(`list.${item.type}.title`)}`}
                                    onClick={() => {
                                        setSelected(item.type);
                                        setOpen(true);
                                    }}
                                >
                                    <span className="hidden sm:inline">
                                        {t("settings")}
                                    </span>
                                    <ChevronRight className="rtl:rotate-180" />
                                </Button>
                            </div>
                        </article>
                    ))}
                </div>
            )}
            <Dialog open={open} onOpenChange={setOpen}>
                {protection && (
                    <DialogContent className="flex max-h-[85dvh] flex-col gap-0 overflow-hidden rounded-2xl p-0 sm:max-w-xl">
                        <DialogHeader className="shrink-0 px-5 pb-5 pt-5 pe-14 sm:px-6 sm:pt-6 sm:pe-16">
                            <DialogTitle className="text-lg font-semibold">
                                {t(`list.${protection.type}.title`)}
                            </DialogTitle>
                            <DialogDescription>
                                {t(`list.${protection.type}.description`)}
                            </DialogDescription>
                        </DialogHeader>
                        <div className="min-h-0 flex-1 space-y-6 overflow-y-auto overscroll-contain px-5 pb-6 sm:px-6">
                            <section className="space-y-4">
                                <div>
                                    <h3 className="text-sm font-semibold text-foreground">
                                        {t("thresholdTitle")}
                                    </h3>
                                    <p className="mt-1 text-sm text-muted-foreground">
                                        {t("thresholdDescription")}
                                    </p>
                                </div>
                                <div className="space-y-2">
                                    <label
                                        htmlFor="protection-limit"
                                        className="text-sm font-medium"
                                    >
                                        {t("options.Limiting")}
                                    </label>
                                    <Input
                                        id="protection-limit"
                                        type="number"
                                        min={1}
                                        max={1000}
                                        value={protection.limit}
                                        onChange={(event) =>
                                            changeLimit(
                                                protection.type,
                                                Math.max(
                                                    1,
                                                    Math.min(
                                                        1000,
                                                        Number.parseInt(
                                                            event.target.value,
                                                            10,
                                                        ) || 1,
                                                    ),
                                                ),
                                            )
                                        }
                                        className="h-10"
                                    />
                                </div>
                                <div className="flex items-start justify-between gap-4">
                                    <div>
                                        <p
                                            id="protection-time-window"
                                            className="text-sm font-medium text-foreground"
                                        >
                                            {t("windowTitle")}
                                        </p>
                                        <p className="mt-1 text-sm text-muted-foreground">
                                            {t("windowDescription")}
                                        </p>
                                    </div>
                                    <Switch
                                        checked={protection.limiting}
                                        aria-labelledby="protection-time-window"
                                        onCheckedChange={() =>
                                            toggleLimit(protection.type)
                                        }
                                    />
                                </div>
                                {(protection.limiting ||
                                    protection.punishment[0] === "ban") && (
                                    <div className="space-y-2">
                                        <label
                                            htmlFor="protection-duration"
                                            className="text-sm font-medium"
                                        >
                                            {protection.punishment[0] === "ban"
                                                ? t("banDuration")
                                                : t("windowDuration")}
                                        </label>
                                        {protection.punishment[0] === "ban" && (
                                            <p className="text-sm text-muted-foreground">
                                                {t("banDurationDescription")}
                                            </p>
                                        )}
                                        <div className="flex gap-2">
                                            <Input
                                                id="protection-duration"
                                                type="number"
                                                min={1}
                                                value={duration}
                                                onChange={(event) =>
                                                    updateTimeNumber(
                                                        protection.type,
                                                        event.target.value.replace(
                                                            /\D/g,
                                                            "",
                                                        ) || "1",
                                                    )
                                                }
                                                className="h-10 w-28"
                                            />
                                            <Select
                                                value={unit || "s"}
                                                onValueChange={(value) =>
                                                    updateUnitType(
                                                        protection.type,
                                                        value as Unit,
                                                    )
                                                }
                                            >
                                                <SelectTrigger
                                                    aria-label={t("windowUnit")}
                                                    className="min-w-0 flex-1 rounded-lg"
                                                >
                                                    <SelectValue />
                                                </SelectTrigger>
                                                <SelectContent>
                                                    {units.map((option) => (
                                                        <SelectItem
                                                            key={option.value}
                                                            value={option.value}
                                                        >
                                                            {option.label}
                                                        </SelectItem>
                                                    ))}
                                                </SelectContent>
                                            </Select>
                                        </div>
                                    </div>
                                )}
                            </section>
                            <section className="space-y-3">
                                <div>
                                    <h3 className="text-sm font-semibold text-foreground">
                                        {t("configs.punishment")}
                                    </h3>
                                    <p className="mt-1 text-sm text-muted-foreground">
                                        {t("punishmentDescription")}
                                    </p>
                                </div>
                                <Select
                                    value={protection.punishment[0] || ""}
                                    onValueChange={(value) =>
                                        updatePunishment(
                                            protection.type,
                                            value as Punishment,
                                        )
                                    }
                                >
                                    <SelectTrigger
                                        aria-label={t("configs.punishment")}
                                        className="w-full rounded-lg"
                                    >
                                        <SelectValue
                                            placeholder={t(
                                                "configs.punishment-holder",
                                            )}
                                        />
                                    </SelectTrigger>
                                    <SelectContent>
                                        {(
                                            protectionOptions.find(
                                                (item) =>
                                                    item.type ===
                                                    protection.type,
                                            )?.availablePunishments ?? []
                                        ).map((action) => (
                                            <SelectItem
                                                key={action}
                                                value={action}
                                            >
                                                {t(
                                                    `punishments.${action}.title`,
                                                )}
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                            </section>
                            <section className="space-y-4">
                                <h3 className="text-sm font-semibold text-foreground">
                                    {t("additionalSettings")}
                                </h3>
                                {protection.recover !== undefined && (
                                    <div className="flex items-start justify-between gap-4">
                                        <div>
                                            <p
                                                id="protection-recover"
                                                className="text-sm font-medium text-foreground"
                                            >
                                                {t(
                                                    "options.configs.recover.title",
                                                )}
                                            </p>
                                            <p className="mt-1 text-sm text-muted-foreground">
                                                {t(
                                                    "options.configs.recover.description",
                                                )}
                                            </p>
                                        </div>
                                        <Switch
                                            checked={protection.recover}
                                            aria-labelledby="protection-recover"
                                            onCheckedChange={() =>
                                                toggleRecover(protection.type)
                                            }
                                        />
                                    </div>
                                )}
                                <div className="space-y-2">
                                    <p className="text-sm font-medium">
                                        {t("configs.whitelist")}
                                    </p>
                                    <p className="text-sm text-muted-foreground">
                                        {t("whitelistDescription")}
                                    </p>
                                    <RolesDropdown
                                        selectedRoles={
                                            protection.whitelist ?? []
                                        }
                                        rolesChanged={(role) =>
                                            updateWhitelist(
                                                protection.type,
                                                role.id,
                                            )
                                        }
                                        showSelected
                                    />
                                </div>
                                <div className="space-y-2">
                                    <p className="text-sm font-medium">
                                        {t("options.configs.log")}
                                    </p>
                                    <ChannelsDropdown
                                        selectedChannels={
                                            protection.channel
                                                ? [protection.channel]
                                                : []
                                        }
                                        channelsChanged={(channel) =>
                                            changeLogChannel(
                                                protection.type,
                                                channel.id,
                                            )
                                        }
                                        channelTypes={["announcement", "text"]}
                                        showSelected
                                    />
                                </div>
                            </section>
                        </div>
                    </DialogContent>
                )}
            </Dialog>
        </section>
    );
}
