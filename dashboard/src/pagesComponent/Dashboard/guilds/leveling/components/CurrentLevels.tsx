"use client";

import { useTranslations } from "next-intl";
import { ChevronDown, Trash2 } from "lucide-react";
import RolesDropdown from "@/components/ui/dropdowns/discord/RolesDropdown";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import useLevelingStore from "@/global/store/database/guilds/leveling/LevelingStore";
import AddLevelsPopup from "./AddLevelsPopup";

export default function LevelingCurrentLevelsComponent({
    currentLevelingType: type,
}: {
    currentLevelingType: "text" | "voice";
}) {
    const t = useTranslations("dashboard.leveling-page.text.current-levels");
    const page = useTranslations("dashboard.leveling-page");
    const {
        leveling,
        toggleRemoveOnHigherReward,
        toggleDm,
        toggleAnnounce,
        updateRewardRole,
        updateXp,
        removeLevel,
    } = useLevelingStore();
    const levels = leveling[type].levels;
    return (
        <section className="space-y-4 rounded-xl bg-card p-4 sm:p-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                    <h2 className="text-sm font-semibold text-foreground">
                        {t("title")}
                    </h2>
                    <p className="mt-1 text-sm text-muted-foreground">
                        {t("description")}
                    </p>
                </div>
                <AddLevelsPopup currentLevelingType={type} />
            </div>
            {levels.length === 0 ? (
                <p className="rounded-lg bg-secondary/50 px-4 py-4 text-sm text-muted-foreground">
                    {page("noLevels")}
                </p>
            ) : (
                <div className="overflow-hidden rounded-lg border border-border/50">
                    {levels.map((level, index) => (
                        <details
                            key={index}
                            className="group border-b border-border/50 last:border-0"
                        >
                            <summary className="flex cursor-pointer list-none items-center gap-3 px-4 py-3 outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring [&::-webkit-details-marker]:hidden">
                                <ChevronDown className="size-4 shrink-0 text-muted-foreground transition-transform group-open:rotate-180 motion-reduce:transition-none" />
                                <span className="flex-1 text-sm font-medium">
                                    {t("level")} {index + 1}
                                </span>
                                <span className="text-sm tabular-nums text-muted-foreground">
                                    {level.xp.toLocaleString()} XP
                                </span>
                            </summary>
                            <div className="space-y-5 px-4 pb-5 pt-2">
                                <div className="grid gap-4 sm:grid-cols-2">
                                    <div className="space-y-2">
                                        <label
                                            htmlFor={`level-xp-${type}-${index}`}
                                            className="text-sm font-medium"
                                        >
                                            {t("required-xp")}
                                        </label>
                                        <Input
                                            id={`level-xp-${type}-${index}`}
                                            type="number"
                                            min={1}
                                            max={Number.MAX_SAFE_INTEGER}
                                            className="h-10"
                                            value={level.xp}
                                            onChange={(event) =>
                                                updateXp(
                                                    type,
                                                    index,
                                                    Math.max(
                                                        1,
                                                        Number.parseInt(
                                                            event.target.value,
                                                            10,
                                                        ) || 1,
                                                    ),
                                                )
                                            }
                                        />
                                    </div>
                                    <div className="space-y-2">
                                        <p className="text-sm font-medium">
                                            {t("role-reward")}
                                        </p>
                                        <RolesDropdown
                                            selectedRoles={
                                                level.reward
                                                    ? [level.reward]
                                                    : []
                                            }
                                            rolesChanged={(role) =>
                                                updateRewardRole(
                                                    type,
                                                    index,
                                                    role.id,
                                                )
                                            }
                                            showSelected
                                        />
                                    </div>
                                </div>
                                {(
                                    [
                                        {
                                            key: "higher-reward",
                                            checked: level.RemoveOnHigherReward,
                                            action: toggleRemoveOnHigherReward,
                                        },
                                        {
                                            key: "dm-message",
                                            checked: level.dm,
                                            action: toggleDm,
                                        },
                                        {
                                            key: "announce-message",
                                            checked: level.announce,
                                            action: toggleAnnounce,
                                        },
                                    ] as const
                                ).map((setting) => (
                                    <div
                                        key={setting.key}
                                        className="flex items-start justify-between gap-4"
                                    >
                                        <div>
                                            <p
                                                id={`${type}-${index}-${setting.key}`}
                                                className="text-sm font-medium"
                                            >
                                                {t(`${setting.key}.title`)}
                                            </p>
                                            <p className="mt-1 text-sm text-muted-foreground">
                                                {t(
                                                    `${setting.key}.description`,
                                                )}
                                            </p>
                                        </div>
                                        <Switch
                                            checked={setting.checked}
                                            aria-labelledby={`${type}-${index}-${setting.key}`}
                                            onCheckedChange={() =>
                                                setting.action(type, index)
                                            }
                                        />
                                    </div>
                                ))}
                                <div className="flex justify-end">
                                    <Button
                                        variant="ghost"
                                        size="sm"
                                        className="text-destructive hover:text-destructive"
                                        onClick={() => removeLevel(type, index)}
                                        aria-label={`${page("removeLevel")} ${index + 1}`}
                                    >
                                        <Trash2 />
                                        {page("removeLevel")}
                                    </Button>
                                </div>
                            </div>
                        </details>
                    ))}
                </div>
            )}
        </section>
    );
}
