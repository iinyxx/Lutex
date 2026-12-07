"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { AxiosError } from "axios";
import { LoaderCircle } from "lucide-react";
import API from "@/axios/api";
import CDN from "@/axios/cdn";
import { Button } from "@/components/ui/button";
import EmbedComponent from "@/components/ui/EmbedComponent";
import useEmbedStore from "@/global/store/components/embedsStore";
import useGuildEmbedStore from "@/global/store/database/guilds/embeds/guildsEmbedsStore";
import useGuildStore from "@/global/store/guild/guildStore";
import useNotificationsStore from "@/global/store/ui/NotificationsStore";

export default function EmbedContent({
    editClicked,
}: {
    editClicked: () => void;
}) {
    const t = useTranslations("dashboard.embeds");
    const guild = useGuildStore((state) => state.guild);
    const { updateOrAddEmbed } = useGuildEmbedStore();
    const { embed, updateEmbed, settings } = useEmbedStore();
    const addNotifications = useNotificationsStore(
        (state) => state.addNotifications,
    );
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState("");
    const invalidFields = (embed.fields ?? []).some(
        (field) => !field.name.trim() || !field.value.trim(),
    );
    const valid =
        !!guild?.id &&
        (settings.label?.trim().length ?? 0) >= 3 &&
        !!settings.channel &&
        settings.channel.length >= 5 &&
        !invalidFields;
    const handleSave = async () => {
        if (saving || !valid || !guild?.id) return;
        setSaving(true);
        setError("");
        try {
            const images: Record<string, string> = {};
            if (embed.author?.icon_url)
                images.authorImage = embed.author.icon_url;
            if (embed.thumbnail?.url)
                images.thumbnailImage = embed.thumbnail.url;
            if (embed.image?.url) images.embedImage = embed.image.url;
            if (embed.footer?.icon_url)
                images.footerImage = embed.footer.icon_url;
            const local = Object.entries(images).filter(([, url]) =>
                url.startsWith("blob:"),
            );
            if (local.length) {
                const data = new FormData();
                for (const [key, url] of local) {
                    const response = await fetch(url);
                    if (!response.ok) throw new Error("upload");
                    data.append(
                        "images",
                        await response.blob(),
                        `image-${key}.png`,
                    );
                }
                const response = await CDN.post(
                    `/embeds/${guild.id}/${crypto.randomUUID()}`,
                    data,
                    { headers: { "Content-Type": "multipart/form-data" } },
                );
                const urls = response.data?.fileUrls;
                if (!Array.isArray(urls) || urls.length !== local.length)
                    throw new Error("upload");
                local.forEach(([key], index) => {
                    images[key] = urls[index];
                });
            }
            const updatedEmbed = {
                ...embed,
                author: {
                    ...embed.author,
                    name: embed.author?.name ?? "",
                    icon_url: images.authorImage,
                },
                thumbnail: {
                    ...embed.thumbnail,
                    url: images.thumbnailImage || "",
                },
                image: { ...embed.image, url: images.embedImage || "" },
                footer: {
                    ...embed.footer,
                    text: embed.footer?.text ?? "",
                    icon_url: images.footerImage,
                },
            };
            updateEmbed(updatedEmbed);
            const response = await API.patch(`/guild/${guild.id}/embeds`, {
                embed: {
                    ...updatedEmbed,
                    ...settings,
                    label: settings.label?.trim(),
                },
            });
            if (!response.data?.embed?.id) throw new Error("save");
            updateOrAddEmbed(response.data.embed.id, response.data.embed);
            addNotifications({
                type: "success",
                title: t("embeds_content.toast.success.embed-created.title"),
                message: t("savedMessage"),
                time: 3000,
            });
            editClicked();
        } catch (err) {
            const message =
                err instanceof Error && err.message === "upload"
                    ? t("embeds_content.toast.failed.upload.message")
                    : (err as AxiosError<{ errors?: string }>).response?.data
                          ?.errors ||
                      t("embeds_content.toast.failed.unknown.message");
            setError(message);
        } finally {
            setSaving(false);
        }
    };
    return (
        <div className="space-y-4">
            <EmbedComponent embed={embed} updateEmbed={updateEmbed} />
            {invalidFields && (
                <p className="text-sm text-destructive">
                    {t("fieldsRequired")}
                </p>
            )}
            {error && (
                <p role="alert" className="text-sm text-destructive">
                    {error}
                </p>
            )}
            <div className="flex justify-end">
                <Button disabled={!valid || saving} onClick={handleSave}>
                    {saving && (
                        <LoaderCircle className="animate-spin motion-reduce:animate-none" />
                    )}
                    {saving ? t("saving") : t("embeds_content.save")}
                </Button>
            </div>
        </div>
    );
}
