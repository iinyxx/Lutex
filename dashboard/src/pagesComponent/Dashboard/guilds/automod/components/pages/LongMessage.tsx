"use client";
import { Slider } from "@/components/ui/slider";
import useAutoModStore from "@/global/store/database/guilds/automod/automod.store";
import { useTranslations } from "next-intl";

export default function LongMessageModeration() {
    const t = useTranslations("dashboard.automod-page.pages.long_messages");

    const { automod, updateCharacters } = useAutoModStore();

    return (
        <div className="flex flex-col gap-2">
            <div>
                <p>
                    {t("no-characters")}: {automod.long_messages.characters}
                </p>
                <Slider
                    className="mt-2"
                    defaultValue={[automod.long_messages.characters]}
                    max={4000}
                    min={100}
                    step={1}
                    value={[automod.long_messages.characters]}
                    onValueChange={(value) => updateCharacters(value[0])}
                />
            </div>
        </div>
    );
}
