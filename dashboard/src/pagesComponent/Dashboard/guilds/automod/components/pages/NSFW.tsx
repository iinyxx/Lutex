"use client";

import Dropdown from "@/components/ui/dropdowns/Dropdown";
import useAutoModStore from "@/global/store/database/guilds/automod/automod.store";
import { useTranslations } from "next-intl";

export default function NSFWModeration() {
    const t = useTranslations("dashboard.automod-page.pages.nsfw");

    const { automod, updateNsfwLevel } = useAutoModStore();

    const NSFWLEVELS = [
        {
            id: "1",
            title: t("settings.levels.1.title"),
            description: t("settings.levels.1.description"),
        },
        {
            id: "2",
            title: t("settings.levels.2.title"),
            description: t("settings.levels.2.description"),
        },
        {
            id: "3",
            title: t("settings.levels.3.title"),
            description: t("settings.levels.3.description"),
        },
        {
            id: "4",
            title: t("settings.levels.4.title"),
            description: t("settings.levels.4.description"),
        },
        {
            id: "5",
            title: t("settings.levels.5.title"),
            description: t("settings.levels.5.description"),
        },
    ];

    return (
        <div>
            <h2>{t("settings.level")}</h2>
            <Dropdown
                list={NSFWLEVELS}
                selected={[automod.nsfw.level.toString()]}
                listChanged={(option) =>
                    updateNsfwLevel(parseFloat(option[0]) as 1 | 2 | 3 | 4 | 5)
                }
                title={t("settings.level-holder")}
                background="bg-muted"
                zIndex="z-[100]"
                maxHeight={200}
            />
        </div>
    );
}
