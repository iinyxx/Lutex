import API from "@/axios/api";
import useNotificationsStore from "@/global/store/ui/NotificationsStore";
import axios, { AxiosError } from "axios";
import { useTranslations } from "next-intl";
import { create } from "zustand";

interface Responds {
    type: 0 | 1; // 0 for normal, 1 for embed
    content: string;
    embed: string;
}

export interface Responder {
    enabled: boolean;
    trigger: string;
    responds: Responds[];
    rolesState: "enabled" | "disabled";
    channelsState: "enabled" | "disabled";
    roles: string[];
    channels: string[];
    triggerType: 1 | 2; // 1 f  or contains, 2 for includes
    respondType: 1 | 2 | 3 | 4; //reply with mention - reply without mention - channel message - dm message
    deleteAfterTime: number;
    deleteAfter: boolean;
    deleteCmd: boolean;
    deleteCmdTime: number;
    id: string;
}

interface ResponderState {
    editorGuildId: string | null;
    initialResponders: Responder[];
    responders: Responder[];
    status: "loading" | "loaded" | "error" | "forbidden";
    error: string | null;
    isSaving: boolean;
    setQueryResponders: (guildId: string, data: Responder[]) => void;
    commitResponder: (responder: Responder) => void;
    searchForResponder: (id: string | null) => Responder;
    updateResponseType: (
        id: string,
        responseIndex: number,
        type: 0 | 1,
    ) => void;
    updateResponseEmbed: (
        id: string,
        responseIndex: number,
        embed: string,
    ) => void;
    updateResponseContent: (
        id: string,
        responseIndex: number,
        content: string,
    ) => void;
    changeTargetWord: (id: string, newTrigger: string) => void;
    addResponse: (id: string) => void;
    removeResponse: (id: string, index: number) => void;
    toggleChannelsState: (id: string) => void;
    toggleRolesState: (id: string) => void;
    addChannels: (id: string, newChannel: string) => void;
    addRoles: (id: string, newRole: string) => void;
    toggleDeleteAfter: (id: string) => void;
    toggleCmdDelete: (id: string) => void;
    ChangeDeleteAfter: (id: string, time: number) => void;
    ChangeCmdDelete: (id: string, time: number) => void;
    updateTriggerType: (id: string, type: 1 | 2) => void;
    updateRespondType: (id: string, type: 1 | 2 | 3 | 4) => void;
    updateRespondId: (oldId: string, newId: string) => void;
    toggleResponse: (id: string) => void;
    hasChanged: () => boolean;
    resetData: () => void;
    removeResponder: (id: string) => void;
    resetResponder: (id: string) => void;
    handleSave: (t: ReturnType<typeof useTranslations>) => void;
}

export const defaultResponder: Responder = {
    enabled: true,
    trigger: "",
    responds: [
        {
            type: 0,
            content: "",
            embed: "",
        },
    ],
    rolesState: "enabled",
    channelsState: "disabled",
    roles: [],
    channels: [],
    triggerType: 1, // 1 f  or contains, 2 for includes
    respondType: 1, //reply with mention - reply without mention - channel message - dm message
    deleteAfterTime: 0,
    deleteAfter: false,
    deleteCmd: false,
    deleteCmdTime: 0,
    id: "newResponder",
};

