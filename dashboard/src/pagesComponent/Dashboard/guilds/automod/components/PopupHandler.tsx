"use client";

import { useTranslations } from "next-intl";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import RolesDropdown from "@/components/ui/dropdowns/discord/RolesDropdown";
import ChannelsDropdown from "@/components/ui/dropdowns/discord/ChannelsDropdown";
import useAutoModStore, {
    type AutoModInterface,
} from "@/global/store/database/guilds/automod/automod.store";
import NSFWModeration from "./pages/NSFW";
import SPAMModeration from "./pages/spam";
import BadWordsModeration from "./pages/BadWords";
import DuplicatedTextModeration from "./pages/DuplicatedText";
import RepeatedMessageModeration from "./pages/RepeatedMessage";
import DiscordInvitesModeration from "./pages/DiscordInvites";
import LinksModeration from "./pages/Links";
import CapsModeration from "./pages/Caps";
import EmojiesModeration from "./pages/Emojies";
import MassMentionModeration from "./pages/Mention";
import LongMessageModeration from "./pages/LongMessage";

const ruleSettings: Record<keyof AutoModInterface, React.ComponentType> = {
    nsfw: NSFWModeration,
    spam: SPAMModeration,
    badwords: BadWordsModeration,
    duplicated_text: DuplicatedTextModeration,
    repeated_message: RepeatedMessageModeration,
    discord_invites: DiscordInvitesModeration,
    links: LinksModeration,
    spammed_caps: CapsModeration,
    spammed_emoji: EmojiesModeration,
    mass_mention: MassMentionModeration,
    long_messages: LongMessageModeration,
};

