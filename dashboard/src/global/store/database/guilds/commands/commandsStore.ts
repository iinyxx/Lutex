import { create } from "zustand";
import { useTranslations } from "next-intl";
import useNotificationsStore from "@/global/store/ui/NotificationsStore";
import type { GuildCommand } from "@lutex/contracts/guild-commands";

interface CommandsState {
    editorGuildId: string | null;
    commands: GuildCommand[];
    initialCommands: GuildCommand[];
    setQueryCommands: (guildId: string, commands: GuildCommand[]) => void;
    acceptSavedCommands: (guildId: string, commands: GuildCommand[]) => void;
    hasDataChanged: () => boolean;
    resetData: () => void;
    removeShortcut: (
        name: string,
        shortcut: string,
        t: ReturnType<typeof useTranslations>,
    ) => boolean;
    addShortcut: (
        name: string,
        shortcut: string,
        t: ReturnType<typeof useTranslations>,
    ) => boolean;
    toggleCommand: (name: string) => void;
    toggleChannelState: (name: string) => void;
    toggleRolesState: (name: string) => void;
    addChannels: (
        name: string,
        id: string,
        t: ReturnType<typeof useTranslations>,
    ) => void;
    addRoles: (
        name: string,
        id: string,
        t: ReturnType<typeof useTranslations>,
    ) => void;
    toggleAutoDelete: (name: string) => void;
    toggleDeleteTime: (name: string) => void;
    changeDeleteTime: (name: string, time: number) => void;
    changeCmdDeleteTime: (name: string, time: number) => void;
}

