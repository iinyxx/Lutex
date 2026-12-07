import { create } from "zustand";
import API from "@axios/api";
import axios, { AxiosError } from "axios";
import { useTranslations } from "next-intl";
import useNotificationsStore from "@/global/store/ui/NotificationsStore";
import _ from "lodash";

// interface ErrorResponse {
//     ok: boolean;
//     errors: string;
// }

export interface LogOption {
    type: string;
    color: string;
    enabled: boolean;
    channel: string | null;
    executor?: boolean;
    channels?: string[];
    roles?: string[];
    channelsState?: "enabled" | "disabled";
    rolesState?: "enabled" | "disabled";
}

interface LogsState {
    editorGuildId: string | null;
    logs: LogOption[];
    initialLogs: LogOption[];
    status: "loading" | "loaded" | "error" | "forbidden";
    error: string | null;
    isSaving: boolean;
    setQueryLogs: (guildId: string, data: LogOption[]) => void;
    hasDataChanged: () => boolean;
    resetData: () => void;
    toggleLog: (type: string) => void;
    updateLogChannel: (type: string, channel: string) => void;
    updateColor: (type: string, color: string) => void;
    toggleChannelsState: (type: string) => void;
    toggleRolesState: (type: string) => void;
    updateChannels: (type: string, channel: string) => void;
    updateRoles: (type: string, role: string) => void;
    toggleExecutor: (type: string) => void;
    saveChanges: (t: ReturnType<typeof useTranslations>) => void;
}

