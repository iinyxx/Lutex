"use client";

import useAutoModStore from "@/global/store/database/guilds/automod/automod.store";
import { useTranslations } from "next-intl";

const modType = "repeated_message" as "duplicated_text" | "repeated_message";

export default function RepeatedMessageModeration() {
    const t = useTranslations("dashboard.automod-page.pages.repeated_message");

    const { automod, updateNoMessages, updateTime, updateMinWords } =
        useAutoModStore();

    return (
        <div className="flex flex-col gap-3 w-full px-4">
            <div className="w-full">
                <h2>{t("no-message")}</h2>
                <div className="flex items-center gap-2 w-full">
                    <div
                        className="text-3xl px-4 rounded-lg bg-bot-color-glass text-bot-color cursor-pointer"
                        onClick={() =>
                            updateNoMessages(
                                modType,
                                automod[modType].nomessages + 1,
                            )
                        }
                    >
                        +
                    </div>
                    <input
                        className="outline-none bg-card-raised border-[1px] border-border-transparent rounded-lg p-2 w-full"
                        value={automod[modType].nomessages ?? 30}
                        onChange={(e) =>
                            updateNoMessages(modType, Number(e.target.value))
                        }
                    />
                    <div
                        className="text-3xl px-4 rounded-lg bg-bot-color-glass text-bot-color cursor-pointer"
                        onClick={() =>
                            updateNoMessages(
                                modType,
                                Math.max(0, automod[modType].nomessages - 1),
                            )
                        }
                    >
                        -
                    </div>
                </div>
            </div>

            <div className="w-full">
                <h2>{t("period-time")}</h2>
                <div className="flex items-center gap-2 w-full">
                    <div
                        className="text-3xl px-4 rounded-lg bg-bot-color-glass text-bot-color cursor-pointer"
                        onClick={() =>
                            updateTime(modType, automod[modType].time + 1)
                        }
                    >
                        +
                    </div>
                    <input
                        className="outline-none bg-card-raised border-[1px] border-border-transparent rounded-lg p-2 w-full"
                        value={automod[modType].time ?? 10}
                        onChange={(e) =>
                            updateTime(modType, Number(e.target.value))
                        }
                    />
                    <div
                        className="text-3xl px-4 rounded-lg bg-bot-color-glass text-bot-color cursor-pointer"
                        onClick={() =>
                            updateTime(
                                modType,
                                Math.max(0, automod[modType].time - 1),
                            )
                        }
                    >
                        -
                    </div>
                </div>
            </div>

            <div className="w-full">
                <h2>{t("min-words")}</h2>
                <div className="flex items-center gap-2 w-full">
                    <div
                        className="text-3xl px-4 rounded-lg bg-bot-color-glass text-bot-color cursor-pointer"
                        onClick={() =>
                            updateMinWords(
                                modType,
                                automod[modType].minwords + 1,
                            )
                        }
                    >
                        +
                    </div>
                    <input
                        className="outline-none bg-card-raised border-[1px] border-border-transparent rounded-lg p-2 w-full"
                        value={automod[modType].minwords ?? 40}
                        onChange={(e) =>
                            updateMinWords(modType, Number(e.target.value))
                        }
                    />
                    <div
                        className="text-3xl px-4 rounded-lg bg-bot-color-glass text-bot-color cursor-pointer"
                        onClick={() =>
                            updateMinWords(
                                modType,
                                Math.max(0, automod[modType].minwords - 1),
                            )
                        }
                    >
                        -
                    </div>
                </div>
            </div>
        </div>
    );
}
