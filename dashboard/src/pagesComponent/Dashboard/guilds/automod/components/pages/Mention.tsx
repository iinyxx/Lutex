"use client";
import Icons from "@/components/ui/Icons";
import { Switch } from "@/components/ui/switch";
import { Slider } from "@/components/ui/slider";
import useAutoModStore from "@/global/store/database/guilds/automod/automod.store";
import { useTranslations } from "next-intl";

export default function MassMentionModeration() {
    const t = useTranslations("dashboard.automod-page.pages.mass_mention");

    const { automod, updateNoMentions, toggleRoleDetection } =
        useAutoModStore();

    return (
        <div className="flex flex-col gap-2">
            <div>
                <p>
                    {t("no-mentions")}: {automod.mass_mention.nomentions}
                </p>
                <Slider
                    className="mt-2"
                    defaultValue={[automod.mass_mention.nomentions]}
                    value={[automod.mass_mention.nomentions]}
                    max={200}
                    min={1}
                    step={1}
                    onValueChange={(value) => updateNoMentions(value[0])}
                />
            </div>

            <div className="flex items-center justify-between gap-2 mt-2">
                <div className="flex items-center gap-2">
                    <Icons
                        IconName="user-add"
                        height={25}
                        width={25}
                        className="bg-card-raised p-2 rounded-lg"
                    />
                    <div>
                        <h2
                            id="automod-role-detection"
                            className="text-sm font-medium text-foreground"
                        >
                            {t("detect-roles.title")}
                        </h2>
                        <p className="text-sm">
                            {t("detect-roles.description")}
                        </p>
                    </div>
                </div>
                <Switch
                    checked={automod.mass_mention.role_detection}
                    aria-labelledby="automod-role-detection"
                    onCheckedChange={toggleRoleDetection}
                />
            </div>
        </div>
    );
}
