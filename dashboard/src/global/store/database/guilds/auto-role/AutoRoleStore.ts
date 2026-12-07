import API from "@/axios/api";
import useNotificationsStore from "@/global/store/ui/NotificationsStore";
import axios, { AxiosError } from "axios";
import { useTranslations } from "next-intl";
import { create } from "zustand";

export interface customRoles {
    enabled: boolean;
    invite: string;
    title: string;
    roles: string[];
}

interface defaultMemberRoles {
    enabled: boolean;
    roles: string[];
}

interface AutoRoleOption {
    members: defaultMemberRoles;
    bots: defaultMemberRoles;
    custom: customRoles[];
}
interface ErrorResponse {
    ok: boolean;
    errors: string;
}

interface AutoRoleState {
    editorGuildId: string | null;
    initialAutoRole: AutoRoleOption;
    AutoRole: AutoRoleOption;
    status: "loading" | "loaded" | "error" | "forbidden";
    error: string | null;
    isSaving: boolean;
    setQueryAutoRole: (guildId: string, data: AutoRoleOption) => void;
    toggleMemberRoles: () => void;
    toggleBotsRoles: () => void;
    addBotsRoles: (role: string, t: ReturnType<typeof useTranslations>) => void;
    addMembersRoles: (
        role: string,
        t: ReturnType<typeof useTranslations>,
    ) => void;
    addCustomRoles: ({ enabled, invite, title, roles }: customRoles) => void;
    removeCustomInvites: (inviteIds: string[]) => void;
    hasDataChanged: () => boolean;
    resetData: () => void;
    saveChanges: (t: ReturnType<typeof useTranslations>) => void;
}

const defaultAutoRoleData = {
    members: {
        enabled: false,
        roles: [],
    },
    bots: {
        enabled: false,
        roles: [],
    },
    custom: [],
};

