"use client";

import { useTranslations } from "next-intl";
import type { GuildRole } from "@store/guild/guildStore";
import useGuildStore from "@store/guild/guildStore";
import MentionCombobox, { type MentionOption } from "./MentionCombobox";

interface ComponentProps {
    selectedRoles: string[];
    rolesChanged: (role: GuildRole) => void;
    disabled?: boolean;
    background?: string;
    type?: "normal" | "above";
    showLowerRoles?: boolean;
    maxHeight?: number;
    showSelected?: boolean;
    title?: string;
    loading?: boolean;
    everyone?: boolean;
    zIndex?: string;
}

export default function RolesDropdown({
    selectedRoles = [],
    rolesChanged,
    disabled = false,
    background,
    showLowerRoles = true,
    maxHeight,
    showSelected = false,
    title,
    loading = false,
    everyone = false,
}: ComponentProps) {
    const t = useTranslations("global.components.rolesDropdown");
    const guild = useGuildStore((state) => state.guild);
    const roles: GuildRole[] = [...(guild?.roles ?? [])].sort(
        (a, b) => b.position - a.position,
    );
    const options: MentionOption[] = roles.map((role) => ({
        id: role.id,
        name: role.name,
        type: "role",
        color: role.color,
        icon: role.icon,
        emoji: role.unicode_emoji,
        selectable:
            (everyone || role.id !== guild?.id) &&
            (!showLowerRoles ||
                guild?.clientPosition == null ||
                (role.position ?? role.rawPosition ?? -1) <=
                    guild.clientPosition),
    }));
    return (
        <MentionCombobox
            kind="role"
            label={title || t("select_roles")}
            options={options}
            selected={selectedRoles}
            disabled={disabled}
            loading={loading}
            background={background}
            maxHeight={maxHeight}
            showSelected={showSelected}
            onToggle={(id) => {
                const role = roles.find((item) => item.id === id);
                if (role) rolesChanged(role);
            }}
        />
    );
}
