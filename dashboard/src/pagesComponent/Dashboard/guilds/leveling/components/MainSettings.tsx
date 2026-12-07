"use client";

import { useTranslations } from "next-intl";
import ChannelsDropdown from "@/components/ui/dropdowns/discord/ChannelsDropdown";
import RolesDropdown from "@/components/ui/dropdowns/discord/RolesDropdown";
import { Input } from "@/components/ui/input";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import useLevelingStore from "@/global/store/database/guilds/leveling/LevelingStore";

type Unit = "s" | "m" | "h" | "d" | "mo";
export default function MainSettingsLevelingComponent({
    currentLevelingType: type,
}: {
    currentLevelingType: "text" | "voice";
}) {
    const t = useTranslations("dashboard.leveling-page.text.main-settings");
    const page = useTranslations("dashboard.leveling-page");
    const {
        leveling,
        toggleEnabled,
        toggleAutoResetEnabled,
        updateAutoResetNumber,
        updateAutoResetUnit,
        updateChannelsType,
        updateRolesType,
        updateRoles,
        updateChannels,
    } = useLevelingStore();
    const config = leveling[type];
    const [duration, unit] = (config.settings.autoReset.time || "3_d").split(
        "_",
    );
    const units: { value: Unit; label: string }[] = [
        { value: "s", label: t("options.time-selector.seconds") },
        { value: "m", label: t("options.time-selector.minutes") },
        { value: "h", label: t("options.time-selector.hours") },
        { value: "d", label: t("options.time-selector.days") },
        { value: "mo", label: t("options.time-selector.months") },
    ];
    return (
        <section className="space-y-5 rounded-xl bg-card p-4 sm:p-5">
            <div className="flex items-start justify-between gap-4">
                <div>
                    <h2
                        id={`leveling-enabled-${type}`}
                        className="text-sm font-semibold text-foreground"
                    >
                        {t("title")}
                    </h2>
                    <p className="mt-1 text-sm text-muted-foreground">
                        {t("description")}
                    </p>
                </div>
                <Switch
                    checked={config.enabled}
                    aria-labelledby={`leveling-enabled-${type}`}
                    onCheckedChange={() => toggleEnabled(type)}
                />
            </div>
            <div className="grid gap-5 lg:grid-cols-2">
                <div className="space-y-2">
                    <p className="text-sm font-medium">{t("channels.title")}</p>
                    <Select
                        value={config.settings.channelsType}
                        onValueChange={(value) =>
                            updateChannelsType(type, value)
                        }
                    >
                        <SelectTrigger
                            aria-label={page("channelAccess")}
                            className="w-full rounded-lg"
                        >
                            <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="enabled">
                                {t("channels.allow")}
                            </SelectItem>
                            <SelectItem value="disabled">
                                {t("channels.disallow")}
                            </SelectItem>
                        </SelectContent>
                    </Select>
                    <ChannelsDropdown
                        channelTypes={
                            type === "text"
                                ? ["text", "forum", "announcement"]
                                : ["voice"]
                        }
                        selectedChannels={config.settings.channels}
                        title={t("channels.title")}
                        channelsChanged={(channel) =>
                            updateChannels(type, channel.id)
                        }
                        showSelected
                    />
                    <p className="text-xs text-muted-foreground">
                        {page("emptyAccess")}
                    </p>
                </div>
                <div className="space-y-2">
                    <p className="text-sm font-medium">{t("roles.title")}</p>
                    <Select
                        value={config.settings.rolesType}
                        onValueChange={(value) => updateRolesType(type, value)}
                    >
                        <SelectTrigger
                            aria-label={page("roleAccess")}
                            className="w-full rounded-lg"
                        >
                            <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="enabled">
                                {t("roles.allow")}
                            </SelectItem>
                            <SelectItem value="disabled">
                                {t("roles.disallow")}
                            </SelectItem>
                        </SelectContent>
                    </Select>
                    <RolesDropdown
                        selectedRoles={config.settings.roles}
                        title={t("roles.title")}
                        rolesChanged={(role) => updateRoles(type, role.id)}
                        showSelected
                    />
                    <p className="text-xs text-muted-foreground">
                        {page("emptyAccess")}
                    </p>
                </div>
            </div>
            <div className="flex items-start justify-between gap-4">
                <div>
                    <p
                        id={`leveling-reset-${type}`}
                        className="text-sm font-medium text-foreground"
                    >
                        {t("autodelete.title")}
                    </p>
                    <p className="mt-1 text-sm text-muted-foreground">
                        {t("autodelete.description")}
                    </p>
                </div>
                <Switch
                    checked={config.settings.autoReset.enabled}
                    aria-labelledby={`leveling-reset-${type}`}
                    onCheckedChange={() => toggleAutoResetEnabled(type)}
                />
            </div>
            {config.settings.autoReset.enabled && (
                <div className="max-w-md space-y-2">
                    <label
                        htmlFor={`reset-duration-${type}`}
                        className="text-sm font-medium"
                    >
                        {t("autodelete.after")}
                    </label>
                    <div className="flex gap-2">
                        <Input
                            id={`reset-duration-${type}`}
                            type="number"
                            min={1}
                            value={duration}
                            className="h-10 w-28"
                            onChange={(event) =>
                                updateAutoResetNumber(
                                    type,
                                    event.target.value.replace(/\D/g, "") ||
                                        "1",
                                )
                            }
                        />
                        <Select
                            value={unit || "d"}
                            onValueChange={(value) =>
                                updateAutoResetUnit(type, value as Unit)
                            }
                        >
                            <SelectTrigger
                                aria-label={page("timeUnit")}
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
    );
}
