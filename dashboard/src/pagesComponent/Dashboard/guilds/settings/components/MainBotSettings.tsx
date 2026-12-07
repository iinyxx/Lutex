"use client";

import { Input } from "@/components/ui/input";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import useGuildSettingsStore from "@store/database/guilds/settings/settingsStore";
import { useTranslations } from "next-intl";

export default function MainSettings() {
    const t = useTranslations("dashboard.settingsPage.mainSettings");
    const { settings, changePrefix, changeLang } = useGuildSettingsStore();

    return (
        <section>
            <h2 className="text-lg font-semibold text-foreground">
                {t("title")}
            </h2>
            <div className="mt-4 rounded-xl bg-card px-5 sm:px-6">
                <div className="flex flex-col gap-3 py-5 sm:flex-row sm:items-center sm:justify-between sm:gap-8">
                    <div className="min-w-0">
                        <label className="text-base font-semibold text-foreground">
                            {t("prefix_title")}
                        </label>
                        <p className="mt-1 leading-6 text-muted-foreground">
                            {t("prefix_description")}
                        </p>
                    </div>
                    <Input
                        className="h-10 rounded-lg bg-background text-base sm:w-48 sm:shrink-0"
                        placeholder={t("prefix_holder")}
                        maxLength={3}
                        value={settings?.prefix ?? ""}
                        onChange={(event) => changePrefix(event.target.value)}
                    />
                </div>
                <div className="flex flex-col gap-3 py-5 sm:flex-row sm:items-center sm:justify-between sm:gap-8">
                    <div className="min-w-0">
                        <label className="text-base font-semibold text-foreground">
                            {t("language_title")}
                        </label>
                        <p className="mt-1 leading-6 text-muted-foreground">
                            {t("language_description")}
                        </p>
                    </div>
                    <Select
                        value={settings?.language ?? "en"}
                        onValueChange={changeLang}
                    >
                        <SelectTrigger className="rounded-lg bg-background text-base sm:w-48 sm:shrink-0">
                            <SelectValue />
                        </SelectTrigger>
                        <SelectContent className="rounded-xl">
                            <SelectItem value="en" className="rounded-lg">
                                English
                            </SelectItem>
                            <SelectItem value="ar" className="rounded-lg">
                                العربية
                            </SelectItem>
                        </SelectContent>
                    </Select>
                </div>
            </div>
        </section>
    );
}
