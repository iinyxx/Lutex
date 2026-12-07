"use client";
import { Slider } from "@/components/ui/slider";
import useAutoModStore from "@/global/store/database/guilds/automod/automod.store";
import { useTranslations } from "next-intl";

const currentMod = "spammed_emoji" as "spammed_caps" | "spammed_emoji";

export default function EmojiesModeration() {
    const t = useTranslations("dashboard.automod-page.pages.spammed_emoji");

    const { automod, updatePercentage, updateMinCharacters } =
        useAutoModStore();

    return (
        <div className="flex flex-col gap-2">
            <div>
                <p>
                    {t("emoji-percentage")}: {automod[currentMod].percentage}%
                </p>
                <Slider
                    className="mt-2"
                    defaultValue={[automod[currentMod].percentage]}
                    max={100}
                    value={[automod[currentMod].percentage]}
                    min={0}
                    step={1}
                    onValueChange={(value) =>
                        updatePercentage(currentMod, value[0])
                    }
                />
            </div>

            <div className="mt-3">
                <p>
                    {t("no-characters")}: {automod[currentMod].minCharacters}
                </p>
                <Slider
                    className="mt-2"
                    defaultValue={[automod[currentMod].minCharacters]}
                    max={4000}
                    value={[automod[currentMod].minCharacters]}
                    min={0}
                    step={1}
                    onValueChange={(value) =>
                        updateMinCharacters(currentMod, value[0])
                    }
                />
            </div>
        </div>
    );
}
