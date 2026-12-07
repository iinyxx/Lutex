"use client";

import { useEffect, useState, type ReactNode } from "react";
import { useTranslations } from "next-intl";
import {
    Building2,
    Image as ImageIcon,
    Plus,
    Trash2,
    Type,
    UserRound,
    ZoomIn,
    ZoomOut,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import CanvasComponent, {
    type CanvasSelection,
} from "@/components/canvas/editor";
import useGuildWelcomer from "@/global/store/database/guilds/welcomer/welcomer.store";
import useGuildStore from "@/global/store/guild/guildStore";
import useSessionStore from "@/global/store/session/sessionStore";
import WelcomerImageSettings from "./ImageComponent/settings";

type ImageKey = "userImage" | "guildImage";

function NumberField({
    label,
    value,
    min = 0,
    max = 1000,
    onChange,
}: {
    label: string;
    value: number;
    min?: number;
    max?: number;
    onChange: (value: number) => void;
}) {
    return (
        <label className="block min-w-0 space-y-1.5">
            <span className="text-xs font-medium text-muted-foreground">{label}</span>
            <Input
                type="number"
                inputMode="numeric"
                min={min}
                max={max}
                value={value}
                onChange={(event) => {
                    const next = event.currentTarget.valueAsNumber;
                    if (Number.isFinite(next) && next >= min && next <= max)
                        onChange(next);
                }}
                className="h-9 rounded-lg bg-background/70 px-2.5 text-sm tabular-nums"
            />
        </label>
    );
}

function InspectorHeading({ title, description }: { title: string; description?: string }) {
    return (
        <div className="space-y-1 border-b border-border/60 pb-3">
            <h3 className="text-sm font-semibold text-foreground">{title}</h3>
            {description && <p className="text-xs leading-relaxed text-muted-foreground">{description}</p>}
        </div>
    );
}

export default function WelcomerImage() {
    const t = useTranslations("dashboard.welcomer.image");
    const e = useTranslations("dashboard.welcomer.image.editor");
    const page = useTranslations("dashboard.welcomer");
    const welcomer = useGuildWelcomer((state) => state.welcomer);
    const guild = useGuildStore((state) => state.guild);
    const currentUser = useSessionStore((state) => state.user);
    const availableGuilds = useSessionStore((state) => state.guilds);
    const updateWelcomerCanvasType = useGuildWelcomer((state) => state.updateWelcomerCanvasType);
    const updateCanvasBackground = useGuildWelcomer((state) => state.updateCanvasBackground);
    const updateCanvasHeight = useGuildWelcomer((state) => state.updateCanvasHeight);
    const updateCanvasWidth = useGuildWelcomer((state) => state.updateCanvasWidth);
    const updateElementLabel = useGuildWelcomer((state) => state.updateElementLabel);
    const updateTextElementProperties = useGuildWelcomer((state) => state.updateTextElementProperties);
    const deleteTextElement = useGuildWelcomer((state) => state.deleteTextElement);
    const addTextElement = useGuildWelcomer((state) => state.addTextElement);
    const updateImageElementProperties = useGuildWelcomer((state) => state.updateImageElementProperties);
    const toggleWelcomerImage = useGuildWelcomer((state) => state.toggleWelcomerImage);
    const [selected, setSelected] = useState<CanvasSelection>({ type: "background" });
    const [zoom, setZoom] = useState(1);
    const [previewName, setPreviewName] = useState<string | null>(null);
    const [previewUsername, setPreviewUsername] = useState<string | null>(null);
    const [previewCount, setPreviewCount] = useState<number | null>(null);
    const [previewAvatarUrl, setPreviewAvatarUrl] = useState<string>();

    useEffect(
        () => () => {
            if (previewAvatarUrl?.startsWith("blob:"))
                URL.revokeObjectURL(previewAvatarUrl);
        },
        [previewAvatarUrl],
    );

    if (!welcomer) return null;

    const image = welcomer.welcomerImage;
    const canvas = image.canvas;
    const guildPreviewCount =
        availableGuilds.find((item) => item.id === guild?.id)
            ?.approximate_member_count ?? null;
    const memberPreviewName =
        previewName ??
        currentUser?.global_name ??
        currentUser?.username ??
        e("sampleMember");
    const memberPreviewUsername =
        previewUsername ?? currentUser?.username ?? e("sampleUsername");
    const memberPreviewCount = previewCount ?? guildPreviewCount;
    const selectedText =
        selected.type === "text" ? canvas.texts[selected.index] : undefined;
    const selectedImage =
        selected.type === "image" ? canvas[selected.key] : undefined;
    const selectedImageKey: ImageKey | undefined =
        selected.type === "image" ? selected.key : undefined;

    const changeImage = (key: ImageKey, changes: Partial<typeof canvas.userImage>) => {
        updateImageElementProperties(0, key, changes);
    };

    const addText = () => {
        const index = canvas.texts.length;
        addTextElement({
            x: Math.min(24, Math.max(0, canvas.width - 1)),
            y: Math.min(24 + index * 28, Math.max(0, canvas.height - 1)),
            width: Math.max(1, Math.min(300, canvas.width - 24)),
            text: "[memberName]",
            align: "left",
            fontSize: 24,
            wrap: true,
            color: "#ffffff",
        });
        setSelected({ type: "text", index });
    };

    const uploadBackground = (file?: File) => {
        if (!file) return;
        if (!file.type.startsWith("image/")) return;
        updateWelcomerCanvasType(2);
        updateCanvasBackground(URL.createObjectURL(file));
    };

    return (
        <div className="space-y-4">
            <section className="overflow-hidden rounded-2xl border border-border/70 bg-card">
                <header className="flex flex-wrap items-center justify-between gap-4 border-b border-border/60 px-4 py-4 sm:px-5">
                    <div className="min-w-0">
                        <h2 id="welcome-image-enabled" className="text-sm font-semibold text-foreground">
                            {t("title")}
                        </h2>
                        <p className="mt-1 text-sm text-muted-foreground">{t("description")}</p>
                    </div>
                    <Switch
                        checked={image.enabled}
                        aria-labelledby="welcome-image-enabled"
                        onCheckedChange={toggleWelcomerImage}
                    />
                </header>

                <div className="grid min-w-0 xl:grid-cols-[216px_minmax(0,1fr)_278px]">
                    <aside className="order-2 border-t border-border/60 p-4 xl:order-1 xl:border-r xl:border-t-0 sm:p-5">
                        <div className="mb-3 flex items-center justify-between gap-2">
                            <div>
                                <h3 className="text-sm font-semibold">{e("layers")}</h3>
                                <p className="mt-0.5 text-xs text-muted-foreground">{e("layersHint")}</p>
                            </div>
                            <Button
                                type="button"
                                size="icon-sm"
                                variant="outline"
                                aria-label={t("comps.texts.add-text")}
                                title={t("comps.texts.add-text")}
                                onClick={addText}
                            >
                                <Plus />
                            </Button>
                        </div>
                        <div className="space-y-1.5">
                            <LayerRow
                                icon={<ImageIcon />}
                                label={e("background")}
                                selected={selected.type === "background"}
                                onClick={() => setSelected({ type: "background" })}
                            />
                            <LayerRow
                                icon={<UserRound />}
                                label={t("comps.images.user.title")}
                                selected={selected.type === "image" && selected.key === "userImage"}
                                enabled={canvas.userImage.enabled}
                                onToggle={(enabled) => changeImage("userImage", { enabled })}
                                onClick={() => setSelected({ type: "image", key: "userImage" })}
                            />
                            <LayerRow
                                icon={<Building2 />}
                                label={t("comps.images.guild.title")}
                                selected={selected.type === "image" && selected.key === "guildImage"}
                                enabled={canvas.guildImage.enabled}
                                onToggle={(enabled) => changeImage("guildImage", { enabled })}
                                onClick={() => setSelected({ type: "image", key: "guildImage" })}
                            />
                            {canvas.texts.map((text, index) => (
                                <LayerRow
                                    key={`text-layer-${index}`}
                                    icon={<Type />}
                                    label={text.text.trim() || e("untitledText")}
                                    selected={selected.type === "text" && selected.index === index}
                                    onClick={() => setSelected({ type: "text", index })}
                                    onRemove={() => {
                                        deleteTextElement(index);
                                        setSelected({ type: "background" });
                                    }}
                                    removeLabel={page("removeImageText", { number: index + 1 })}
                                />
                            ))}
                        </div>
                        <p className="mt-4 rounded-lg bg-secondary/45 px-3 py-2.5 text-xs leading-relaxed text-muted-foreground">
                            {e("coordinateHint")}
                        </p>
                    </aside>

                    <main className="order-1 min-w-0 p-3 sm:p-5 xl:order-2">
                        <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
                            <div>
                                <h3 className="text-sm font-semibold">{e("preview")}</h3>
                                <p className="mt-0.5 text-xs text-muted-foreground">
                                    {canvas.width} × {canvas.height} px
                                </p>
                            </div>
                            <div className="flex items-center gap-1 rounded-lg border border-border/70 bg-background/60 p-1">
                                <Button
                                    type="button"
                                    size="icon-xs"
                                    variant="ghost"
                                    aria-label={e("zoomOut")}
                                    onClick={() => setZoom((value) => Math.max(0.5, Math.round((value - 0.1) * 10) / 10))}
                                >
                                    <ZoomOut />
                                </Button>
                                <button
                                    type="button"
                                    className="min-w-12 px-1 text-center text-xs tabular-nums text-muted-foreground"
                                    title={e("fit")}
                                    onClick={() => setZoom(1)}
                                >
                                    {Math.round(zoom * 100)}%
                                </button>
                                <Button
                                    type="button"
                                    size="icon-xs"
                                    variant="ghost"
                                    aria-label={e("zoomIn")}
                                    onClick={() => setZoom((value) => Math.min(2, Math.round((value + 0.1) * 10) / 10))}
                                >
                                    <ZoomIn />
                                </Button>
                            </div>
                        </div>
                        <details open className="mb-3 rounded-lg border border-border/60 bg-background/40 px-3 py-2">
                            <summary className="cursor-pointer text-xs font-medium text-muted-foreground">
                                {e("previewData")}
                            </summary>
                            <div className="mt-3 grid gap-3 sm:grid-cols-2">
                                <label className="space-y-1.5">
                                    <span className="text-xs text-muted-foreground">{e("sampleMember")}</span>
                                    <Input
                                        value={memberPreviewName}
                                        onChange={(event) => setPreviewName(event.currentTarget.value)}
                                        className="h-9 rounded-lg bg-background text-sm"
                                    />
                                </label>
                                <label className="space-y-1.5">
                                    <span className="text-xs text-muted-foreground">{e("sampleUsername")}</span>
                                    <Input
                                        value={memberPreviewUsername}
                                        onChange={(event) => setPreviewUsername(event.currentTarget.value)}
                                        className="h-9 rounded-lg bg-background text-sm"
                                    />
                                </label>
                                <label className="space-y-1.5">
                                    <span className="text-xs text-muted-foreground">{e("sampleCount")}</span>
                                    <Input
                                        type="number"
                                        min={0}
                                        value={memberPreviewCount ?? ""}
                                        onChange={(event) => {
                                            if (event.currentTarget.value === "") {
                                                setPreviewCount(null);
                                                return;
                                            }
                                            const value = event.currentTarget.valueAsNumber;
                                            if (Number.isInteger(value) && value >= 0) setPreviewCount(value);
                                        }}
                                        className="h-9 rounded-lg bg-background text-sm"
                                    />
                                </label>
                                <label className="flex min-h-9 cursor-pointer items-center justify-center rounded-lg border border-dashed border-border px-3 text-xs font-medium hover:bg-accent">
                                    {previewAvatarUrl ? e("replaceSampleAvatar") : e("sampleAvatar")}
                                    <input
                                        type="file"
                                        accept="image/*"
                                        className="sr-only"
                                        onChange={(event) => {
                                            const file = event.currentTarget.files?.[0];
                                            if (file?.type.startsWith("image/"))
                                                setPreviewAvatarUrl(URL.createObjectURL(file));
                                            event.currentTarget.value = "";
                                        }}
                                    />
                                </label>
                                <p className="self-center text-xs leading-relaxed text-muted-foreground">
                                    {e("previewOnly")}
                                </p>
                            </div>
                        </details>
                        <CanvasComponent
                            data={canvas}
                            selected={selected}
                            zoom={zoom}
                            previewMemberName={memberPreviewName}
                            previewMemberUsername={memberPreviewUsername}
                            previewGuildCount={memberPreviewCount}
                            previewAvatarUrl={previewAvatarUrl}
                            onSelect={setSelected}
                            onChangeImage={changeImage}
                            onChangeText={(index, nextText) => {
                                const { text, ...properties } = nextText;
                                updateTextElementProperties(index, properties);
                                if (text !== canvas.texts[index]?.text)
                                    updateElementLabel(index, text);
                            }}
                        />
                        <p className="mt-2 text-center text-xs text-muted-foreground">{e("dragHint")}</p>
                    </main>

                    <aside className="order-3 min-w-0 border-t border-border/60 p-4 xl:border-l xl:border-t-0 sm:p-5">
                        {selected.type === "background" && (
                            <div className="space-y-4">
                                <InspectorHeading title={e("background")} description={e("backgroundHint")} />
                                <div className="space-y-2">
                                    <span className="text-xs font-medium text-muted-foreground">{e("backgroundType")}</span>
                                    <Select
                                        value={String(canvas.background.type)}
                                        onValueChange={(value) => updateWelcomerCanvasType(Number(value) as 1 | 2)}
                                    >
                                        <SelectTrigger className="h-9 w-full rounded-lg bg-background/70 text-sm">
                                            <SelectValue />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="1">{t("comps.background.list.transparent.title")}</SelectItem>
                                            <SelectItem value="2">{t("comps.background.list.background.title")}</SelectItem>
                                        </SelectContent>
                                    </Select>
                                </div>
                                {canvas.background.type === 2 && (
                                    <div className="space-y-2">
                                        <label className="flex min-h-10 cursor-pointer items-center justify-center gap-2 rounded-lg border border-dashed border-border bg-background/50 px-3 text-sm font-medium transition-colors hover:bg-accent">
                                            <ImageIcon className="size-4" />
                                            {canvas.background.url ? e("replaceBackground") : page("uploadBackground")}
                                            <input
                                                type="file"
                                                accept="image/*"
                                                className="sr-only"
                                                onChange={(event) => {
                                                    uploadBackground(event.currentTarget.files?.[0]);
                                                    event.currentTarget.value = "";
                                                }}
                                            />
                                        </label>
                                        {canvas.background.url && (
                                            <div className="flex items-center justify-between gap-3 rounded-lg bg-secondary/50 px-3 py-2">
                                                <span className="truncate text-xs text-muted-foreground">{e("backgroundReady")}</span>
                                                <Button
                                                    type="button"
                                                    size="icon-xs"
                                                    variant="ghost"
                                                    aria-label={e("removeBackground")}
                                                    onClick={() => updateWelcomerCanvasType(1)}
                                                >
                                                    <Trash2 />
                                                </Button>
                                            </div>
                                        )}
                                    </div>
                                )}
                                <div className="grid grid-cols-2 gap-2.5">
                                    <NumberField
                                        label={e("canvasWidth")}
                                        value={canvas.width}
                                        min={1}
                                        max={1000}
                                        onChange={updateCanvasWidth}
                                    />
                                    <NumberField
                                        label={e("canvasHeight")}
                                        value={canvas.height}
                                        min={1}
                                        max={1000}
                                        onChange={updateCanvasHeight}
                                    />
                                </div>
                                <p className="text-xs leading-relaxed text-muted-foreground">{e("backgroundScaleHint")}</p>
                            </div>
                        )}

                        {selected.type === "image" && selectedImage && selectedImageKey && (
                            <div className="space-y-4">
                                <div className="flex items-start justify-between gap-3">
                                    <InspectorHeading
                                        title={selectedImageKey === "userImage" ? t("comps.images.user.title") : t("comps.images.guild.title")}
                                        description={selectedImageKey === "userImage" ? t("comps.images.user.description") : t("comps.images.guild.description")}
                                    />
                                    <Switch
                                        checked={selectedImage.enabled}
                                        aria-label={e("layerVisibility")}
                                        onCheckedChange={(enabled) => changeImage(selectedImageKey, { enabled })}
                                    />
                                </div>
                                <div className="grid grid-cols-2 gap-2.5">
                                    <NumberField label={e("xPosition")} value={selectedImage.x} max={canvas.width} onChange={(x) => changeImage(selectedImageKey, { x })} />
                                    <NumberField label={e("yPosition")} value={selectedImage.y} max={canvas.height} onChange={(y) => changeImage(selectedImageKey, { y })} />
                                    <NumberField label={e("width")} value={selectedImage.width} min={1} max={1000} onChange={(width) => changeImage(selectedImageKey, { width })} />
                                    <NumberField label={e("height")} value={selectedImage.height} min={1} max={1000} onChange={(height) => changeImage(selectedImageKey, { height })} />
                                    <NumberField label={e("cornerRadius")} value={selectedImage.radius} max={100} onChange={(radius) => changeImage(selectedImageKey, { radius })} />
                                </div>
                                <p className="text-xs leading-relaxed text-muted-foreground">{e("radiusHint")}</p>
                            </div>
                        )}

                        {selected.type === "text" && selectedText && (
                            <div className="space-y-4">
                                <InspectorHeading title={e("textLayer", { number: selected.index + 1 })} description={e("textHint")} />
                                <label className="block space-y-1.5">
                                    <span className="text-xs font-medium text-muted-foreground">{t("comps.texts.label")}</span>
                                    <Input
                                        value={selectedText.text}
                                        onChange={(event) => updateElementLabel(selected.index, event.currentTarget.value)}
                                        className="h-9 rounded-lg bg-background/70 text-sm"
                                    />
                                </label>
                                <div className="grid grid-cols-2 gap-2.5">
                                    <NumberField label={e("xPosition")} value={selectedText.x} max={canvas.width} onChange={(x) => updateTextElementProperties(selected.index, { x })} />
                                    <NumberField label={e("yPosition")} value={selectedText.y} max={canvas.height} onChange={(y) => updateTextElementProperties(selected.index, { y })} />
                                    <NumberField label={t("comps.texts.width")} value={selectedText.width} min={1} max={1000} onChange={(width) => updateTextElementProperties(selected.index, { width })} />
                                    <NumberField label={e("fontSize")} value={selectedText.fontSize} min={1} max={500} onChange={(fontSize) => updateTextElementProperties(selected.index, { fontSize })} />
                                </div>
                                <div className="grid grid-cols-[1fr_auto] items-end gap-3">
                                    <div className="space-y-1.5">
                                        <span className="text-xs font-medium text-muted-foreground">{t("comps.texts.aligns.label")}</span>
                                        <Select
                                            value={selectedText.align}
                                            onValueChange={(align) => updateTextElementProperties(selected.index, { align: align as "left" | "center" | "right" })}
                                        >
                                            <SelectTrigger className="h-9 w-full rounded-lg bg-background/70 text-sm"><SelectValue /></SelectTrigger>
                                            <SelectContent>
                                                {(["left", "center", "right"] as const).map((align) => (
                                                    <SelectItem key={align} value={align}>{t(`comps.texts.aligns.${align}.title`)}</SelectItem>
                                                ))}
                                            </SelectContent>
                                        </Select>
                                    </div>
                                    <label className="flex h-9 items-center gap-2 rounded-lg border border-border/70 px-2.5 text-xs">
                                        <input
                                            type="color"
                                            value={/^#[0-9a-f]{6}$/i.test(selectedText.color) ? selectedText.color : "#ffffff"}
                                            onChange={(event) => updateTextElementProperties(selected.index, { color: event.currentTarget.value })}
                                            className="size-5 cursor-pointer rounded border-0 bg-transparent p-0"
                                            aria-label={t("comps.texts.color")}
                                        />
                                        <span>{selectedText.color.toUpperCase()}</span>
                                    </label>
                                </div>
                                <div className="flex items-center justify-between gap-3 rounded-lg bg-secondary/40 px-3 py-2.5">
                                    <div>
                                        <p className="text-xs font-medium">{t("comps.texts.wrap")}</p>
                                        <p className="mt-0.5 text-xs text-muted-foreground">{t("comps.texts.wrapDesc")}</p>
                                    </div>
                                    <Switch
                                        checked={selectedText.wrap}
                                        aria-label={t("comps.texts.wrap")}
                                        onCheckedChange={(wrap) => updateTextElementProperties(selected.index, { wrap })}
                                    />
                                </div>
                                <Button
                                    type="button"
                                    variant="destructive"
                                    size="sm"
                                    className="w-full justify-center"
                                    onClick={() => {
                                        deleteTextElement(selected.index);
                                        setSelected({ type: "background" });
                                    }}
                                >
                                    <Trash2 />
                                    {e("deleteText")}
                                </Button>
                            </div>
                        )}
                    </aside>
                </div>
            </section>

            <section className="rounded-2xl border border-border/70 bg-card p-4 sm:p-5">
                <WelcomerImageSettings />
            </section>
        </div>
    );
}

function LayerRow({
    icon,
    label,
    selected,
    enabled,
    onToggle,
    onClick,
    onRemove,
    removeLabel,
}: {
    icon: ReactNode;
    label: string;
    selected: boolean;
    enabled?: boolean;
    onToggle?: (enabled: boolean) => void;
    onClick: () => void;
    onRemove?: () => void;
    removeLabel?: string;
}) {
    const e = useTranslations("dashboard.welcomer.image.editor");
    return (
        <div
            className={`group flex min-w-0 items-center gap-1 rounded-lg border px-1.5 py-1 transition-colors ${
                selected
                    ? "border-primary/45 bg-primary/10"
                    : "border-transparent hover:bg-secondary/55"
            }`}
        >
            <button
                type="button"
                onClick={onClick}
                className="flex min-w-0 flex-1 items-center gap-2.5 px-1.5 py-1.5 text-start"
                aria-current={selected ? "true" : undefined}
                title={label}
            >
                <span className={`grid size-7 shrink-0 place-items-center rounded-md ${selected ? "bg-primary/15 text-primary" : "bg-secondary text-muted-foreground"}`}>
                    <span className="[&_svg]:size-4">{icon}</span>
                </span>
                <span className="truncate text-xs font-medium">{label}</span>
            </button>
            {onToggle && (
                <Switch
                    checked={Boolean(enabled)}
                    aria-label={e("layerVisibility")}
                    onCheckedChange={onToggle}
                    className="scale-75"
                />
            )}
            {onRemove && (
                <Button
                    type="button"
                    size="icon-xs"
                    variant="ghost"
                    aria-label={removeLabel}
                    title={removeLabel}
                    onClick={onRemove}
                >
                    <Trash2 />
                </Button>
            )}
        </div>
    );
}
