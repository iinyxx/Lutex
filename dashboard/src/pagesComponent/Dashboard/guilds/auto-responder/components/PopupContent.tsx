"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { Plus, Trash2, X } from "lucide-react";
import axios from "axios";
import API from "@axios/api";
import useGuildStore from "@store/guild/guildStore";
import useGuildEmbedStore from "@store/database/guilds/embeds/guildsEmbedsStore";
import useGuildResponderStore, {
    defaultResponder,
    type Responder,
} from "@store/database/guilds/auto-responder/ResponderStore";
import EmbedSelector from "./EmbedSelector";
import ChannelsDropdown from "@/components/ui/dropdowns/discord/ChannelsDropdown";
import RolesDropdown from "@/components/ui/dropdowns/discord/RolesDropdown";
import { Button } from "@/components/ui/button";
import { DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";

export default function ResponderPopup({
    responderId,
    handleClose,
}: {
    responderId: string | null;
    handleClose: () => void;
}) {
    const t = useTranslations("dashboard.auto-responders.builder");
    const errors = useTranslations(
        "dashboard.auto-responders.popup-content.errors",
    );
    const guild = useGuildStore((state) => state.guild);
    const { responders, commitResponder } = useGuildResponderStore();
    const { embeds, status: embedStatus } = useGuildEmbedStore();
    const [draft, setDraft] = useState<Responder>(() =>
        structuredClone(
            responders.find((item) => item.id === responderId) ??
                defaultResponder,
        ),
    );
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState("");
    function change<K extends keyof Responder>(key: K, value: Responder[K]) {
        setDraft((previous) => ({ ...previous, [key]: value }));
    }
    function updateResponse(
        index: number,
        changes: Partial<Responder["responds"][number]>,
    ) {
        setDraft((previous) => ({
            ...previous,
            responds: previous.responds.map((response, i) =>
                i === index ? { ...response, ...changes } : response,
            ),
        }));
    }
    function toggleItem(key: "channels" | "roles", id: string) {
        setDraft((previous) => ({
            ...previous,
            [key]: previous[key].includes(id)
                ? previous[key].filter((value) => value !== id)
                : [...previous[key], id],
        }));
    }
    async function save() {
        if (saving || !guild?.id) return;
        if (
            embedStatus === "loaded" &&
            draft.responds.some(
                (response) =>
                    response.type === 1 &&
                    response.embed &&
                    !embeds.some((embed) => embed.id === response.embed),
            )
        ) {
            setError(t("embedUnavailable"));
            return;
        }
        if (
            (draft.deleteCmd && draft.deleteCmdTime < 1) ||
            (draft.deleteAfter && draft.deleteAfterTime < 1)
        ) {
            setError(t("invalidTime"));
            return;
        }
        if (
            !draft.trigger.trim() ||
            draft.responds.length === 0 ||
            draft.responds.some((item) =>
                item.type === 0 ? !item.content.trim() : !item.embed,
            )
        ) {
            setError(t("required"));
            return;
        }
        setSaving(true);
        setError("");
        try {
            const response = await API.patch(
                `/guild/${guild.id}/auto-responder`,
                { responder: draft },
            );
            const id =
                response.data?.id ??
                (draft.id !== "newResponder" ? draft.id : undefined);
            if (!id) throw new Error("Missing responder ID");
            commitResponder({ ...draft, id });
            handleClose();
        } catch (err) {
            const message = axios.isAxiosError(err)
                ? err.response?.data?.errors
                : undefined;
            const errorKeys: Record<string, string> = {
                "trigger must be between 1-100 characters": "triggerLength",
                "you can not have more than 20 random responses":
                    "tooManyResponses",
                "invalid response type": "invalidResponseType",
                "you can not have empty responses!": "emptyResponses",
                "respond length must not exceed 2000 characters, or you used invalid embeds":
                    "responseLengthExceeded",
                "invalid channel states": "invalidChannelStates",
                "channels and roles must not exceed 50 id":
                    "channelsRolesLimit",
                "delete time must be between 0-60": "deleteTimeLimit",
                "invalid respond types": "invalidRespondTypes",
            };
            setError(
                typeof message === "string" && errorKeys[message]
                    ? errors(errorKeys[message])
                    : t("saveError"),
            );
        } finally {
            setSaving(false);
        }
    }
    return (
        <div className="flex max-h-[78dvh] flex-col">
            <div className="flex shrink-0 items-start justify-between gap-4 pb-5">
                <div className="min-w-0 space-y-1">
                    <DialogTitle className="text-lg font-semibold">
                        {t(responderId ? "editTitle" : "createTitle")}
                    </DialogTitle>
                    <DialogDescription>{t("description")}</DialogDescription>
                </div>
                <Button
                    type="button"
                    variant="ghost"
                    size="icon-sm"
                    disabled={saving}
                    aria-label={t("cancel")}
                    onClick={handleClose}
                >
                    <X />
                </Button>
            </div>
            <div className="min-h-0 flex-1 space-y-6 overflow-y-auto overscroll-contain pe-1">
                <section className="space-y-3">
                    <div>
                        <h2 className="text-sm font-semibold text-foreground">
                            {t("whenTitle")}
                        </h2>
                        <p className="mt-1 text-sm text-muted-foreground">
                            {t("whenDescription")}
                        </p>
                    </div>
                    <div className="grid gap-3 sm:grid-cols-[minmax(0,1fr)_11rem]">
                        <div className="space-y-2">
                            <label
                                htmlFor="responder-trigger"
                                className="text-sm font-medium"
                            >
                                {t("trigger")}
                            </label>
                            <Input
                                id="responder-trigger"
                                value={draft.trigger}
                                maxLength={100}
                                onChange={(event) =>
                                    change("trigger", event.target.value)
                                }
                                placeholder={t("triggerPlaceholder")}
                                className="rounded-lg"
                            />
                        </div>
                        <div className="space-y-2">
                            <label
                                htmlFor="responder-match"
                                className="text-sm font-medium"
                            >
                                {t("match")}
                            </label>
                            <Select
                                value={String(draft.triggerType)}
                                onValueChange={(value) =>
                                    change(
                                        "triggerType",
                                        Number(value) as 1 | 2,
                                    )
                                }
                            >
                                <SelectTrigger
                                    id="responder-match"
                                    className="w-full rounded-lg"
                                >
                                    <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="1">
                                        {t("exact")}
                                    </SelectItem>
                                    <SelectItem value="2">
                                        {t("contains")}
                                    </SelectItem>
                                </SelectContent>
                            </Select>
                        </div>
                    </div>
                </section>
                <section className="space-y-3">
                    <div>
                        <h2 className="text-sm font-semibold text-foreground">
                            {t("responsesTitle")}
                        </h2>
                        <p className="mt-1 text-sm text-muted-foreground">
                            {t("responsesDescription")}
                        </p>
                    </div>
                    {draft.responds.map((response, index) => (
                        <div
                            key={index}
                            className="overflow-hidden rounded-xl border border-border/60 bg-card"
                        >
                            <div className="flex items-center gap-2">
                                <fieldset className="flex min-w-0 flex-1 items-center gap-1 p-1.5">
                                    <legend className="sr-only">
                                        {t("responseType", {
                                            number: index + 1,
                                        })}
                                    </legend>
                                    {[
                                        { type: 0 as const, label: t("text") },
                                        { type: 1 as const, label: t("embed") },
                                    ].map((option) => (
                                        <label
                                            key={option.type}
                                            className="cursor-pointer"
                                        >
                                            <input
                                                type="radio"
                                                name={`response-type-${index}`}
                                                value={option.type}
                                                checked={
                                                    response.type ===
                                                    option.type
                                                }
                                                onChange={() =>
                                                    updateResponse(index, {
                                                        type: option.type,
                                                    })
                                                }
                                                className="peer sr-only"
                                            />
                                            <span className="inline-flex min-h-8 items-center rounded-lg px-3 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground peer-checked:bg-secondary peer-checked:text-foreground peer-focus-visible:outline-2 peer-focus-visible:outline-ring">
                                                {option.label}
                                            </span>
                                        </label>
                                    ))}
                                </fieldset>
                                {draft.responds.length > 1 && (
                                    <span className="text-xs text-muted-foreground">
                                        {t("responseNumber", {
                                            number: index + 1,
                                        })}
                                    </span>
                                )}
                                {draft.responds.length > 1 && (
                                    <Button
                                        type="button"
                                        variant="ghost"
                                        size="icon-sm"
                                        className="me-1.5 text-muted-foreground hover:text-destructive"
                                        aria-label={t("removeResponse", {
                                            number: index + 1,
                                        })}
                                        onClick={() =>
                                            change(
                                                "responds",
                                                draft.responds.filter(
                                                    (_, i) => i !== index,
                                                ),
                                            )
                                        }
                                    >
                                        <Trash2 />
                                    </Button>
                                )}
                            </div>
                            <div className="px-3 pb-3 sm:px-4 sm:pb-4">
                                {response.type === 0 ? (
                                    <textarea
                                        aria-label={t("responseNumber", {
                                            number: index + 1,
                                        })}
                                        value={response.content}
                                        maxLength={2000}
                                        placeholder={t("responsePlaceholder")}
                                        onChange={(event) =>
                                            updateResponse(index, {
                                                content: event.target.value,
                                            })
                                        }
                                        className="min-h-24 w-full resize-y rounded-lg border border-input bg-background p-3 text-sm text-foreground outline-none placeholder:text-muted-foreground focus-visible:ring-2 focus-visible:ring-ring/50"
                                    />
                                ) : (
                                    <EmbedSelector
                                        value={response.embed}
                                        onChange={(value) =>
                                            updateResponse(index, {
                                                embed: value,
                                            })
                                        }
                                    />
                                )}
                            </div>
                        </div>
                    ))}
                    <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        disabled={draft.responds.length >= 20}
                        onClick={() =>
                            change("responds", [
                                ...draft.responds,
                                { type: 0, content: "", embed: "" },
                            ])
                        }
                    >
                        <Plus />
                        {t("addResponse")}
                    </Button>
                </section>
                <section className="space-y-3">
                    <div>
                        <h2 className="text-sm font-semibold text-foreground">
                            {t("deliveryTitle")}
                        </h2>
                        <p className="mt-1 text-sm text-muted-foreground">
                            {t("deliveryDescription")}
                        </p>
                    </div>
                    <Select
                        value={String(draft.respondType)}
                        onValueChange={(value) =>
                            change(
                                "respondType",
                                Number(value) as 1 | 2 | 3 | 4,
                            )
                        }
                    >
                        <SelectTrigger
                            aria-label={t("deliveryTitle")}
                            className="w-full rounded-lg"
                        >
                            <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="1">
                                {t("replyDefault")}
                            </SelectItem>
                            <SelectItem value="2">
                                {t("replyMentions")}
                            </SelectItem>
                            <SelectItem value="3">
                                {t("channelMessage")}
                            </SelectItem>
                            <SelectItem value="4">
                                {t("directMessage")}
                            </SelectItem>
                        </SelectContent>
                    </Select>
                </section>
                <details className="group rounded-xl border border-border/60 px-4 py-3">
                    <summary className="cursor-pointer text-sm font-semibold text-foreground">
                        {t("advanced")}
                    </summary>
                    <div className="space-y-5 pt-4">
                        <p className="text-sm text-muted-foreground">
                            {t("filtersHint")}
                        </p>
                        <div className="space-y-2">
                            <h3 className="text-sm font-medium">
                                {t("channels")}
                            </h3>
                            <Select
                                value={draft.channelsState}
                                onValueChange={(value) =>
                                    change(
                                        "channelsState",
                                        value as "enabled" | "disabled",
                                    )
                                }
                            >
                                <SelectTrigger
                                    aria-label={t("channels")}
                                    className="w-full rounded-lg"
                                >
                                    <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="disabled">
                                        {t("onlySelected")}
                                    </SelectItem>
                                    <SelectItem value="enabled">
                                        {t("exceptSelected")}
                                    </SelectItem>
                                </SelectContent>
                            </Select>
                            <ChannelsDropdown
                                selectedChannels={draft.channels}
                                channelsChanged={(channel) =>
                                    toggleItem("channels", channel.id)
                                }
                                channelTypes={["text", "announcement"]}
                            />
                        </div>
                        <div className="space-y-2">
                            <h3 className="text-sm font-medium">
                                {t("roles")}
                            </h3>
                            <Select
                                value={draft.rolesState}
                                onValueChange={(value) =>
                                    change(
                                        "rolesState",
                                        value as "enabled" | "disabled",
                                    )
                                }
                            >
                                <SelectTrigger
                                    aria-label={t("roles")}
                                    className="w-full rounded-lg"
                                >
                                    <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="disabled">
                                        {t("onlySelected")}
                                    </SelectItem>
                                    <SelectItem value="enabled">
                                        {t("exceptSelected")}
                                    </SelectItem>
                                </SelectContent>
                            </Select>
                            <RolesDropdown
                                selectedRoles={draft.roles}
                                rolesChanged={(role) =>
                                    toggleItem("roles", role.id)
                                }
                            />
                        </div>
                        {[
                            {
                                key: "deleteCmd" as const,
                                time: "deleteCmdTime" as const,
                                label: "deleteTrigger" as const,
                            },
                            {
                                key: "deleteAfter" as const,
                                time: "deleteAfterTime" as const,
                                label: "deleteResponse" as const,
                            },
                        ].map(({ key, time, label }) => (
                            <div key={key} className="space-y-2">
                                <div className="flex items-center justify-between gap-3">
                                    <label
                                        htmlFor={`responder-${key}`}
                                        className="text-sm font-medium"
                                    >
                                        {t(label)}
                                    </label>
                                    <Switch
                                        id={`responder-${key}`}
                                        checked={draft[key]}
                                        onCheckedChange={(value) =>
                                            setDraft((previous) => ({
                                                ...previous,
                                                [key]: value,
                                                [time]:
                                                    value && !previous[time]
                                                        ? 5
                                                        : previous[time],
                                            }))
                                        }
                                    />
                                </div>
                                {draft[key] && (
                                    <div className="flex items-center gap-2">
                                        <Input
                                            type="number"
                                            min={1}
                                            max={60}
                                            value={draft[time]}
                                            aria-label={t("secondsFor", {
                                                setting: t(label),
                                            })}
                                            onChange={(event) =>
                                                change(
                                                    time,
                                                    Math.min(
                                                        60,
                                                        Math.max(
                                                            0,
                                                            Number(
                                                                event.target
                                                                    .value,
                                                            ) || 0,
                                                        ),
                                                    ),
                                                )
                                            }
                                            className="h-9 w-24 rounded-lg"
                                        />
                                        <span className="text-sm text-muted-foreground">
                                            {t("seconds")}
                                        </span>
                                    </div>
                                )}
                            </div>
                        ))}
                    </div>
                </details>
                {error && (
                    <p role="alert" className="text-sm text-destructive">
                        {error}
                    </p>
                )}
            </div>
            <div className="flex shrink-0 justify-end gap-2 pt-5">
                <Button
                    type="button"
                    variant="ghost"
                    disabled={saving}
                    onClick={handleClose}
                >
                    {t("cancel")}
                </Button>
                <Button type="button" disabled={saving} onClick={save}>
                    {saving ? t("saving") : t("save")}
                </Button>
            </div>
        </div>
    );
}
