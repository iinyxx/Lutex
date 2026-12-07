import type { DashboardPermissionPage } from "@lutex/contracts/dashboard-permissions";
import { create } from "zustand";

interface DashboardPermissionsState {
    editorGuildId: string | null;
    initialPermissions: DashboardPermissionPage[];
    permissions: DashboardPermissionPage[];
    setQueryPermissions: (
        guildId: string,
        permissions: DashboardPermissionPage[],
    ) => void;
    acceptSavedPermissions: (
        guildId: string,
        permissions: DashboardPermissionPage[],
    ) => void;
    addRole: (page: string, permission: 0 | 1 | 2, role: string) => void;
    updateRole: (
        page: string,
        index: number,
        role: string,
        permission: 0 | 1 | 2,
    ) => void;
    removeRole: (page: string, index: number) => void;
    hasDataChanged: () => boolean;
    resetData: () => void;
}

const useGuildDashboardPermissionsStore = create<DashboardPermissionsState>(
    (set, get) => {
        const setQueryPermissions = (
            guildId: string,
            serverPermissions: DashboardPermissionPage[],
        ) => {
            const state = get();
            const hasUnsavedChanges =
                JSON.stringify(state.permissions) !==
                JSON.stringify(state.initialPermissions);

            if (state.editorGuildId !== guildId || !hasUnsavedChanges) {
                set({
                    editorGuildId: guildId,
                    initialPermissions: serverPermissions,
                    permissions: serverPermissions,
                });
            }
        };

        const acceptSavedPermissions = (
            guildId: string,
            serverSnapshot: DashboardPermissionPage[],
        ) => {
            if (get().editorGuildId !== guildId) return;
            set({ initialPermissions: serverSnapshot });
        };

        const addRole = (page: string, permission: 0 | 1 | 2, role: string) => {
            const { permissions } = get();
            const updatedPermissions = permissions.map((Mpage) => {
                if (Mpage.page === page) {
                    const updatedRoles = Mpage.roles.map((existingRole) => {
                        if (existingRole.id === role) {
                            return { ...existingRole, permission: permission };
                        }
                        return existingRole;
                    });

                    const roleExists = Mpage.roles.some(
                        (existingRole) => existingRole.id === role,
                    );
                    if (!roleExists) {
                        updatedRoles.push({ id: role, permission: permission });
                    }

                    return {
                        ...Mpage,
                        roles: updatedRoles,
                    };
                }
                return Mpage;
            });

            set({ permissions: updatedPermissions });
        };

        const updateRole = (
            page: string,
            index: number,
            newId: string,
            newPermission: 0 | 1 | 2,
        ) => {
            const { permissions } = get();

            const updatedPermissions = permissions.map(
                (perm: DashboardPermissionPage) => {
                    if (perm.page === page) {
                        return {
                            ...perm,
                            roles: perm.roles.map((role, idx) => {
                                if (idx === index) {
                                    return {
                                        ...role,
                                        id: newId ?? role.id,
                                        permission:
                                            newPermission ?? role.permission,
                                    };
                                }
                                return role;
                            }),
                        };
                    }
                    return perm;
                },
            );
            set({ permissions: updatedPermissions });
        };

        const removeRole = (page: string, index: number) => {
            const { permissions } = get();

            const updatedPermissions = permissions.map(
                (perm: DashboardPermissionPage) => {
                    if (perm.page === page) {
                        return {
                            ...perm,
                            roles: perm.roles.filter((_, idx) => idx !== index),
                        };
                    }
                    return perm;
                },
            );

            set({ permissions: updatedPermissions });
        };

        const hasDataChanged = () => {
            const { permissions, initialPermissions } = get();

            return (
                JSON.stringify(permissions) !==
                JSON.stringify(initialPermissions)
            );
        };

        const resetData = () => {
            const { initialPermissions } = get();
            set({ permissions: initialPermissions });
        };

        return {
            editorGuildId: null,
            initialPermissions: [],
            permissions: [],
            setQueryPermissions,
            acceptSavedPermissions,
            addRole,
            updateRole,
            removeRole,
            hasDataChanged,
            resetData,
        };
    },
);

export default useGuildDashboardPermissionsStore;
