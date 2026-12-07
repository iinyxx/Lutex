"use client";
import { useTranslations } from "next-intl";
import ChannelsDropdown from "@/components/ui/dropdowns/discord/ChannelsDropdown";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import useGuildWelcomer from "@/global/store/database/guilds/welcomer/welcomer.store";
export default function WelcomerImageSettings() {
    const t = useTranslations("dashboard.welcomer.image.comps.settings");
    const page = useTranslations("dashboard.welcomer");
    const { welcomer, updateWelcomerImageType, updateWelcomerImageChannel } =
        useGuildWelcomer();
    if (!welcomer) return null;
    const image = welcomer.welcomerImage;
    return (
        <div className="space-y-4">
            <div>
                <h3 className="text-sm font-medium">{t("title")}</h3>
                <p className="mt-1 text-sm text-muted-foreground">
                    {t("description")}
                </p>
            </div>
            <div className="space-y-2">
                <p className="text-sm font-medium">{t("sendingTypes.title")}</p>
                <Select
                    value={String(image.type)}
                    onValueChange={(value) =>
                        updateWelcomerImageType(Number(value) as 1 | 2 | 3)
                    }
                >
                    <SelectTrigger
                        aria-label={t("sendingTypes.label")}
                        className="w-full rounded-lg"
                    >
                        <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                        <SelectItem value="1">
                            {t("sendingTypes.message")}
                        </SelectItem>
                        <SelectItem value="2">
                            {t("sendingTypes.before")}
                        </SelectItem>
                        <SelectItem value="3">
                            {t("sendingTypes.channel")}
                        </SelectItem>
                    </SelectContent>
                </Select>
            </div>
            {image.type !== 3 &&
                (!welcomer.welcomerText.enabled ||
                    !welcomer.welcomerText.channel) && (
                    <p className="text-sm text-warning">
                        {page("imageNeedsWelcome")}
                    </p>
                )}
            {image.type === 3 && (
                <div className="space-y-2">
                    <p className="text-sm font-medium">{t("sendingChannel")}</p>
                    <ChannelsDropdown
                        selectedChannels={image.channel ? [image.channel] : []}
                        channelTypes={["announcement", "text"]}
                        channelsChanged={(channel) =>
                            updateWelcomerImageChannel(channel.id)
                        }
                        showSelected
                    />
                </div>
            )}
        </div>
    );
}