const useAutoRoleStore = create<AutoRoleState>((set, get) => {
    const setQueryAutoRole = (guildId: string, data: AutoRoleOption) => {
        const current = get();
        if (
            current.editorGuildId === guildId &&
            JSON.stringify(current.AutoRole) !==
                JSON.stringify(current.initialAutoRole)
        )
            return;
        const autoRole = data ?? defaultAutoRoleData;
        set({
            editorGuildId: guildId,
            AutoRole: autoRole,
            initialAutoRole: autoRole,
            isSaving:
                current.editorGuildId === guildId ? current.isSaving : false,
            status: "loaded",
            error: null,
        });
    };

    const toggleMemberRoles = () => {
        set((state) => ({
            AutoRole: {
                ...state.AutoRole,
                members: {
                    ...state.AutoRole.members,
                    enabled: !state.AutoRole.members.enabled,
                },
            },
        }));
    };

    const toggleBotsRoles = () => {
        set((state) => ({
            AutoRole: {
                ...state.AutoRole,
                bots: {
                    ...state.AutoRole.bots,
                    enabled: !state.AutoRole.bots.enabled,
                },
            },
        }));
    };

    const addBotsRoles = (
        role: string,
        t: ReturnType<typeof useTranslations>,
    ) => {
        const { AutoRole } = get();
        const { addNotifications } = useNotificationsStore.getState();

        if (
            !AutoRole.bots.roles.includes(role) &&
            AutoRole.bots.roles.length >= 50
        ) {
            addNotifications({
                type: "failed",
                time: 2000,
                message: t("toast.failed.max_roles.description"),
                title: t("toast.failed.max_roles.title"),
            });
            return;
        }

        const newRoles = AutoRole.bots.roles.includes(role)
            ? AutoRole.bots.roles.filter((r) => r !== role)
            : [...AutoRole.bots.roles, role];

        set((state) => ({
            AutoRole: {
                ...state.AutoRole,
                bots: {
                    ...state.AutoRole.bots,
                    roles: newRoles,
                },
            },
        }));
    };

    const addMembersRoles = (
        role: string,
        t: ReturnType<typeof useTranslations>,
    ) => {
        const { AutoRole } = get();
        const { addNotifications } = useNotificationsStore.getState();

        if (
            !AutoRole.members.roles.includes(role) &&
            AutoRole.members.roles.length >= 50
        ) {
            addNotifications({
                type: "failed",
                time: 2000,
                message: t("toast.failed.max_roles.description"),
                title: t("toast.failed.max_roles.title"),
            });
            return;
        }

        const newRoles = AutoRole.members.roles.includes(role)
            ? AutoRole.members.roles.filter((r) => r !== role)
            : [...AutoRole.members.roles, role];

        set((state) => ({
            AutoRole: {
                ...state.AutoRole,
                members: {
                    ...state.AutoRole.members,
                    roles: newRoles,
                },
            },
        }));
    };

    const addCustomRoles = ({ enabled, invite, title, roles }: customRoles) => {
        set((state) => {
            const existingIndex = state.AutoRole.custom.findIndex(
                (role) => role.invite === invite,
            );

            if (existingIndex !== -1) {
                const updatedCustom = [...state.AutoRole.custom];
                updatedCustom[existingIndex] = {
                    enabled,
                    invite,
                    title,
                    roles,
                };

                return {
                    AutoRole: {
                        ...state.AutoRole,
                        custom: updatedCustom,
                    },
                };
            } else {
                return {
                    AutoRole: {
                        ...state.AutoRole,
                        custom: [
                            ...state.AutoRole.custom,
                            { enabled, invite, title, roles },
                        ],
                    },
                };
            }
        });
    };
    const removeCustomInvites = (inviteIds: string[]) => {
        set((state) => {
            const updatedCustom = state.AutoRole.custom.filter(
                (role) => !inviteIds.includes(role.invite),
            );

            return {
                AutoRole: {
                    ...state.AutoRole,
                    custom: updatedCustom,
                },
            };
        });
    };

    const hasDataChanged = () => {
        const { AutoRole, initialAutoRole } = get();
        return !(JSON.stringify(AutoRole) === JSON.stringify(initialAutoRole));
    };

    const resetData = () => {
        const { initialAutoRole } = get();
        set({ AutoRole: initialAutoRole });
    };

    const saveChanges = async (t: ReturnType<typeof useTranslations>) => {
        const guildId = get().editorGuildId;
        const guild = guildId ? { id: guildId } : null;
        if (!guild?.id) {
            return;
        }
        const { AutoRole, isSaving } = get();
        if (isSaving) return;
        const { addNotifications } = useNotificationsStore.getState();
        set({ isSaving: true });

        try {
            const payload = {
                autorole: AutoRole,
            };
            const response = await API.patch(
                `/guild/${guild.id}/auto-role`,
                payload,
            );
            if (get().editorGuildId !== guild.id) return;

            if (response.status === 200) {
                addNotifications({
                    type: "success",
                    time: 3500,
                    message: t("success.saved.message"),
                    title: t("success.saved.title"),
                });
                set({ initialAutoRole: AutoRole, isSaving: false });
                return;
            }
            addNotifications({
                type: "failed",
                time: 3500,
                message: t("failed.unknown.description"),
                title: t("failed.unknown.title"),
            });
        } catch (error) {
            const axiosError = error as AxiosError;
            const responseData = axiosError.response?.data as
                | ErrorResponse
                | undefined;

            const errorMessage = responseData ? responseData.errors : "";

            if (axiosError.status === 400) {
                let enM = "unknown";
                switch (errorMessage) {
                    case "roles must be less than 50":
                        enM = "roles_max";
                        break;
                    case "title and invite code must not exceed 100 characters":
                        enM = "characters_max";
                        break;
                }

                const titleToast = `failed.${enM}.title`;
                const messageToast = `failed.${enM}.description`;
                addNotifications({
                    type: "failed",
                    time: 3500,
                    message: t(titleToast),
                    title: t(messageToast),
                });
            }
            addNotifications({
                type: "failed",
                time: 3500,
                message: t("failed.unknown.description"),
                title: t("failed.unknown.title"),
            });
        }
        set({ isSaving: false });
    };

    return {
        editorGuildId: null,
        initialAutoRole: defaultAutoRoleData,
        AutoRole: defaultAutoRoleData,
        status: "loading",
        error: null,
        isSaving: false,
        setQueryAutoRole,
        toggleMemberRoles,
        toggleBotsRoles,
        addBotsRoles,
        addMembersRoles,
        addCustomRoles,
        removeCustomInvites,
        hasDataChanged,
        resetData,
        saveChanges,
    };
});

export default useAutoRoleStore;
