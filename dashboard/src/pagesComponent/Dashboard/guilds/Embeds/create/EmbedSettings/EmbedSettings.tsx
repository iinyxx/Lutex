"use client";
import { useTranslations } from "next-intl";
import { Input } from "@/components/ui/input";
import ChannelsDropdown from "@/components/ui/dropdowns/discord/ChannelsDropdown";
import useEmbedStore from "@store/components/embedsStore";
export default function EmbedSettings() {
    const t = useTranslations("dashboard.embeds");
    const { settings, updateSettings } = useEmbedStore();
    return (
        <section className="space-y-4 rounded-xl bg-card p-4 sm:p-5">
            <div>
                <h2 className="text-sm font-semibold">
                    {t("embeds_settings.title")}
                </h2>
                <p className="mt-1 text-sm text-muted-foreground">
                    {t("settingsDescription")}
                </p>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-2">
                    <label
                        htmlFor="embed-label"
                        className="text-sm font-medium"
                    >
                        {t("embeds_settings.name_holder")}
                    </label>
                    <Input
                        id="embed-label"
                        className="h-10"
                        value={settings.label ?? ""}
                        maxLength={100}
                        onChange={(event) =>
                            updateSettings({ label: event.target.value })
                        }
                        placeholder={t("embeds_settings.name_holder")}
                    />
                    <p className="text-xs text-muted-foreground">
                        {t("nameHint")}
                    </p>
                </div>
                <div className="space-y-2">
                    <p className="text-sm font-medium">{t("channel")}</p>
                    <ChannelsDropdown
                        selectedChannels={
                            settings.channel ? [settings.channel] : []
                        }
                        channelsChanged={(channel) =>
                            updateSettings({
                                channel:
                                    settings.channel === channel.id
                                        ? ""
                                        : channel.id,
                            })
                        }
                        channelTypes={["announcement", "forum", "text"]}
                        showSelected
                    />
                </div>
            </div>
        </section>
    );
}
