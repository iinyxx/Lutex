"use client";

import { useTranslations } from "next-intl";
import type { GuildChannel } from "@store/guild/guildStore";
import useGuildStore from "@store/guild/guildStore";
import MentionCombobox, { type MentionOption } from "./MentionCombobox";

type ChannelKind = "text" | "voice" | "announcement" | "forum" | "categories";
const channelTypeIds: Record<ChannelKind, number> = {
    text: 0,
    voice: 2,
    announcement: 5,
    forum: 15,
    categories: 4,
};

interface ComponentProps {
    selectedChannels: string[];
    channelTypes: ChannelKind[];
    channelsChanged: (channel: GuildChannel) => void;
    disabled?: boolean;
    background?: string;
    type?: "normal" | "above";
    maxHeight?: number;
    showSelected?: boolean;
    title?: string;
    loading?: boolean;
}

export default function ChannelsDropdown({
    selectedChannels = [],
    channelTypes = ["announcement", "text", "forum"],
    channelsChanged,
    disabled = false,
    background,
    maxHeight,
    showSelected = false,
    title,
    loading = false,
}: ComponentProps) {
    const t = useTranslations("global.components.channelsDropdown");
    const guild = useGuildStore((state) => state.guild);
    const channels = guild?.channels ?? [];
    const options: MentionOption[] = channels.map((channel) => ({
        id: channel.id,
        name: channel.name ?? channel.id,
        type: "channel",
        channelType: channel.type,
        selectable: channelTypes.some(
            (type) => channelTypeIds[type] === channel.type,
        ),
    }));
    return (
        <MentionCombobox
            kind="channel"
            label={title || t("select_channel")}
            options={options}
            selected={selectedChannels}
            disabled={disabled}
            loading={loading}
            background={background}
            maxHeight={maxHeight}
            showSelected={showSelected}
            onToggle={(id) => {
                const channel = channels.find((item) => item.id === id);
                if (channel) channelsChanged(channel);
            }}
        />
    );
}
