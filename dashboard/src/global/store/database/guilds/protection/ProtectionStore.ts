import API from "@/axios/api";
import UnitsToMilliseconds from "@/functions/javascript/numbers/UnitToMillieseconds";
import useNotificationsStore from "@/global/store/ui/NotificationsStore";
import axios, { AxiosError } from "axios";
import _ from "lodash";
import { useTranslations } from "next-intl";
import { create } from "zustand";

type Punishment = "kick" | "ban" | "roles" | "admin_roles";

export interface ProtectionInterface {
    guildId: string;
    type: string;
    enabled: boolean;
    limiting: boolean;
    limitTime: string;
    limit: number;
    recover?: boolean;
    whitelist: string[];
    channel: string;
    punishment: Punishment[];
}

interface ProtectionState {
    editorGuildId: string | null;
    protections: ProtectionInterface[];
    initialProtections: ProtectionInterface[];
    status: "loading" | "loaded" | "error" | "forbidden";
    error: string | null;
    isSaving: boolean;
    setQueryProtections: (guildId: string, data: ProtectionInterface[]) => void;
    toggleLimit: (type: string) => void;
    hasDataChanged: () => boolean;
    resetData: () => void;
    changeLimit: (type: string, value: number) => void;
    toggleRecover: (type: string) => void;
    changeLogChannel: (type: string, channel: string) => void;
    updateWhitelist: (type: string, roleId: string) => void;
    updatePunishment: (type: string, punishment: Punishment) => void;
    toggleType: (type: string) => void;
    updateTimeNumber: (type: string, value: string) => void;
    updateUnitType: (
        type: string,
        unitType: "s" | "m" | "h" | "d" | "mo",
    ) => void;
    handleSaveFunction: (t: ReturnType<typeof useTranslations>) => void;
}

