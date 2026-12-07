"use client";
import { useTranslations } from "next-intl";
import useAutoModStore from "@/global/store/database/guilds/automod/automod.store";
import ValueList from "./ValueList";
export default function BadWordsModeration() {
    const t = useTranslations("dashboard.automod-page");
    const { automod, updateBadwords } = useAutoModStore();
    return (
        <ValueList
            label={t("wordsLabel")}
            placeholder={t("wordsPlaceholder")}
            values={automod.badwords.words}
            onToggle={updateBadwords}
        />
    );
}