const useGuildCommandsStore = create<CommandsState>((set, get) => {
    const setQueryCommands = (guildId: string, commands: GuildCommand[]) => {
        const current = get();
        const hasDraftChanges =
            JSON.stringify(current.commands) !==
            JSON.stringify(current.initialCommands);
        if (current.editorGuildId === guildId && hasDraftChanges) return;

        set({
            editorGuildId: guildId,
            commands,
            initialCommands: commands,
        });
    };

    const acceptSavedCommands = (guildId: string, commands: GuildCommand[]) => {
        if (get().editorGuildId !== guildId) return;
        set({ commands, initialCommands: commands });
    };

    const removeShortcut = (
        name: string,
        shortcut: string,
        t: ReturnType<typeof useTranslations>,
    ) => {
        const { addNotifications } = useNotificationsStore.getState();
        const { commands } = get();
        const updatedCommands = commands.map((command) => {
            if (command.name === name) {
                return {
                    ...command,
                    shortcuts: command.shortcuts.filter(
                        (sc) => sc !== shortcut,
                    ),
                };
            }
            return command;
        });
        addNotifications({
            type: "success",
            time: 2000,
            message: t("toast.success.shortcut_removed.message"),
            title: t("toast.success.shortcut_removed.title"),
        });
        set({ commands: updatedCommands });
        return true;
    };

    const toggleAutoDelete = (name: string) => {
        const { commands } = get();
        const updatedCommands = commands.map((command) => {
            if (command.name === name) {
                return {
                    ...command,
                    autodelete: !command.autodelete,
                };
            }
            return command;
        });
        set({ commands: updatedCommands });
    };
    const toggleDeleteTime = (name: string) => {
        const { commands } = get();
        const updatedCommands = commands.map((command) => {
            if (command.name === name) {
                return {
                    ...command,
                    deletetime: !command.deletetime,
                };
            }
            return command;
        });
        set({ commands: updatedCommands });
    };

    const changeDeleteTime = (name: string, time: number) => {
        const { commands } = get();
        const updatedCommands = commands.map((command) => {
            if (command.name === name) {
                return {
                    ...command,
                    deleteafter: time,
                };
            }
            return command;
        });
        set({ commands: updatedCommands });
    };

    const changeCmdDeleteTime = (name: string, time: number) => {
        const { commands } = get();
        const updatedCommands = commands.map((command) => {
            if (command.name === name) {
                return {
                    ...command,
                    cmddeleteafter: time,
                };
            }
            return command;
        });
        set({ commands: updatedCommands });
    };

    const toggleCommand = (name: string) => {
        const { commands } = get();
        const updatedCommands = commands.map((command) => {
            if (command.name === name) {
                return {
                    ...command,
                    enabled: !command.enabled,
                };
            }
            return command;
        });
        set({ commands: updatedCommands });
    };

    const addRoles = (
        name: string,
        id: string,
        t: ReturnType<typeof useTranslations>,
    ) => {
        const { addNotifications } = useNotificationsStore.getState();
        const { commands } = get();

        const commandFound = commands.find((command) => command.name === name);
        if (!commandFound) {
            addNotifications({
                type: "failed",
                time: 2000,
                message: t("toast.failed.command_404.message"),
                title: t("toast.failed.command_404.title"),
            });
            return false;
        }
        if (commandFound.roles.length >= 50) {
            addNotifications({
                type: "failed",
                time: 2000,
                message: t("toast.failed.max_roles.message"),
                title: t("toast.failed.max_roles.title"),
            });
            return false;
        }

        const updatedCommands = commands.map((command) => {
            if (command.name === name) {
                const conditions = command.roles.includes(id)
                    ? command.roles.filter((idd) => idd !== id)
                    : [...command.roles, id];
                return {
                    ...command,
                    roles: conditions,
                };
            }
            return command;
        });
        set({ commands: updatedCommands });
    };

    const addChannels = (
        name: string,
        id: string,
        t: ReturnType<typeof useTranslations>,
    ) => {
        const { addNotifications } = useNotificationsStore.getState();
        const { commands } = get();

        const commandFound = commands.find((command) => command.name === name);
        if (!commandFound) {
            addNotifications({
                type: "failed",
                time: 2000,
                message: t("toast.failed.command_404.message"),
                title: t("toast.failed.command_404.title"),
            });
            return false;
        }
        if (commandFound.channels.length >= 50) {
            addNotifications({
                type: "failed",
                time: 2000,
                message: t("toast.failed.max_channels.message"),
                title: t("toast.failed.max_channels.title"),
            });
            return false;
        }

        const updatedCommands = commands.map((command) => {
            if (command.name === name) {
                const conditions = command.channels.includes(id)
                    ? command.channels.filter((idd) => idd !== id)
                    : [...command.channels, id];
                return {
                    ...command,
                    channels: conditions,
                };
            }
            return command;
        });
        set({ commands: updatedCommands });
    };

    const toggleChannelState = (name: string) => {
        const { commands } = get();
        const updatedCommands = commands.map((command) => {
            if (command.name === name) {
                return {
                    ...command,
                    channelsState:
                        command.channelsState === "enabled"
                            ? "disabled"
                            : ("enabled" as "enabled" | "disabled"),
                };
            }
            return command;
        });
        set({ commands: updatedCommands });
    };
    const toggleRolesState = (name: string) => {
        const { commands } = get();
        const updatedCommands = commands.map((command) => {
            if (command.name === name) {
                return {
                    ...command,
                    rolesState:
                        command.rolesState === "enabled"
                            ? "disabled"
                            : ("enabled" as "enabled" | "disabled"),
                };
            }
            return command;
        });
        set({ commands: updatedCommands });
    };

    const addShortcut = (
        name: string,
        shortcut: string,
        t: ReturnType<typeof useTranslations>,
    ) => {
        const { addNotifications } = useNotificationsStore.getState();
        const { commands } = get();
        const commandFound = commands.find((command) => command.name === name);
        if (!commandFound) {
            addNotifications({
                type: "failed",
                time: 2000,
                message: t("toast.failed.command_404.message"),
                title: t("toast.failed.command_404.title"),
            });
            return false;
        } else {
            if (commandFound.shortcuts.includes(shortcut)) {
                addNotifications({
                    type: "failed",
                    time: 2000,
                    message: t("toast.failed.duplicated_shortcut.message"),
                    title: t("toast.failed.duplicated_shortcut.title"),
                });
                return false;
            }
            if (commandFound.shortcuts.length >= 20) {
                addNotifications({
                    type: "failed",
                    time: 2000,
                    message: t("toast.failed.max_shortcuts.message"),
                    title: t("toast.failed.max_shortcuts.title"),
                });
                return false;
            }
            if (commandFound.name.length * 3 < shortcut.length) {
                addNotifications({
                    type: "failed",
                    time: 2000,
                    message: t("toast.failed.shortcutlength.message"),
                    title: t("toast.failed.shortcutlength.title"),
                });
                return false;
            }
        }
        const updatedCommands = commands.map((command) => {
            if (command.name === name) {
                return {
                    ...command,
                    shortcuts: [...command.shortcuts, shortcut],
                };
            }
            return command;
        });
        addNotifications({
            type: "success",
            time: 2000,
            message: t("toast.success.shortcut_added.message"),
            title: t("toast.success.shortcut_added.title"),
        });
        set({ commands: updatedCommands });
        return true;
    };

    const hasDataChanged = () => {
        const { commands, initialCommands } = get();

        return JSON.stringify(commands) !== JSON.stringify(initialCommands);
    };
    const resetData = () => {
        const { initialCommands } = get();
        set({
            commands: initialCommands,
        });
    };

    return {
        editorGuildId: null,
        commands: [],
        initialCommands: [],
        setQueryCommands,
        acceptSavedCommands,
        resetData,
        hasDataChanged,
        removeShortcut,
        addShortcut,
        toggleCommand,
        addChannels,
        toggleChannelState,
        addRoles,
        toggleRolesState,
        toggleAutoDelete,
        toggleDeleteTime,
        changeDeleteTime,
        changeCmdDeleteTime,
    };
});

export default useGuildCommandsStore;