const useGuildProtectionStore = create<ProtectionState>((set, get) => {
    const setQueryProtections = (
        guildId: string,
        data: ProtectionInterface[],
    ) => {
        const current = get();
        if (
            current.editorGuildId === guildId &&
            JSON.stringify(current.protections) !==
                JSON.stringify(current.initialProtections)
        )
            return;
        const protections = data ?? [];
        set({
            editorGuildId: guildId,
            protections,
            initialProtections: protections,
            isSaving:
                current.editorGuildId === guildId ? current.isSaving : false,
            status: "loaded",
            error: null,
        });
    };

    const toggleLimit = (type: string) => {
        const { protections } = get();
        const updatedProtections = protections.map((protection) =>
            protection.type === type
                ? { ...protection, limiting: !protection.limiting }
                : protection,
        );
        set({ protections: updatedProtections });
    };

    const toggleType = (type: string) => {
        const { protections } = get();
        const updatedProtections = protections.map((protection) =>
            protection.type === type
                ? { ...protection, enabled: !protection.enabled }
                : protection,
        );
        set({ protections: updatedProtections });
    };

    const toggleRecover = (type: string) => {
        const { protections } = get();
        const updatedProtections = protections.map((protection) =>
            protection.type === type
                ? { ...protection, recover: !protection.recover }
                : protection,
        );
        set({ protections: updatedProtections });
    };

    const changeLimit = (type: string, value: number) => {
        if (value < 1 || value > 1000) return;

        const { protections } = get();
        const updatedProtections = protections.map((protection) =>
            protection.type === type
                ? { ...protection, limit: value }
                : protection,
        );
        set({ protections: updatedProtections });
    };

    const changeLogChannel = (type: string, channel: string) => {
        const { protections } = get();
        const updatedProtections = protections.map((protection) =>
            protection.type === type
                ? {
                      ...protection,
                      channel: protection.channel === channel ? "" : channel,
                  }
                : protection,
        );
        set({ protections: updatedProtections });
    };

    const updateWhitelist = (type: string, roleId: string) => {
        const { protections } = get();
        const updatedProtections = protections.map((protection) => {
            if (protection.type !== type) return protection;

            const whitelist = protection.whitelist.includes(roleId)
                ? []
                : [roleId];

            return { ...protection, whitelist };
        });

        set({ protections: updatedProtections });
    };

    const updatePunishment = (type: string, punishment: Punishment) => {
        const { protections } = get();
        const updatedProtections = protections.map((protection) =>
            protection.type === type
                ? {
                      ...protection,
                      punishment: [punishment],
                  }
                : protection,
        );
        set({ protections: updatedProtections });
    };

    const updateTimeNumber = (type: string, value: string) => {
        const { protections } = get();

        const updatedProtections = protections.map((protection) => {
            if (protection.type !== type) {
                return protection;
            }
            const parts: string[] = protection.limitTime.split("_");
            if (parts.length > 1) {
                parts[0] = value;
            }
            const updatedString = parts.join("_");

            const updatedMS = UnitsToMilliseconds(
                parseFloat(updatedString.split("_")[0]),
                updatedString.split("_")[1] as "mo" | "s" | "d" | "m",
            );
            if (updatedMS > UnitsToMilliseconds(12, "mo") || updatedMS < 1000)
                return protection;

            return { ...protection, limitTime: updatedString };
        });

        set({ protections: updatedProtections });
    };

    const updateUnitType = (
        type: string,
        unitType: "s" | "m" | "h" | "d" | "mo",
    ) => {
        const { protections } = get();

        const updatedProtections = protections.map((protection) => {
            if (protection.type !== type) {
                return protection;
            }

            const parts: string[] = protection.limitTime.split("_");
            if (parts.length > 1) {
                parts[1] = unitType;
            }
            const updatedString = parts.join("_");

            const updatedMS = UnitsToMilliseconds(
                parseFloat(updatedString.split("_")[0]),
                unitType,
            );

            if (updatedMS > UnitsToMilliseconds(12, "mo") || updatedMS < 1000)
                return protection;

            return { ...protection, limitTime: updatedString };
        });

        set({ protections: updatedProtections });
    };

    const hasDataChanged = (): boolean => {
        const { protections, initialProtections } = get();
        return !_.isEqual(protections, initialProtections);
    };

    const resetData = () => {
        const { initialProtections } = get();
        set({ protections: _.cloneDeep(initialProtections) });
    };

    const handleSaveFunction = async (
        t: ReturnType<typeof useTranslations>,
    ) => {
        const { protections, initialProtections } = get();
        const guildId = get().editorGuildId;
        const guild = guildId ? { id: guildId } : null;
        if (!guild?.id) {
            return;
        }
        const { addNotifications } = useNotificationsStore.getState();
        set({ isSaving: true });
        const changedProtections = protections.filter((protection) => {
            const foundInitialPROTECT = initialProtections.find(
                (perm) => perm.type === protection.type,
            );
            if (!foundInitialPROTECT) return false;
            return !_.isEqual(protection, foundInitialPROTECT);
        });

        try {
            const payload = {
                protections: changedProtections,
            };
            const response = await API.patch(
                `/guild/${guild.id}/protection`,
                payload,
            );
            if (get().editorGuildId !== guild.id) return;
            const responseData = response.data;

            if (responseData.ok) {
                addNotifications({
                    type: "success",
                    time: 3500,
                    message: t("success.updated.message"),
                    title: t("success.updated.title"),
                });
                set({ initialProtections: protections, isSaving: false });
            } else {
                const errorMessage = responseData.errors;
                let errorKey: string = "unknown";

                switch (errorMessage) {
                    case "unknown protection type":
                        errorKey = "protection";
                        break;
                    case "time must be between 1s - 12 months":
                        errorKey = "time_limit";
                        break;
                    case "unknown punishment type":
                        errorKey = "punishment_type";
                        break;
                    case "invalid whitelist length":
                        errorKey = "whitelist_length";
                        break;
                    case "invalid punishment length":
                        errorKey = "punishment_length";
                        break;
                    case "invalid number of limits":
                        errorKey = "number_of_limits";
                        break;
                    case "error occurred while saving the data":
                        errorKey = "save_error";
                        break;
                }

                const titleToast = `failed.${errorKey}.title`;
                const messageToast = `failed.${errorKey}.message`;

                addNotifications({
                    type: "failed",
                    time: 3500,
                    message: t(messageToast),
                    title: t(titleToast),
                });

                set({ isSaving: false });
            }
        } catch {
            addNotifications({
                type: "failed",
                time: 3500,
                message: t("failed.unknown.description"),
                title: t("failed.unknown.title"),
            });
            set({ isSaving: false });
        }
    };

    return {
        editorGuildId: null,
        protections: [],
        initialProtections: [],
        status: "loading",
        error: null,
        isSaving: false,
        setQueryProtections,
        toggleLimit,
        hasDataChanged,
        resetData,
        changeLimit,
        toggleRecover,
        changeLogChannel,
        updateWhitelist,
        updatePunishment,
        toggleType,
        updateTimeNumber,
        updateUnitType,
        handleSaveFunction,
    };
});

export default useGuildProtectionStore;
