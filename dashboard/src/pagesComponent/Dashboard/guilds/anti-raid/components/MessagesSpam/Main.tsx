"use client";

import BannerCheckbox from "@/components/ui/checkboxes/default/BannerCheckbox";
import ChannelsDropdown from "@/components/ui/dropdowns/discord/ChannelsDropdown";
import Dropdown from "@/components/ui/dropdowns/Dropdown";
import {
    HoverCard,
    HoverCardContent,
    HoverCardTrigger,
} from "@/components/ui/hover-card";
import Icons from "@/components/ui/Icons";
import useAntiRaidStore from "@/global/store/database/guilds/anti-raid/AntiRaidStore";
import { useTranslations } from "next-intl";
import { useState } from "react";

export default function AntiRaidMainMessageSpamComponent() {
    const t = useTranslations("dashboard.anti-raid.message-spam");
    const t2 = useTranslations(
        "dashboard.anti-raid.message-spam.message-config",
    );
    const t3 = useTranslations("dashboard.anti-raid.vars");

    const [cmessage, setCMessage] = useState<string | null>(null);

    const {
        antiRaid,
        toggleSpamAccountAgeEnabled,
        toggleSpamEnabled,
        updateNoUsers,
        updateTime,
        updateAction,
        updateAccountAgeUnit,
        updateAccountAgeNumber,
        updateActionDurationUnit,
        updateActionDurationNumber,
        updateMessageChannel,
        updateMessageStart,
        updateMessageEnd,
        toggleLockChannel,
        updateLockChannelUnit,
        updateLockChannelNumber,
    } = useAntiRaidStore();

    const TimeOptions = [
        {
            id: "s",
            title: t3("time-selector.seconds"),
        },
        {
            id: "m",
            title: t3("time-selector.minutes"),
        },
        {
            id: "h",
            title: t3("time-selector.hours"),
        },
        {
            id: "d",
            title: t3("time-selector.days"),
        },
        {
            id: "mo",
            title: t3("time-selector.months"),
        },
    ];

    const actionOptions = [
        {
            id: "ban",
            title: t3("actions.ban.title"),
            description: t3("actions.ban.description"),
        },
        {
            id: "kick",
            title: t3("actions.kick.title"),
            description: t3("actions.kick.description"),
        },
        {
            id: "timeout",
            title: t3("actions.timeout.title"),
            description: t3("actions.timeout.description"),
        },
        {
            id: "mute",
            title: t3("actions.mute.title"),
            description: t3("actions.mute.description"),
        },
    ];

    const variables = [
        {
            label: "[channel]",
            description: t2("variables.channel"),
        },
        {
            label: "[members]",
            description: t2("variables.members"),
        },
        {
            label: "[count]",
            description: t2("variables.count"),
        },
        {
            label: "[raidStarted]",
            description: t2("variables.raidStartDate"),
        },
        {
            label: "[noActions]",
            description: t2("variables.numberOfActions"),
        },
    ];

    return (
        <div className="flex flex-col gap-5">
            <div className="p-3 bg-card rounded-default border-[1px] border-border-transparent flex flex-col gap-3">
                <div className="flex items-center justify-between">
                    <div>
                        <h1 className="text-header-color text-lg">
                            {t("title")}
                        </h1>
                        <p>{t("description")}</p>
                    </div>
                    <Icons
                        IconName={
                            antiRaid.messageSpam.enabled
                                ? "checkmark"
                                : "x-sign"
                        }
                        height={25}
                        width={25}
                        className={`${antiRaid.messageSpam.enabled ? "text-success bg-success-glass" : "text-danger bg-danger-glass"} rounded-lg p-2 cursor-pointer`}
                        onClick={() => toggleSpamEnabled("messageSpam")}
                    />
                </div>

                <div className="flex flex-col gap-3">
                    <BannerCheckbox
                        title={t("account-age.title")}
                        description={t("account-age.description")}
                        icon="user-add"
                        enabled={
                            antiRaid.messageSpam?.settings.accountAge.enabled ??
                            false
                        }
                        handleClick={() =>
                            toggleSpamAccountAgeEnabled("messageSpam")
                        }
                        background="bg-secondary"
                    >
                        {antiRaid.messageSpam?.settings.accountAge.enabled && (
                            <div className="mt-2 flex gap-1">
                                <input
                                    className="bg-card-raised p-2 rounded-lg outline-none w-full border-[1px] border-border-transparent"
                                    type="number"
                                    placeholder="10"
                                    onClick={(e) => e.stopPropagation()}
                                    value={
                                        antiRaid.messageSpam.settings.accountAge.date.split(
                                            "_",
                                        )[0] ?? 10
                                    }
                                    onChange={(e) =>
                                        updateAccountAgeNumber(
                                            "messageSpam",
                                            e.target.value
                                                ? e.target.value
                                                : "10",
                                        )
                                    }
                                />
                                <Dropdown
                                    list={TimeOptions}
                                    listChanged={(option) =>
                                        updateAccountAgeUnit(
                                            "messageSpam",
                                            option[0] as
                                                | "s"
                                                | "m"
                                                | "h"
                                                | "d"
                                                | "mo",
                                        )
                                    }
                                    background="p-[3px] bg-secondary"
                                    selected={
                                        antiRaid.messageSpam.settings.accountAge.date.split(
                                            "_",
                                        )[1]
                                            ? [
                                                  antiRaid.messageSpam.settings.accountAge.date.split(
                                                      "_",
                                                  )[1],
                                              ]
                                            : ["s"]
                                    }
                                    zIndex="z-100"
                                    onClick={(e) => e.stopPropagation()}
                                />
                            </div>
                        )}
                    </BannerCheckbox>
                </div>

                <div>
                    <BannerCheckbox
                        title={t("channel-lock.title")}
                        description={t("channel-lock.description")}
                        enabled={
                            antiRaid.messageSpam.settings.lockChannel.enabled
                        }
                        handleClick={() => toggleLockChannel()}
                        background="bg-secondary"
                        icon="timer"
                    >
                        {antiRaid.messageSpam.settings.lockChannel.enabled && (
                            <div className="mt-2">
                                <div className="flex gap-1">
                                    <input
                                        className="bg-card-raised p-2 rounded-lg outline-none w-full border-[1px] border-border-transparent"
                                        type="number"
                                        placeholder="10"
                                        onClick={(e) => e.stopPropagation()}
                                        value={
                                            antiRaid.messageSpam.settings.lockChannel.duration.split(
                                                "_",
                                            )[0] ?? 10
                                        }
                                        onChange={(e) =>
                                            updateLockChannelNumber(
                                                e.target.value
                                                    ? e.target.value
                                                    : "10",
                                            )
                                        }
                                    />
                                    <Dropdown
                                        list={TimeOptions}
                                        listChanged={(option) =>
                                            updateLockChannelUnit(
                                                option[0] as
                                                    | "s"
                                                    | "m"
                                                    | "h"
                                                    | "d"
                                                    | "mo",
                                            )
                                        }
                                        background="p-[3px] bg-secondary"
                                        onClick={(e) => e.stopPropagation()}
                                        selected={
                                            antiRaid.messageSpam.settings
                                                .lockChannel.duration.length > 0
                                                ? [
                                                      antiRaid.messageSpam.settings.lockChannel.duration.split(
                                                          "_",
                                                      )[1],
                                                  ]
                                                : ["s"]
                                        }
                                        zIndex="z-100"
                                    />
                                </div>
                            </div>
                        )}
                    </BannerCheckbox>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
                    <div>
                        <p className="text-header-color">{t("no-messages")}</p>
                        <div className="flex items-center justify-between gap-2">
                            <div
                                className="text-3xl text-bot-color bg-bot-color-glass rounded-lg px-4 cursor-pointer"
                                onClick={() =>
                                    updateNoUsers(
                                        "messageSpam",
                                        antiRaid.messageSpam.settings
                                            .noMessage + 1,
                                    )
                                }
                            >
                                +
                            </div>
                            <input
                                type="number"
                                min={1}
                                max={1000}
                                value={antiRaid.messageSpam.settings.noMessage}
                                onChange={(e) =>
                                    updateNoUsers(
                                        "messageSpam",
                                        Number(e.target.value),
                                    )
                                }
                                className="w-full bg-card-raised p-2 rounded-lg text-center outline-none border-[1px] border-border-transparent"
                            />
                            <div
                                className="text-3xl text-bot-color bg-bot-color-glass rounded-lg px-4 cursor-pointer"
                                onClick={() =>
                                    updateNoUsers(
                                        "messageSpam",
                                        antiRaid.messageSpam.settings
                                            .noMessage - 1,
                                    )
                                }
                            >
                                -
                            </div>
                        </div>
                    </div>

                    <div>
                        <p className="text-header-color">
                            {t("time-interval")}
                        </p>
                        <div className="flex items-center justify-between gap-2">
                            <div
                                className="text-3xl text-bot-color bg-bot-color-glass rounded-lg px-4 cursor-pointer"
                                onClick={() =>
                                    updateTime(
                                        "messageSpam",
                                        antiRaid.messageSpam.settings.time + 1,
                                    )
                                }
                            >
                                +
                            </div>
                            <input
                                type="number"
                                min={1}
                                value={antiRaid.messageSpam.settings.time}
                                onChange={(e) =>
                                    updateTime(
                                        "messageSpam",
                                        Number(e.target.value),
                                    )
                                }
                                max={1000}
                                className="w-full bg-card-raised p-2 rounded-lg text-center outline-none border-[1px] border-border-transparent"
                            />
                            <div
                                className="text-3xl text-bot-color bg-bot-color-glass rounded-lg px-4 cursor-pointer"
                                onClick={() =>
                                    updateTime(
                                        "messageSpam",
                                        antiRaid.messageSpam.settings.time - 1,
                                    )
                                }
                            >
                                -
                            </div>
                        </div>
                    </div>

                    <div>
                        <p className="text-header-color">{t("user-action")}</p>
                        <Dropdown
                            list={actionOptions}
                            selected={
                                antiRaid.messageSpam.settings.action.length > 0
                                    ? [antiRaid.messageSpam.settings.action]
                                    : []
                            }
                            background="bg-secondary"
                            listChanged={(options) =>
                                updateAction(
                                    "messageSpam",
                                    options[0] as
                                        | "kick"
                                        | "mute"
                                        | "ban"
                                        | "timeout",
                                )
                            }
                            title={t("action-holder")}
                            maxHeight={200}
                            showSelected={true}
                            zIndex="z-100"
                        />
                    </div>

                    {antiRaid.messageSpam.settings.action !== "kick" && (
                        <div>
                            <p className="text-header-color">
                                {t("action-interval")}
                            </p>
                            <div className="flex gap-1">
                                <input
                                    className="bg-card-raised p-2 rounded-lg outline-none w-full border-[1px] border-border-transparent"
                                    type="number"
                                    placeholder="10"
                                    value={
                                        antiRaid.messageSpam.settings.actionDuration.split(
                                            "_",
                                        )[0] ?? 10
                                    }
                                    onChange={(e) =>
                                        updateActionDurationNumber(
                                            "messageSpam",
                                            e.target.value
                                                ? e.target.value
                                                : "10",
                                        )
                                    }
                                />
                                <Dropdown
                                    list={TimeOptions}
                                    listChanged={(option) =>
                                        updateActionDurationUnit(
                                            "messageSpam",
                                            option[0] as
                                                | "s"
                                                | "m"
                                                | "h"
                                                | "d"
                                                | "mo",
                                        )
                                    }
                                    background="p-[9px] bg-secondary"
                                    selected={
                                        antiRaid.messageSpam.settings.actionDuration.split(
                                            "_",
                                        )[1]
                                            ? [
                                                  antiRaid.messageSpam.settings.actionDuration.split(
                                                      "_",
                                                  )[1],
                                              ]
                                            : ["s"]
                                    }
                                    zIndex="z-100"
                                />
                            </div>
                        </div>
                    )}
                </div>
            </div>

            <div className="border-border-transparent border-[1px] rounded-default p-3 flex flex-col gap-2">
                <div>
                    <h1 className="text-header-color text-lg">{t2("title")}</h1>
                    <p>{t2("description")}</p>
                </div>

                <div>
                    <h1>{t2("raid-channel.title")}</h1>
                    <ChannelsDropdown
                        channelTypes={["announcement", "text"]}
                        channelsChanged={(channel) =>
                            updateMessageChannel("messageSpam", channel.id)
                        }
                        selectedChannels={
                            antiRaid.messageSpam.message.channel.length > 0
                                ? [antiRaid.messageSpam.message.channel]
                                : []
                        }
                        showSelected={false}
                    />
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
                    <div className="flex flex-col">
                        <h1>{t2("raid-start-message.title")}</h1>
                        <textarea
                            className="bg-card-raised p-2 rounded-default border-[1px] border-border-transparent min-h-44 outline-none"
                            placeholder={t2("raid-start-message.holder")}
                            onClick={() => setCMessage("start")}
                            value={antiRaid.messageSpam.message.start}
                            onChange={(e) =>
                                updateMessageStart(
                                    "messageSpam",
                                    e.target.value,
                                )
                            }
                        />
                    </div>

                    <div className="flex flex-col">
                        <h1>{t2("raid-end-message.title")}</h1>
                        <textarea
                            className="bg-card-raised p-2 rounded-default border-[1px] border-border-transparent min-h-44 outline-none"
                            placeholder={t2("raid-end-message.holder")}
                            onClick={() => setCMessage("end")}
                            value={antiRaid.messageSpam.message.end}
                            onChange={(e) =>
                                updateMessageEnd("messageSpam", e.target.value)
                            }
                        />
                    </div>
                </div>

                <div className="flex flex-col gap-2">
                    <div>
                        <div className="flex items-center gap-3">
                            <div className="h-[1px] w-full bg-border-transparent" />
                            <h1 className="text-lg">{t2("variables-title")}</h1>
                            <div className="h-[1px] w-full bg-border-transparent" />
                        </div>
                    </div>

                    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-2">
                        {variables.map((variable, index) => (
                            <HoverCard key={index}>
                                <HoverCardTrigger
                                    className="bg-card text-center rounded-lg p-3 hover:text-header-color duration-200 transition-all cursor-pointer items-center flex"
                                    onClick={() => {
                                        if (
                                            cmessage === null ||
                                            cmessage === "start"
                                        ) {
                                            updateMessageStart(
                                                "messageSpam",
                                                antiRaid.messageSpam.message
                                                    .start +
                                                    ` ` +
                                                    variable.label,
                                            );
                                        } else if (cmessage === "end") {
                                            updateMessageEnd(
                                                "messageSpam",
                                                antiRaid.messageSpam.message
                                                    .end +
                                                    ` ` +
                                                    variable.label,
                                            );
                                        }
                                    }}
                                >
                                    <p className="flex m-auto">
                                        {variable.label}
                                    </p>
                                </HoverCardTrigger>
                                <HoverCardContent>
                                    {variable.description}
                                </HoverCardContent>
                            </HoverCard>
                        ))}
                    </div>
                </div>
            </div>
        </div>
    );
}