const useGuildResponderStore = create<ResponderState>((set, get) => {
    const setQueryResponders = (guildId: string, data: Responder[]) => {
        const current = get();
        if (
            current.editorGuildId === guildId &&
            JSON.stringify(current.responders) !==
                JSON.stringify(current.initialResponders)
        )
            return;
        const responders = data ?? [];
        set({
            editorGuildId: guildId,
            responders,
            initialResponders: responders,
            isSaving:
                current.editorGuildId === guildId ? current.isSaving : false,
            status: "loaded",
            error: null,
        });
    };

    const searchForResponder = (id: string | null) => {
        const { responders } = get();
        const sameId =
            responders.find((res) => res.id === id) ??
            responders.find((res) => res.id === defaultResponder.id);

        if (
            !sameId &&
            !responders.find((resp) => resp.id === defaultResponder.id)
        ) {
            set({ responders: [...responders, defaultResponder] });
        }
        return sameId ?? defaultResponder;
    };

    const updateResponseType = (
        id: string,
        responseIndex: number,
        type: 0 | 1,
    ) => {
        set((state) => {
            const updated = state.responders.map((responder) => {
                if (responder.id !== id) return responder;
                return {
                    ...responder,
                    responds: responder.responds.map((response, index) =>
                        index === responseIndex
                            ? { ...response, type: type as 0 | 1 }
                            : response,
                    ),
                };
            });
            return {
                responders: updated,
                //initialResponders: updated
            };
        });
    };

    const updateResponseEmbed = (
        id: string,
        responseIndex: number,
        embed: string,
    ) => {
        set((state) => {
            const updated = state.responders.map((responder) => {
                if (responder.id !== id) return responder;
                return {
                    ...responder,
                    responds: responder.responds.map((response, index) =>
                        index === responseIndex
                            ? { ...response, embed }
                            : response,
                    ),
                };
            });
            return {
                responders: updated,
                //initialResponders: updated
            };
        });
    };

    const updateResponseContent = (
        id: string,
        responseIndex: number,
        content: string,
    ) => {
        set((state) => {
            const updated = state.responders.map((responder) => {
                if (responder.id !== id) return responder;
                return {
                    ...responder,
                    responds: responder.responds.map((response, index) =>
                        index === responseIndex
                            ? { ...response, content }
                            : response,
                    ),
                };
            });
            return {
                responders: updated,
                //initialResponders: updated
            };
        });
    };

    const changeTargetWord = (id: string, newTrigger: string) => {
        set((state) => {
            const updated = state.responders.map((responder) =>
                responder.id === id
                    ? { ...responder, trigger: newTrigger }
                    : responder,
            );
            return {
                responders: updated,
                //initialResponders: updated
            };
        });
    };

    const addResponse = (id: string) => {
        set((state) => {
            const updated = state.responders.map((responder) =>
                responder.id === id
                    ? {
                          ...responder,
                          responds: [
                              ...responder.responds,
                              { type: 0 as 0 | 1, content: "", embed: "" },
                          ],
                      }
                    : responder,
            );
            return {
                responders: updated,
                initialResponders: [...updated],
            };
        });
    };

    const removeResponse = (id: string, index: number) => {
        set((state) => {
            const updated = state.responders.map((responder) => {
                if (responder.id !== id) return responder;
                return {
                    ...responder,
                    responds: responder.responds.filter((_, i) => i !== index),
                };
            });
            return {
                responders: updated,
                //initialResponders: updated
            };
        });
    };

    const toggleChannelsState = (id: string) => {
        set((state) => {
            const updated = state.responders.map((responder) =>
                responder.id === id
                    ? {
                          ...responder,
                          channelsState:
                              responder.channelsState === "enabled"
                                  ? "disabled"
                                  : ("enabled" as "enabled" | "disabled"),
                      }
                    : responder,
            );
            return {
                responders: updated,
                //initialResponders: updated
            };
        });
    };

    const toggleRolesState = (id: string) => {
        set((state) => {
            const updated = state.responders.map((responder) =>
                responder.id === id
                    ? {
                          ...responder,
                          rolesState:
                              responder.rolesState === "enabled"
                                  ? "disabled"
                                  : ("enabled" as "enabled" | "disabled"),
                      }
                    : responder,
            );
            return {
                responders: updated,
                //initialResponders: updated
            };
        });
    };

    const addChannels = (id: string, newChannel: string) => {
        set((state) => {
            const updated = state.responders.map((responder) => {
                if (responder.id !== id) return responder;
                const updatedChannels = responder.channels.includes(newChannel)
                    ? responder.channels.filter(
                          (channel) => channel !== newChannel,
                      )
                    : [...responder.channels, newChannel];
                return { ...responder, channels: updatedChannels };
            });
            return {
                responders: updated,
                //initialResponders: updated
            };
        });
    };

    const addRoles = (id: string, newRole: string) => {
        set((state) => {
            const updated = state.responders.map((responder) => {
                if (responder.id !== id) return responder;
                const updatedRoles = responder.roles.includes(newRole)
                    ? responder.roles.filter((role) => role !== newRole)
                    : [...responder.roles, newRole];
                return { ...responder, roles: updatedRoles };
            });
            return {
                responders: updated,
                //initialResponders: updated
            };
        });
    };

    const toggleDeleteAfter = (id: string) => {
        set((state) => {
            const updated = state.responders.map((responder) =>
                responder.id === id
                    ? { ...responder, deleteAfter: !responder.deleteAfter }
                    : responder,
            );
            return {
                responders: updated,
                //initialResponders: updated
            };
        });
    };

    const ChangeDeleteAfter = (id: string, time: number) => {
        set((state) => {
            const updated = state.responders.map((responder) =>
                responder.id === id
                    ? { ...responder, deleteAfterTime: time }
                    : responder,
            );
            return {
                responders: updated,
                //initialResponders: updated
            };
        });
    };

    const toggleCmdDelete = (id: string) => {
        set((state) => {
            const updated = state.responders.map((responder) =>
                responder.id === id
                    ? { ...responder, deleteCmd: !responder.deleteCmd }
                    : responder,
            );
            return {
                responders: updated,
                //initialResponders: updated
            };
        });
    };

    const ChangeCmdDelete = (id: string, time: number) => {
        set((state) => {
            const updated = state.responders.map((responder) =>
                responder.id === id
                    ? { ...responder, deleteCmdTime: time }
                    : responder,
            );
            return {
                responders: updated,
                //initialResponders: updated
            };
        });
    };

    const updateTriggerType = (id: string, type: 1 | 2) => {
        set((state) => {
            const updated = state.responders.map((responder) =>
                responder.id === id
                    ? { ...responder, triggerType: type }
                    : responder,
            );
            return {
                responders: updated,
                //initialResponders: updated
            };
        });
    };

    const updateRespondType = (id: string, type: 1 | 2 | 3 | 4) => {
        set((state) => {
            const updated = state.responders.map((responder) =>
                responder.id === id
                    ? { ...responder, respondType: type }
                    : responder,
            );
            return {
                responders: updated,
                //initialResponders: updated
            };
        });
    };

    const updateRespondId = (oldId: string, newId: string) => {
        set((state) => {
            const saved = state.responders.find(
                (responder) => responder.id === oldId,
            );
            if (!saved) return state;
            const savedResponder = { ...saved, id: newId };
            const updated = state.responders.map((responder) =>
                responder.id === oldId ? savedResponder : responder,
            );
            const exists = state.initialResponders.some(
                (responder) => responder.id === oldId,
            );
            return {
                responders: updated,
                initialResponders: exists
                    ? state.initialResponders.map((responder) =>
                          responder.id === oldId ? savedResponder : responder,
                      )
                    : [...state.initialResponders, savedResponder],
            };
        });
    };

    const toggleResponse = (id: string) => {
        set((state) => ({
            responders: state.responders.map((responder) =>
                responder.id === id
                    ? { ...responder, enabled: !responder.enabled }
                    : responder,
            ),
        }));
    };

    const removeResponder = (id: string) => {
        set((state) => ({
            responders: state.responders.filter(
                (responder) => responder.id !== id,
            ),
        }));
    };

    const hasChanged = (): boolean => {
        const { responders, initialResponders } = get();

        const withoutId = responders.filter(
            (res) => res.id !== defaultResponder.id,
        );
        const withoutIdOld = initialResponders.filter(
            (res) => res.id !== defaultResponder.id,
        );
        if (withoutId.length !== withoutIdOld.length) return true;

        const onlyEnabled = withoutId.map((res) => {
            return {
                id: res.id,
                enabled: res.enabled,
            };
        });

        const onlyEnabledold = withoutIdOld.map((res) => {
            return {
                id: res.id,
                enabled: res.enabled,
            };
        });

        return JSON.stringify(onlyEnabled) !== JSON.stringify(onlyEnabledold);
    };

    const resetResponder = (id: string) => {
        set((state) => {
            const { initialResponders, responders } = state;
            const initialResponder = initialResponders.find(
                (res) => res.id === id,
            );
            if (!initialResponder) {
                if (id !== defaultResponder.id) return state;
                return {
                    responders: responders.filter(
                        (responder) => responder.id !== id,
                    ),
                };
            }
            const updatedResponders = responders.map((responder) => {
                if (responder.id === id) {
                    return { ...initialResponder };
                }
                return responder;
            });

            return {
                ...state,
                responders: updatedResponders,
            };
        });
    };

    const resetData = () => {
        set((state) => {
            const { initialResponders, responders } = state;
            const initialMap = new Map(
                initialResponders.map((res) => [res.id, res]),
            );
            const updatedResponders = responders.map((responder) => {
                const initial = initialMap.get(responder.id);
                if (initial) {
                    return {
                        ...responder,
                        enabled: initial.enabled,
                    };
                }
                return responder;
            });

            const missingResponders = initialResponders.filter(
                (initialResponder) =>
                    !responders.some(
                        (responder) => responder.id === initialResponder.id,
                    ),
            );
            const finalResponders = [
                ...updatedResponders,
                ...missingResponders,
            ];

            return {
                ...state,
                responders: finalResponders,
            };
        });
    };

    const handleSave = async (t: ReturnType<typeof useTranslations>) => {
        const guildId = get().editorGuildId;
        const guild = guildId ? { id: guildId } : null;
        if (!guild?.id) {
            return;
        }
        const { addNotifications } = useNotificationsStore.getState();
        const { responders, initialResponders, isSaving } = get();
        if (isSaving) return;

        const toggle = responders
            .filter((responder) => {
                const initial = initialResponders.find(
                    (r) => r.id === responder.id,
                );
                return (
                    initial &&
                    JSON.stringify(responder) !== JSON.stringify(initial)
                );
            })
            .map((responder) => responder.id);

        const deleted = initialResponders
            .filter(
                (initialResponder) =>
                    !responders.some(
                        (responder) => responder.id === initialResponder.id,
                    ),
            )
            .map((responder) => responder.id);

        set({ isSaving: true });
        try {
            const payload = {
                toggle,
                deleted,
            };
            const response = await API.patch(
                `/guild/${guild.id}/auto-responder`,
                payload,
            );
            if (get().editorGuildId !== guild.id) return;
            set({ isSaving: false });
            if (response.status === 200) {
                set((state) => {
                    const updatedInitialResponders =
                        state.initialResponders.map((responder) => {
                            if (toggle.includes(responder.id)) {
                                return {
                                    ...responder,
                                    enabled: !responder.enabled,
                                };
                            }
                            return responder;
                        });
                    const finalInitialResponders =
                        updatedInitialResponders.filter(
                            (responder) => !deleted.includes(responder.id),
                        );
                    return {
                        ...state,
                        initialResponders: finalInitialResponders,
                    };
                });
                addNotifications({
                    type: "success",
                    time: 3500,
                    message: t("success.saved.message"),
                    title: t("success.saved.title"),
                });
            }
        } catch {
            set({ isSaving: false });
            addNotifications({
                type: "failed",
                time: 3500,
                message: t("failed.unknown.message"),
                title: t("success.unknown.title"),
            });
        }
    };

    return {
        editorGuildId: null,
        commitResponder: (responder) =>
            set((state) => {
                const replace = (items: Responder[]) =>
                    items.some((item) => item.id === responder.id)
                        ? items.map((item) =>
                              item.id === responder.id ? responder : item,
                          )
                        : [...items, responder];
                return {
                    responders: replace(
                        state.responders.filter(
                            (item) => item.id !== defaultResponder.id,
                        ),
                    ),
                    initialResponders: replace(
                        state.initialResponders.filter(
                            (item) => item.id !== defaultResponder.id,
                        ),
                    ),
                };
            }),
        initialResponders: [],
        responders: [],
        status: "loading",
        error: null,
        isSaving: false,
        setQueryResponders,
        searchForResponder,
        updateResponseType,
        updateResponseEmbed,
        changeTargetWord,
        updateResponseContent,
        addResponse,
        removeResponse,
        toggleChannelsState,
        toggleRolesState,
        addChannels,
        addRoles,
        toggleDeleteAfter,
        toggleCmdDelete,
        ChangeDeleteAfter,
        ChangeCmdDelete,
        updateTriggerType,
        updateRespondType,
        updateRespondId,
        toggleResponse,
        hasChanged,
        removeResponder,
        resetData,
        resetResponder,
        handleSave,
    };
});

export default useGuildResponderStore;
