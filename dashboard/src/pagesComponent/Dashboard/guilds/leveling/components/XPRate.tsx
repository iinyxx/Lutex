"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { Plus, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog";
import RolesDropdown from "@/components/ui/dropdowns/discord/RolesDropdown";
import { Slider } from "@/components/ui/slider";
import useLevelingStore from "@/global/store/database/guilds/leveling/LevelingStore";
import useGuildStore from "@/global/store/guild/guildStore";

export default function LevelingXPRateComponent({
    currentLevelingType: type,
}: {
    currentLevelingType: "text" | "voice";
}) {
    const t = useTranslations("dashboard.leveling-page.text.xp-rate");
    const page = useTranslations("dashboard.leveling-page");
    const {
        leveling,
        updateGlobalRate,
        updateRoleRate,
        addRoleRate,
        removeRoleRate,
    } = useLevelingStore();
    const guild = useGuildStore((state) => state.guild);
    const [open, setOpen] = useState(false);
    const [role, setRole] = useState("");
    const [rate, setRate] = useState(200);
    const config = leveling[type].rate;
    const close = (value: boolean) => {
        setOpen(value);
        if (!value) {
            setRole("");
            setRate(200);
        }
    };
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
            <div className="space-y-4">
                <div className="flex justify-between gap-4">
                    <div>
                        <p
                            id={`global-rate-${type}`}
                            className="text-sm font-medium"
                        >
                            {t("rate-title")}
                        </p>
                        <p className="mt-1 text-sm text-muted-foreground">
                            {t("rate-description")}
                        </p>
                    </div>
                    <span className="text-sm font-medium tabular-nums">
                        {config.global}%
                    </span>
                </div>
                <Slider
                    aria-labelledby={`global-rate-${type}`}
                    min={1}
                    max={500}
                    step={1}
                    value={[config.global]}
                    onValueChange={(value) => updateGlobalRate(type, value[0])}
                />
            </div>
            <div className="space-y-3 border-t border-border/50 pt-5">
                <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                        <h3 className="text-sm font-medium">
                            {t("custom-roles.title")}
                        </h3>
                        <p className="mt-1 text-sm text-muted-foreground">
                            {t("custom-roles.description")}
                        </p>
                    </div>
                    <Button
                        size="sm"
                        variant="outline"
                        onClick={() => setOpen(true)}
                    >
                        <Plus />
                        {t("custom-roles.addrole")}
                    </Button>
                </div>
                {config.roles.length === 0 ? (
                    <p className="rounded-lg bg-secondary/50 px-4 py-3 text-sm text-muted-foreground">
                        {page("noRoleRates")}
                    </p>
                ) : (
                    <div className="divide-y divide-border/50">
                        {config.roles.map((item) => (
                            <div
                                key={item.role}
                                className="space-y-3 py-4 first:pt-2 last:pb-0"
                            >
                                <div className="flex items-center justify-between gap-3">
                                    <p
                                        id={`role-rate-${item.role}`}
                                        className="min-w-0 truncate text-sm font-medium"
                                    >
                                        @
                                        {guild?.roles?.find(
                                            (r) => r.id === item.role,
                                        )?.name ?? item.role}
                                    </p>
                                    <div className="flex items-center gap-2">
                                        <span className="text-sm tabular-nums text-muted-foreground">
                                            {item.rate}%
                                        </span>
                                        <Button
                                            type="button"
                                            size="icon-sm"
                                            variant="ghost"
                                            aria-label={`${page("removeRoleRate")} — ${guild?.roles?.find((r) => r.id === item.role)?.name ?? item.role}`}
                                            onClick={() =>
                                                removeRoleRate(type, item.role)
                                            }
                                        >
                                            <Trash2 />
                                        </Button>
                                    </div>
                                </div>
                                <Slider
                                    aria-labelledby={`role-rate-${item.role}`}
                                    min={1}
                                    max={500}
                                    step={1}
                                    value={[item.rate]}
                                    onValueChange={(value) =>
                                        updateRoleRate(
                                            type,
                                            item.role,
                                            value[0],
                                        )
                                    }
                                />
                            </div>
                        ))}
                    </div>
                )}
            </div>
            <Dialog open={open} onOpenChange={close}>
                <DialogContent className="rounded-2xl sm:max-w-md">
                    <DialogHeader>
                        <DialogTitle>{t("custom-roles.addrole")}</DialogTitle>
                        <DialogDescription>
                            {t("custom-roles.description")}
                        </DialogDescription>
                    </DialogHeader>
                    <div className="space-y-5">
                        <RolesDropdown
                            selectedRoles={role ? [role] : []}
                            rolesChanged={(selected) =>
                                setRole((current) =>
                                    current === selected.id ? "" : selected.id,
                                )
                            }
                            showSelected
                        />
                        <div className="space-y-4">
                            <div className="flex justify-between text-sm">
                                <span id="new-role-rate">
                                    {t("custom-roles.selected-rate")}
                                </span>
                                <span className="tabular-nums">{rate}%</span>
                            </div>
                            <Slider
                                aria-labelledby="new-role-rate"
                                min={1}
                                max={500}
                                step={1}
                                value={[rate]}
                                onValueChange={(value) => setRate(value[0])}
                            />
                        </div>
                        <div className="flex justify-end">
                            <Button
                                disabled={!role}
                                onClick={() => {
                                    addRoleRate(type, role, rate);
                                    close(false);
                                }}
                            >
                                {t("custom-roles.add")}
                            </Button>
                        </div>
                    </div>
                </DialogContent>
            </Dialog>
        </section>
    );
}
