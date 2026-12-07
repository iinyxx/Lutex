"use client";
import { useTranslations } from "next-intl";
import useAutoModStore from "@/global/store/database/guilds/automod/automod.store";
import ValueList from "./ValueList";
export default function DiscordInvitesModeration() {
    const t = useTranslations("dashboard.automod-page.pages.discord_invites");
    const { automod, addAllowedLink } = useAutoModStore();
    return (
        <ValueList
            label={t("allowed-links")}
            placeholder="discord.gg/example"
            values={automod.discord_invites.allowed}
            onToggle={(value) => addAllowedLink("discord_invites", value)}
        />
    );
}
