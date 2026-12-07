"use client";

import type { APIEmbed } from "discord-api-types/v10";
import { useTranslations } from "next-intl";
import { Plus, Trash2, Upload } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { numberToHexColor } from "@/functions/javascript/colors/numberToHex";

interface ExtendedAPIEmbed extends APIEmbed {
    content?: string;
}
interface EmbedComponentProps {
    embed: ExtendedAPIEmbed;
    background?: string;
    updateEmbed: (updates: Partial<ExtendedAPIEmbed>) => void;
}
type ImageKey = "author" | "thumbnail" | "image" | "footer";
const textarea =
    "min-h-24 w-full resize-y rounded-lg border border-input bg-transparent px-3 py-2 text-sm text-foreground outline-none placeholder:text-muted-foreground focus-visible:ring-2 focus-visible:ring-ring";

export default function EmbedComponent({
    embed,
    updateEmbed,
}: EmbedComponentProps) {
    const t = useTranslations("dashboard.embeds");
    const fields = embed.fields ?? [];
    const setImage = (key: ImageKey, url: string) => {
        if (key === "author")
            updateEmbed({
                author: {
                    ...embed.author,
                    name: embed.author?.name ?? "",
                    icon_url: url || undefined,
                },
            });
        else if (key === "footer")
            updateEmbed({
                footer: {
                    ...embed.footer,
                    text: embed.footer?.text ?? "",
                    icon_url: url || undefined,
                },
            });
        else if (key === "thumbnail")
            updateEmbed({ thumbnail: { ...embed.thumbnail, url } });
        else updateEmbed({ image: { ...embed.image, url } });
    };
    const imageUrl = (key: ImageKey) =>
        key === "author"
            ? embed.author?.icon_url
            : key === "footer"
              ? embed.footer?.icon_url
              : embed[key]?.url;
    const timestampEnabled = String(embed.timestamp) === "true";
    return (
        <div className="grid items-start gap-5 xl:grid-cols-[minmax(0,1fr)_minmax(300px,0.8fr)]">
            <div className="space-y-5 rounded-xl bg-card p-4 sm:p-5">
                <div>
                    <h2 className="text-sm font-semibold">
                        {t("editorTitle")}
                    </h2>
                    <p className="mt-1 text-sm text-muted-foreground">
                        {t("editorDescription")}
                    </p>
                </div>
                <div className="space-y-2">
                    <label
                        htmlFor="embed-content"
                        className="text-sm font-medium"
                    >
                        {t("messageContent")}
                    </label>
                    <textarea
                        id="embed-content"
                        className={textarea}
                        maxLength={2000}
                        value={embed.content ?? ""}
                        onChange={(event) =>
                            updateEmbed({ content: event.target.value })
                        }
                    />
                </div>
                <div className="grid gap-4 sm:grid-cols-[minmax(0,1fr)_auto]">
                    <div className="space-y-2">
                        <label
                            htmlFor="embed-title"
                            className="text-sm font-medium"
                        >
                            {t("titleLabel")}
                        </label>
                        <Input
                            id="embed-title"
                            value={embed.title ?? ""}
                            maxLength={256}
                            onChange={(event) =>
                                updateEmbed({ title: event.target.value })
                            }
                        />
                    </div>
                    <div className="space-y-2">
                        <label
                            htmlFor="embed-color"
                            className="block text-sm font-medium"
                        >
                            {t("color")}
                        </label>
                        <input
                            id="embed-color"
                            type="color"
                            value={numberToHexColor(embed.color ?? 0x5865f2)}
                            onChange={(event) =>
                                updateEmbed({
                                    color: parseInt(
                                        event.target.value.slice(1),
                                        16,
                                    ),
                                })
                            }
                            className="h-9 w-14 cursor-pointer rounded-lg border border-input bg-transparent p-1"
                        />
                    </div>
                </div>
                <div className="space-y-2">
                    <label
                        htmlFor="embed-title-url"
                        className="text-sm font-medium"
                    >
                        {t("titleUrl")}
                    </label>
                    <Input
                        id="embed-title-url"
                        type="url"
                        dir="ltr"
                        value={embed.url ?? ""}
                        onChange={(event) =>
                            updateEmbed({ url: event.target.value })
                        }
                        placeholder="https://"
                    />
                </div>
                <div className="space-y-2">
                    <label
                        htmlFor="embed-description"
                        className="text-sm font-medium"
                    >
                        {t("descriptionLabel")}
                    </label>
                    <textarea
                        id="embed-description"
                        className={textarea}
                        maxLength={4096}
                        value={embed.description ?? ""}
                        onChange={(event) =>
                            updateEmbed({ description: event.target.value })
                        }
                    />
                </div>
                <details className="group border-t border-border/50 pt-4">
                    <summary className="cursor-pointer text-sm font-medium">
                        {t("authorAndFooter")}
                    </summary>
                    <div className="mt-4 grid gap-4 sm:grid-cols-2">
                        <div className="space-y-2">
                            <label
                                htmlFor="embed-author"
                                className="text-sm font-medium"
                            >
                                {t("author")}
                            </label>
                            <Input
                                id="embed-author"
                                maxLength={256}
                                value={embed.author?.name ?? ""}
                                onChange={(event) =>
                                    updateEmbed({
                                        author: {
                                            ...embed.author,
                                            name: event.target.value,
                                        },
                                    })
                                }
                            />
                        </div>
                        <div className="space-y-2">
                            <label
                                htmlFor="embed-author-url"
                                className="text-sm font-medium"
                            >
                                {t("authorUrl")}
                            </label>
                            <Input
                                id="embed-author-url"
                                type="url"
                                dir="ltr"
                                value={embed.author?.url ?? ""}
                                placeholder="https://"
                                onChange={(event) =>
                                    updateEmbed({
                                        author: {
                                            ...embed.author,
                                            name: embed.author?.name ?? "",
                                            url: event.target.value,
                                        },
                                    })
                                }
                            />
                        </div>
                        <div className="space-y-2 sm:col-span-2">
                            <label
                                htmlFor="embed-footer"
                                className="text-sm font-medium"
                            >
                                {t("footer")}
                            </label>
                            <Input
                                id="embed-footer"
                                maxLength={2048}
                                value={embed.footer?.text ?? ""}
                                onChange={(event) =>
                                    updateEmbed({
                                        footer: {
                                            ...embed.footer,
                                            text: event.target.value,
                                        },
                                    })
                                }
                            />
                        </div>
                        <div className="flex items-center justify-between gap-4 sm:col-span-2">
                            <label
                                htmlFor="embed-timestamp"
                                className="text-sm font-medium"
                            >
                                {t("timestamp")}
                            </label>
                            <Switch
                                id="embed-timestamp"
                                checked={timestampEnabled}
                                onCheckedChange={(checked) =>
                                    updateEmbed({
                                        timestamp: checked ? "true" : "false",
                                    })
                                }
                            />
                        </div>
                    </div>
                </details>
                <section className="space-y-3 border-t border-border/50 pt-4">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                        <div>
                            <h3 className="text-sm font-medium">
                                {t("fields")}
                            </h3>
                            <p className="mt-1 text-sm text-muted-foreground">
                                {t("fieldCount", { count: fields.length })}
                            </p>
                        </div>
                        <Button
                            type="button"
                            size="sm"
                            variant="outline"
                            disabled={fields.length >= 25}
                            onClick={() =>
                                updateEmbed({
                                    fields: [
                                        ...fields,
                                        { name: "", value: "", inline: false },
                                    ],
                                })
                            }
                        >
                            <Plus />
                            {t("addField")}
                        </Button>
                    </div>
                    {fields.map((field, index) => (
                        <div
                            key={index}
                            className="space-y-3 rounded-lg bg-secondary/50 p-3"
                        >
                            <div className="flex items-center justify-between">
                                <p className="text-sm font-medium">
                                    {t("fieldNumber", { number: index + 1 })}
                                </p>
                                <Button
                                    size="icon-sm"
                                    variant="ghost"
                                    aria-label={t("removeField", {
                                        number: index + 1,
                                    })}
                                    onClick={() =>
                                        updateEmbed({
                                            fields: fields.filter(
                                                (_, i) => i !== index,
                                            ),
                                        })
                                    }
                                >
                                    <Trash2 />
                                </Button>
                            </div>
                            <Input
                                aria-label={t("fieldName", {
                                    number: index + 1,
                                })}
                                placeholder={t("fieldNamePlaceholder")}
                                maxLength={256}
                                value={field.name}
                                onChange={(event) =>
                                    updateEmbed({
                                        fields: fields.map((item, i) =>
                                            i === index
                                                ? {
                                                      ...item,
                                                      name: event.target.value,
                                                  }
                                                : item,
                                        ),
                                    })
                                }
                            />
                            <textarea
                                aria-label={t("fieldValue", {
                                    number: index + 1,
                                })}
                                className={textarea}
                                placeholder={t("fieldValuePlaceholder")}
                                maxLength={1024}
                                value={field.value}
                                onChange={(event) =>
                                    updateEmbed({
                                        fields: fields.map((item, i) =>
                                            i === index
                                                ? {
                                                      ...item,
                                                      value: event.target.value,
                                                  }
                                                : item,
                                        ),
                                    })
                                }
                            />
                            <div className="flex items-center justify-between">
                                <label
                                    htmlFor={`embed-inline-${index}`}
                                    className="text-sm"
                                >
                                    {t("inline")}
                                </label>
                                <Switch
                                    id={`embed-inline-${index}`}
                                    checked={field.inline ?? false}
                                    onCheckedChange={(checked) =>
                                        updateEmbed({
                                            fields: fields.map((item, i) =>
                                                i === index
                                                    ? {
                                                          ...item,
                                                          inline: checked,
                                                      }
                                                    : item,
                                            ),
                                        })
                                    }
                                />
                            </div>
                        </div>
                    ))}
                </section>
                <details className="border-t border-border/50 pt-4">
                    <summary className="cursor-pointer text-sm font-medium">
                        {t("images")}
                    </summary>
                    <div className="mt-4 space-y-4">
                        {(
                            ["author", "thumbnail", "image", "footer"] as const
                        ).map((key) => (
                            <div key={key} className="space-y-2">
                                <label
                                    htmlFor={`embed-image-${key}`}
                                    className="text-sm font-medium"
                                >
                                    {t(`imageLabels.${key}`)}
                                </label>
                                <div className="flex gap-2">
                                    <Input
                                        id={`embed-image-${key}`}
                                        type="url"
                                        dir="ltr"
                                        value={
                                            imageUrl(key)?.startsWith("blob:")
                                                ? ""
                                                : (imageUrl(key) ?? "")
                                        }
                                        placeholder={
                                            imageUrl(key)?.startsWith("blob:")
                                                ? t("fileSelected")
                                                : "https://"
                                        }
                                        onChange={(event) =>
                                            setImage(key, event.target.value)
                                        }
                                    />
                                    <label className="inline-flex h-9 shrink-0 cursor-pointer items-center gap-1 rounded-lg border border-input px-3 text-sm font-medium hover:bg-accent">
                                        <Upload className="size-4" />
                                        <span className="sr-only sm:not-sr-only">
                                            {t("upload")}
                                        </span>
                                        <input
                                            type="file"
                                            className="sr-only"
                                            accept="image/*"
                                            aria-label={t("uploadImage", {
                                                name: t(`imageLabels.${key}`),
                                            })}
                                            onChange={(event) => {
                                                const file =
                                                    event.target.files?.[0];
                                                if (file)
                                                    setImage(
                                                        key,
                                                        URL.createObjectURL(
                                                            file,
                                                        ),
                                                    );
                                                event.target.value = "";
                                            }}
                                        />
                                    </label>
                                    {imageUrl(key) && (
                                        <Button
                                            size="icon-sm"
                                            variant="ghost"
                                            aria-label={t("removeImage", {
                                                name: t(`imageLabels.${key}`),
                                            })}
                                            onClick={() => setImage(key, "")}
                                        >
                                            <Trash2 />
                                        </Button>
                                    )}
                                </div>
                            </div>
                        ))}
                    </div>
                </details>
            </div>
            <aside className="space-y-3 rounded-xl bg-card p-4 sm:p-5 xl:sticky xl:top-4">
                <div>
                    <h2 className="text-sm font-semibold">{t("preview")}</h2>
                    <p className="mt-1 text-sm text-muted-foreground">
                        {t("previewDescription")}
                    </p>
                </div>
                <div
                    className="rounded-lg bg-[#313338] p-4 text-sm text-[#dbdee1]"
                    dir="auto"
                >
                    {embed.content && (
                        <p className="mb-2 whitespace-pre-wrap break-words">
                            {embed.content}
                        </p>
                    )}
                    <div
                        className="rounded bg-[#2b2d31] p-3"
                        style={{
                            borderInlineStart: `4px solid ${numberToHexColor(embed.color ?? 0x1e1f22)}`,
                        }}
                    >
                        <div className="flex gap-3">
                            <div className="min-w-0 flex-1 space-y-2">
                                {embed.author?.name && (
                                    <div className="flex items-center gap-2 text-xs font-semibold text-white">
                                        {embed.author.icon_url && (
                                            <img
                                                src={embed.author.icon_url}
                                                alt=""
                                                className="size-6 rounded-full object-cover"
                                            />
                                        )}
                                        <span className="break-words">
                                            {embed.author.name}
                                        </span>
                                    </div>
                                )}
                                {embed.title && (
                                    <p className="break-words font-semibold text-white">
                                        {embed.title}
                                    </p>
                                )}
                                {embed.description && (
                                    <p className="whitespace-pre-wrap break-words">
                                        {embed.description}
                                    </p>
                                )}
                                {fields.length > 0 && (
                                    <div className="grid grid-cols-3 gap-3">
                                        {fields.map((field, index) => (
                                            <div
                                                key={index}
                                                className={
                                                    field.inline
                                                        ? "min-w-0"
                                                        : "col-span-3 min-w-0"
                                                }
                                            >
                                                <p className="break-words font-semibold text-white">
                                                    {field.name || "\u200b"}
                                                </p>
                                                <p className="whitespace-pre-wrap break-words">
                                                    {field.value || "\u200b"}
                                                </p>
                                            </div>
                                        ))}
                                    </div>
                                )}
                            </div>
                            {embed.thumbnail?.url && (
                                <img
                                    src={embed.thumbnail.url}
                                    alt=""
                                    className="size-20 rounded object-cover"
                                />
                            )}
                        </div>
                        {embed.image?.url && (
                            <img
                                src={embed.image.url}
                                alt=""
                                className="mt-3 max-h-72 max-w-full rounded object-contain"
                            />
                        )}
                        {(embed.footer?.text || timestampEnabled) && (
                            <div className="mt-3 flex items-center gap-2 text-xs">
                                {embed.footer?.icon_url && (
                                    <img
                                        src={embed.footer.icon_url}
                                        alt=""
                                        className="size-5 rounded-full object-cover"
                                    />
                                )}
                                <span>
                                    {embed.footer?.text}
                                    {embed.footer?.text && timestampEnabled
                                        ? " • "
                                        : ""}
                                    {timestampEnabled
                                        ? t("timestampPreview")
                                        : ""}
                                </span>
                            </div>
                        )}
                        {!embed.title &&
                            !embed.description &&
                            !embed.author?.name &&
                            !fields.length &&
                            !embed.image?.url &&
                            !embed.footer?.text && (
                                <p className="text-xs text-[#949ba4]">
                                    {t("previewEmpty")}
                                </p>
                            )}
                    </div>
                </div>
            </aside>
        </div>
    );
}
