"use client";

import { useEffect, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import axios, { type AxiosError } from "axios";
import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";
import useGuildCommandsStore from "@/global/store/database/guilds/commands/commandsStore";
import useGuildStore from "@store/guild/guildStore";
import useNotificationsStore from "@/global/store/ui/NotificationsStore";
import LoadingCommands from "./components/LoadingUi";
import CommandsPreview from "./components/CommandsPreview";
import UnsavedChanges from "@ui/UnsavedChanges";
import ErrorPreview from "@/components/utilities/errorPreview";
import {
    apiErrorResponseSchema,
    type GuildCommand,
    type GuildCommandsPatchRequest,
} from "@lutex/contracts/guild-commands";
import {
    fetchGuildCommands,
    guildCommandsQueryKey,
    saveGuildCommands,
} from "@functions_api/queries/guildCommands";

export default function CommandsPage() {
    const t = useTranslations("dashboard.commandsPage");
    const queryClient = useQueryClient();
    const guildId = useGuildStore((state) => state.guild?.id);
    const editorGuildId = useGuildCommandsStore((state) => state.editorGuildId);
    const commands = useGuildCommandsStore((state) => state.commands);
    const setQueryCommands = useGuildCommandsStore(
        (state) => state.setQueryCommands,
    );
    const hasDataChanged = useGuildCommandsStore(
        (state) => state.hasDataChanged,
    );
    const resetData = useGuildCommandsStore((state) => state.resetData);
    const [selectedTab, setSelectedTab] = useState("all");

    const queryKey = guildId
        ? guildCommandsQueryKey(guildId)
        : (["guild", "unselected", "commands"] as const);
    const commandsQuery = useQuery({
        queryKey,
        enabled: Boolean(guildId),
        queryFn: async () => {
            if (!guildId) throw new Error("Guild is unavailable");
            return fetchGuildCommands(guildId);
        },
    });

    useEffect(() => {
        if (guildId && commandsQuery.data) {
            setQueryCommands(guildId, commandsQuery.data);
        }
    }, [guildId, commandsQuery.data, setQueryCommands]);

    const saveMutation = useMutation({
        mutationFn: async (targetGuildId: string): Promise<GuildCommand[]> => {
            const { commands: draft, initialCommands } =
                useGuildCommandsStore.getState();
            const changedCommands = draft.filter((command) => {
                const initial = initialCommands.find(
                    (item) => item.name === command.name,
                );
                return (
                    initial &&
                    JSON.stringify(initial) !== JSON.stringify(command)
                );
            });
            const payload: GuildCommandsPatchRequest = {
                commands: changedCommands.map(
                    ({
                        name,
                        shortcuts,
                        enabled,
                        roles,
                        channels,
                        rolesState,
                        channelsState,
                        autodelete,
                        deletetime,
                        deleteafter,
                        cmddeleteafter,
                    }) => ({
                        name,
                        shortcuts,
                        enabled,
                        roles,
                        channels,
                        rolesState,
                        channelsState,
                        autodelete,
                        deletetime,
                        deleteafter,
                        cmddeleteafter,
                    }),
                ),
            };
            await saveGuildCommands(targetGuildId, payload);
            return draft;
        },
        onSuccess: (savedCommands, targetGuildId) => {
            useGuildCommandsStore
                .getState()
                .acceptSavedCommands(targetGuildId, savedCommands);
            queryClient.setQueryData(
                guildCommandsQueryKey(targetGuildId),
                savedCommands,
            );
            useNotificationsStore.getState().addNotifications({
                type: "success",
                time: 3500,
                message: t("toast_saving.success.updated.message"),
                title: t("toast_saving.success.updated.title"),
            });
        },
        onError: (error) => {
            const axiosError = error as AxiosError;
            const parsedError = apiErrorResponseSchema.safeParse(
                axiosError.response?.data,
            );
            const errorMessage = parsedError.success
                ? parsedError.data.errors
                : "";

            if (axiosError.response?.status === 400) {
                const translations: Record<string, string> = {
                    "roles and channels must be less than 50": "roles_channels",
                    "shortcuts length exceeded": "shortcuts_length",
                    "duplicated shortcut found": "duplicate_shortcut",
                    "shortcuts string length must not exceed the command name length":
                        "shortcut_string_length",
                    "deletion time must be between 1-60 seconds":
                        "deletion_time_range",
                    "unknown cmd found": "unknown_cmd",
                };
                const key = translations[errorMessage] ?? "unknown";
                useNotificationsStore.getState().addNotifications({
                    type: "failed",
                    time: 3500,
                    message: t(`toast_saving.failed.${key}.title`),
                    title: t(`toast_saving.failed.${key}.message`),
                });
                return;
            }

            useNotificationsStore.getState().addNotifications({
                type: "failed",
                time: 3500,
                message: t("toast_saving.failed.unknown.message"),
                title: t("toast_saving.failed.unknown.title"),
            });
        },
    });

    const queryError = commandsQuery.error;
    if (
        commandsQuery.isError &&
        axios.isAxiosError(queryError) &&
        queryError.response?.status === 403
    ) {
        return <ErrorPreview type="Forbidden" />;
    }
    if (
        commandsQuery.isPending ||
        (commandsQuery.isSuccess && editorGuildId !== guildId)
    ) {
        return <LoadingCommands />;
    }
    if (commandsQuery.isError)
        return (
            <div role="alert" className="rounded-xl bg-card p-6">
                <p className="text-foreground">{t("loadError")}</p>
                <Button
                    variant="outline"
                    className="mt-4"
                    onClick={() => commandsQuery.refetch()}
                >
                    {t("retry")}
                </Button>
            </div>
        );
    const categories = ["all", ...new Set(commands.map((cmd) => cmd.category))];
    const activeCategory = categories.includes(selectedTab)
        ? selectedTab
        : "all";
    return (
        <div className="relative w-full pb-24">
            <CommandsPreview
                currentTab={{ id: activeCategory, label: activeCategory }}
                categories={categories}
                onCategoryChange={setSelectedTab}
            />
            <UnsavedChanges
                show={hasDataChanged()}
                loading={saveMutation.isPending}
                handleReset={resetData}
                handleSave={() => {
                    if (guildId) saveMutation.mutate(guildId);
                }}
            />
        </div>
    );
}
