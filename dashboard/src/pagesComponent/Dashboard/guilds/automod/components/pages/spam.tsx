"use client";

import { useTranslations } from "next-intl";
import { Switch } from "@/components/ui/switch";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import useAutoModStore from "@/global/store/database/guilds/automod/automod.store";

export default function SPAMModeration() {
    const t = useTranslations("dashboard.automod-page.pages.spam");
    const { automod, toggleAutoCooldown, toggleNewCooldown, updateSpeed } =
        useAutoModStore();
    return (
        <div className="space-y-4">
            <div className="flex items-start justify-between gap-4">
                <div>
                    <p
                        id="spam-auto-cooldown"
                        className="text-sm font-medium text-foreground"
                    >
                        {t("auto-cooldown.title")}
                    </p>
                    <p className="mt-1 text-sm text-muted-foreground">
                        {t("auto-cooldown.description")}
                    </p>
                </div>
                <Switch
                    checked={automod.spam.autocooldown}
                    aria-labelledby="spam-auto-cooldown"
                    onCheckedChange={toggleAutoCooldown}
                />
            </div>
            <div className="flex items-start justify-between gap-4">
                <div>
                    <p
                        id="spam-announce"
                        className="text-sm font-medium text-foreground"
                    >
                        {t("announce-message.title")}
                    </p>
                    <p className="mt-1 text-sm text-muted-foreground">
                        {t("announce-message.description")}
                    </p>
                </div>
                <Switch
                    checked={automod.spam.newcooldown}
                    aria-labelledby="spam-announce"
                    onCheckedChange={toggleNewCooldown}
                />
            </div>
            <div className="space-y-2">
                <label
                    htmlFor="spam-speed"
                    className="text-sm font-medium text-foreground"
                >
                    {t("speedtitle")}
                </label>
                <Select
                    value={automod.spam.speed || "moderate"}
                    onValueChange={(value) =>
                        updateSpeed(
                            value as
                                | "veryslow"
                                | "slow"
                                | "moderate"
                                | "fast"
                                | "veryfast",
                        )
                    }
                >
                    <SelectTrigger
                        id="spam-speed"
                        className="w-full rounded-lg"
                    >
                        <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                        {(
                            [
                                "veryslow",
                                "slow",
                                "moderate",
                                "fast",
                                "veryfast",
                            ] as const
                        ).map((speed) => (
                            <SelectItem key={speed} value={speed}>
                                {t(`speed.${speed}.title`)}
                            </SelectItem>
                        ))}
                    </SelectContent>
                </Select>
                <p className="text-sm text-muted-foreground">
                    {t(`speed.${automod.spam.speed || "moderate"}.description`)}
                </p>
            </div>
        </div>
    );
}
