"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { ChevronRight, ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import useAutoModStore, {
    type AutoModInterface,
} from "@/global/store/database/guilds/automod/automod.store";
import ModPopupHandler from "./PopupHandler";

const mods: (keyof AutoModInterface)[] = [
    "spam",
    "badwords",
    "duplicated_text",
    "repeated_message",
    "discord_invites",
    "links",
    "spammed_caps",
    "spammed_emoji",
    "mass_mention",
    "long_messages",
];

export default function ModsListComponent() {
    const t = useTranslations("dashboard.automod-page");
    const [selectedMod, setSelectedMod] = useState<
        keyof AutoModInterface | null
    >(null);
    const [open, setOpen] = useState(false);
    const { automod, toggleMod } = useAutoModStore();

    return (
        <section className="space-y-5 pb-24">
            <div>
                <h1 className="text-xl font-semibold tracking-tight text-foreground">
                    {t("directoryTitle")}
                </h1>
                <p className="mt-1 text-sm text-muted-foreground">
                    {t("directoryDescription")}
                </p>
            </div>
            <div className="overflow-hidden rounded-xl border border-border/60 bg-card">
                {mods.map((mod) => (
                    <article
                        key={mod}
                        className="flex flex-wrap items-center gap-x-3 gap-y-3 border-b border-border/50 px-4 py-4 last:border-0 sm:flex-nowrap sm:px-5"
                    >
                        <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-secondary text-muted-foreground">
                            <ShieldCheck
                                className="size-4"
                                aria-hidden="true"
                            />
                        </span>
                        <div className="min-w-0 flex-1">
                            <h2
                                id={`automod-${mod}`}
                                className="text-sm font-semibold text-foreground"
                            >
                                {t(`mods.${mod}.title`)}
                            </h2>
                            <p className="mt-1 text-sm leading-5 text-muted-foreground">
                                {t(`mods.${mod}.description`)}
                            </p>
                        </div>
                        <div className="ms-auto flex shrink-0 items-center gap-3">
                            <Switch
                                checked={automod[mod].enabled}
                                aria-labelledby={`automod-${mod}`}
                                onCheckedChange={() => toggleMod(mod)}
                            />
                            <Button
                                type="button"
                                variant="ghost"
                                size="sm"
                                className="gap-1 rounded-lg text-muted-foreground hover:text-foreground"
                                aria-label={`${t("config-button")} — ${t(`mods.${mod}.title`)}`}
                                onClick={() => {
                                    setSelectedMod(mod);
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
            {selectedMod && (
                <ModPopupHandler
                    mod={selectedMod}
                    open={open}
                    onOpenChange={setOpen}
                />
            )}
        </section>
    );
}