const useGuildLogsStore = create<LogsState>((set, get) => {
    const setQueryLogs = (guildId: string, data: LogOption[]) => {
        const current = get();
        if (
            current.editorGuildId === guildId &&
            JSON.stringify(current.logs) !== JSON.stringify(current.initialLogs)
        )
            return;
        const logs = data ?? [];
        set({
            editorGuildId: guildId,
            logs,
            initialLogs: logs,
            isSaving:
                current.editorGuildId === guildId ? current.isSaving : false,
            status: "loaded",
            error: null,
        });
    };

    const hasDataChanged = () => {
        const { logs, initialLogs } = get();
        return !_.isEqual(logs, initialLogs);
    };

    const resetData = () => {
        const { initialLogs } = get();
        set({ logs: _.cloneDeep(initialLogs) });
    };

    const toggleLog = (type: string) => {
        set((state) => {
            const existingIndex = state.logs.findIndex(
                (log) => log.type === type,
            );

            if (existingIndex !== -1) {
                const updatedLogs = [...state.logs];
                updatedLogs[existingIndex] = {
                    ...updatedLogs[existingIndex],
                    enabled: !updatedLogs[existingIndex].enabled,
                };

                return {
                    logs: updatedLogs,
                };
            } else return state;
        });
    };

    const toggleExecutor = (type: string) => {
        set((state) => {
            const existingIndex = state.logs.findIndex(
                (log) => log.type === type,
            );

            if (existingIndex !== -1) {
                const updatedLogs = [...state.logs];
                updatedLogs[existingIndex] = {
                    ...updatedLogs[existingIndex],
                    executor: !updatedLogs[existingIndex].executor,
                };

                return {
                    logs: updatedLogs,
                };
            } else return state;
        });
    };

    const updateLogChannel = (type: string, channel: string) => {
        set((state) => {
            const existingIndex = state.logs.findIndex(
                (log) => log.type === type,
            );
            if (existingIndex !== -1) {
                const updatedLogs = [...state.logs];

                updatedLogs[existingIndex] = {
                    ...updatedLogs[existingIndex],
                    channel:
                        state.logs[existingIndex].channel === channel
                            ? null
                            : channel,
                };
                return {
                    logs: updatedLogs,
                };
            } else return state;
        });
    };

    const updateColor = (type: string, color: string) => {
        set((state) => {
            const existingIndex = state.logs.findIndex(
                (log) => log.type === type,
            );
            if (existingIndex !== -1) {
                const updatedLogs = [...state.logs];

                updatedLogs[existingIndex] = {
                    ...updatedLogs[existingIndex],
                    color: color,
                };
                return {
                    logs: updatedLogs,
                };
            } else return state;
        });
    };

    const toggleChannelsState = (type: string) => {
        set((state) => {
            const existingIndex = state.logs.findIndex(
                (log) => log.type === type,
            );
            if (existingIndex !== -1) {
                const updatedLogs = [...state.logs];

                updatedLogs[existingIndex] = {
                    ...updatedLogs[existingIndex],
                    channelsState:
                        state.logs[existingIndex].channelsState === "enabled"
                            ? "disabled"
                            : "enabled",
                };
                return {
                    logs: updatedLogs,
                };
            } else return state;
        });
    };

    const toggleRolesState = (type: string) => {
        set((state) => {
            const existingIndex = state.logs.findIndex(
                (log) => log.type === type,
            );
            if (existingIndex !== -1) {
                const updatedLogs = [...state.logs];

                updatedLogs[existingIndex] = {
                    ...updatedLogs[existingIndex],
                    rolesState:
                        state.logs[existingIndex].rolesState === "enabled"
                            ? "disabled"
                            : "enabled",
                };
                return {
                    logs: updatedLogs,
                };
            } else return state;
        });
    };

    const updateChannels = (type: string, channel: string) => {
        set((state) => {
            const existingIndex = state.logs.findIndex(
                (log) => log.type === type,
            );

            if (existingIndex !== -1) {
                const updatedLogs = [...state.logs];
                const existingChannels =
                    updatedLogs[existingIndex].channels ?? [];
                const newChannels = existingChannels.filter(
                    (ch) => ch !== channel,
                );

                if (
                    newChannels.length === existingChannels.length &&
                    newChannels.length < 50
                ) {
                    newChannels.push(channel);
                }
                updatedLogs[existingIndex] = {
                    ...updatedLogs[existingIndex],
                    channels: newChannels,
                };

                return {
                    logs: updatedLogs,
                };
            } else return state;
        });
    };

    const updateRoles = (type: string, channel: string) => {
        set((state) => {
            const existingIndex = state.logs.findIndex(
                (log) => log.type === type,
            );

            if (existingIndex !== -1) {
                const updatedLogs = [...state.logs];
                const existingRoles = updatedLogs[existingIndex].roles ?? [];

                const newRoles = existingRoles.filter((ch) => ch !== channel);

                if (
                    newRoles.length === existingRoles.length &&
                    newRoles.length < 50
                ) {
                    newRoles.push(channel);
                }

                updatedLogs[existingIndex] = {
                    ...updatedLogs[existingIndex],
                    roles: newRoles,
                };

                return {
                    logs: updatedLogs,
                };
            } else return state;
        });
    };

    const saveChanges = async (t: ReturnType<typeof useTranslations>) => {
        const guildId = get().editorGuildId;
        const guild = guildId ? { id: guildId } : null;
        if (!guild?.id) {
            return;
        }
        const { addNotifications } = useNotificationsStore.getState();
        const { logs, initialLogs } = get();

        const changedData = logs.filter((cmd) => {
            const foundLog = initialLogs.find((icmd) => cmd.type === icmd.type);
            if (!foundLog) return false;
            return JSON.stringify(cmd) !== JSON.stringify(foundLog);
        });
        set({ isSaving: true });
        try {
            const payload = {
                logs: changedData,
            };
            const response = await API.patch(
                `/guild/${guild.id}/audit-logs`,
                payload,
            );
            if (get().editorGuildId !== guild.id) return;

            if (response.status === 200) {
                set({ initialLogs: logs, isSaving: false });
                addNotifications({
                    type: "success",
                    time: 3000,
                    title: t("success.saved.title"),
                    message: t("success.saved.message"),
                });
            }
        } catch {
            addNotifications({
                type: "failed",
                time: 3000,
                title: t("failed.unknown.title"),
                message: t("failed.unknown.message"),
            });
        }
    };

    return {
        editorGuildId: null,
        logs: [],
        initialLogs: [],
        status: "loading",
        error: null,
        isSaving: false,
        setQueryLogs,
        hasDataChanged,
        resetData,
        toggleLog,
        updateLogChannel,
        updateColor,
        toggleChannelsState,
        toggleRolesState,
        updateChannels,
        updateRoles,
        toggleExecutor,
        saveChanges,
    };
});

export default useGuildLogsStore;