export default function ModPopupHandler({
    mod,
    open,
    onOpenChange,
}: {
    mod: keyof AutoModInterface;
    open: boolean;
    onOpenChange: (open: boolean) => void;
}) {
    const rule = useTranslations(`dashboard.automod-page.mods.${mod}`);
    const t = useTranslations("dashboard.automod-page.global");
    const page = useTranslations("dashboard.automod-page");
    const {
        automod,
        updateMessageActionDelete,
        updateUserActionWarn,
        updateUserActionPunishment,
        updateTargetsChannelsState,
        updateTargetsRolesState,
        updateTargetsChannel,
        updateTargetsRoles,
        updateUserActionTimeUnit,
        updateUserActionTimeNumber,
    } = useAutoModStore();
    const settings = automod[mod];
    const Settings = ruleSettings[mod];
    const [duration, unit] = (settings.userAction.time || "3_d").split("_");
    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="flex max-h-[85dvh] flex-col gap-0 overflow-hidden rounded-2xl p-0 sm:max-w-xl">
                <DialogHeader className="shrink-0 px-5 pb-5 pt-5 pe-14 sm:px-6 sm:pt-6 sm:pe-16">
                    <DialogTitle className="text-lg font-semibold">
                        {rule("title")}
                    </DialogTitle>
                    <DialogDescription>{rule("description")}</DialogDescription>
                </DialogHeader>
                <div className="min-h-0 flex-1 space-y-6 overflow-y-auto overscroll-contain px-5 pb-6 sm:px-6">
                    <section className="space-y-3">
                        <h2 className="text-sm font-semibold text-foreground">
                            {t("mod-settings")}
                        </h2>
                        <Settings />
                    </section>
                    {mod !== "spam" && (
                        <>
                            <section className="space-y-3">
                                <h2 className="text-sm font-semibold text-foreground">
                                    {t("message-action")}
                                </h2>
                                <div className="flex items-start justify-between gap-4">
                                    <div>
                                        <p
                                            id="automod-delete"
                                            className="text-sm font-medium text-foreground"
                                        >
                                            {t("delete-message.title")}
                                        </p>
                                        <p className="mt-1 text-sm text-muted-foreground">
                                            {t("delete-message.description")}
                                        </p>
                                    </div>
                                    <Switch
                                        checked={settings.messageAction.delete}
                                        aria-labelledby="automod-delete"
                                        onCheckedChange={() =>
                                            updateMessageActionDelete(mod)
                                        }
                                    />
                                </div>
                            </section>
                            <section className="space-y-4">
                                <h2 className="text-sm font-semibold text-foreground">
                                    {t("user-action")}
                                </h2>
                                <div className="flex items-start justify-between gap-4">
                                    <div>
                                        <p
                                            id="automod-warn"
                                            className="text-sm font-medium text-foreground"
                                        >
                                            {t("warn-user.title")}
                                        </p>
                                        <p className="mt-1 text-sm text-muted-foreground">
                                            {t("warn-user.description")}
                                        </p>
                                    </div>
                                    <Switch
                                        checked={settings.userAction.warn}
                                        aria-labelledby="automod-warn"
                                        onCheckedChange={() =>
                                            updateUserActionWarn(mod)
                                        }
                                    />
                                </div>
                                <div className="space-y-2">
                                    <label
                                        htmlFor="automod-punishment"
                                        className="text-sm font-medium text-foreground"
                                    >
                                        {t("user-punishment.title")}
                                    </label>
                                    <Select
                                        value={settings.userAction.punishment}
                                        onValueChange={(value) =>
                                            updateUserActionPunishment(
                                                mod,
                                                value as
                                                    | "ban"
                                                    | "kick"
                                                    | "timeout"
                                                    | "mute",
                                            )
                                        }
                                    >
                                        <SelectTrigger
                                            id="automod-punishment"
                                            className="w-full rounded-lg"
                                        >
                                            <SelectValue />
                                        </SelectTrigger>
                                        <SelectContent>
                                            {(
                                                [
                                                    "ban",
                                                    "kick",
                                                    "timeout",
                                                    "mute",
                                                ] as const
                                            ).map((value) => (
                                                <SelectItem
                                                    key={value}
                                                    value={value}
                                                >
                                                    {t(
                                                        `punishments.${value}.title`,
                                                    )}
                                                </SelectItem>
                                            ))}
                                        </SelectContent>
                                    </Select>
                                </div>
                                {settings.userAction.punishment !== "kick" && (
                                    <div className="space-y-2">
                                        <label
                                            htmlFor="automod-duration"
                                            className="text-sm font-medium text-foreground"
                                        >
                                            {page("duration")}
                                        </label>
                                        <div className="flex gap-2">
                                            <Input
                                                id="automod-duration"
                                                type="number"
                                                value={duration}
                                                onChange={(event) =>
                                                    updateUserActionTimeNumber(
                                                        mod,
                                                        event.target.value ||
                                                            "10",
                                                    )
                                                }
                                                className="h-10 w-28 rounded-lg"
                                            />
                                            <Select
                                                value={unit || "d"}
                                                onValueChange={(value) =>
                                                    updateUserActionTimeUnit(
                                                        mod,
                                                        value as
                                                            | "s"
                                                            | "m"
                                                            | "h"
                                                            | "d"
                                                            | "mo",
                                                    )
                                                }
                                            >
                                                <SelectTrigger
                                                    aria-label={page(
                                                        "durationUnit",
                                                    )}
                                                    className="w-full rounded-lg"
                                                >
                                                    <SelectValue />
                                                </SelectTrigger>
                                                <SelectContent>
                                                    {(
                                                        [
                                                            ["s", "seconds"],
                                                            ["m", "minutes"],
                                                            ["h", "hours"],
                                                            ["d", "days"],
                                                            ["mo", "months"],
                                                        ] as const
                                                    ).map(([value, label]) => (
                                                        <SelectItem
                                                            key={value}
                                                            value={value}
                                                        >
                                                            {t(
                                                                `time-selector.${label}`,
                                                            )}
                                                        </SelectItem>
                                                    ))}
                                                </SelectContent>
                                            </Select>
                                        </div>
                                    </div>
                                )}
                            </section>
                        </>
                    )}
                    <section className="space-y-4">
                        <h2 className="text-sm font-semibold text-foreground">
                            {t("access-limit")}
                        </h2>
                        <div className="space-y-2">
                            <h3 className="text-sm font-medium text-foreground">
                                {page("channels")}
                            </h3>
                            <Select
                                value={settings.targets.channelsState}
                                onValueChange={(value) => {
                                    if (
                                        value !== settings.targets.channelsState
                                    )
                                        updateTargetsChannelsState(mod);
                                }}
                            >
                                <SelectTrigger
                                    aria-label={page("channels")}
                                    className="w-full rounded-lg"
                                >
                                    <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="enabled">
                                        {t("toggles.channels.enabled")}
                                    </SelectItem>
                                    <SelectItem value="disabled">
                                        {t("toggles.channels.disabled")}
                                    </SelectItem>
                                </SelectContent>
                            </Select>
                            <ChannelsDropdown
                                selectedChannels={settings.targets.channel}
                                channelsChanged={(channel) =>
                                    updateTargetsChannel(mod, channel.id)
                                }
                                channelTypes={["text", "announcement"]}
                            />
                        </div>
                        <div className="space-y-2">
                            <h3 className="text-sm font-medium text-foreground">
                                {page("roles")}
                            </h3>
                            <Select
                                value={settings.targets.rolesState}
                                onValueChange={(value) => {
                                    if (value !== settings.targets.rolesState)
                                        updateTargetsRolesState(mod);
                                }}
                            >
                                <SelectTrigger
                                    aria-label={page("roles")}
                                    className="w-full rounded-lg"
                                >
                                    <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="enabled">
                                        {t("toggles.roles.enabled")}
                                    </SelectItem>
                                    <SelectItem value="disabled">
                                        {t("toggles.roles.disabled")}
                                    </SelectItem>
                                </SelectContent>
                            </Select>
                            <RolesDropdown
                                selectedRoles={settings.targets.roles}
                                rolesChanged={(role) =>
                                    updateTargetsRoles(mod, role.id)
                                }
                            />
                        </div>
                    </section>
                </div>
            </DialogContent>
        </Dialog>
    );
}
