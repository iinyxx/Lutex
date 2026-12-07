"use client";
import { useTranslations } from "next-intl";
import useAutoModStore from "@/global/store/database/guilds/automod/automod.store";
import ValueList from "./ValueList";
export default function LinksModeration() {
    const t = useTranslations("dashboard.automod-page.pages.links");
    const { automod, addAllowedLink } = useAutoModStore();
    return (
        <ValueList
            label={t("allowed-links")}
            placeholder="https://example.com"
            values={automod.links.allowed}
            onToggle={(value) => addAllowedLink("links", value)}
        />
    );
}
