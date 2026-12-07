"use client";

import type { WelcomeText as TextElement } from "@lutex/contracts/welcomer-canvas";
import { create } from "zustand";
import axios, { AxiosError } from "axios";
import API from "@axios/api";
// import useSessionStore from "@/global/store/session/sessionStore";
import _ from "lodash";
import { useTranslations } from "next-intl";
import useNotificationsStore from "@/global/store/ui/NotificationsStore";
import CDN from "@/axios/cdn";

interface ErrorResponse {
    ok: boolean;
    errors: string;
}

export type { WelcomeText as TextElement } from "@lutex/contracts/welcomer-canvas";

export interface ImagesElements {
    height: number;
    width: number;
    radius: number;
    x: number;
    y: number;
    enabled: boolean;
}

export interface Canvas {
    height: number;
    width: number;
    background: {
        type: 1 | 2; // 1 for transparent, 2 for image
        url: string;
    };
    texts: TextElement[];
    userImage: ImagesElements;
    guildImage: ImagesElements;
}

interface IWelcomerInformation {
    enabled: boolean;
    type: 1 | 2 | 3; //after text - before text - channel
    channel: string;
    canvas: Canvas;
}

export interface TextConfigs {
    enabled: boolean;
    normal: string;
    bot: string;
    self: string;
    vanity: string;
    unknown: string;
    channel: string;
}

interface welcomerInterface {
    dmWelcomer: TextConfigs;
    welcomerImage: IWelcomerInformation;
    welcomerText: TextConfigs;
    goodbye: TextConfigs;
}

interface WelcomerState {
    editorGuildId: string | null;
    welcomer: welcomerInterface | null;
    initialWelcomer: welcomerInterface | null;
    status: "loading" | "loaded" | "error" | "forbidden";
    error: string | null;
    isSaving: boolean;
    setQueryWelcomer: (guildId: string, data: welcomerInterface | null) => void;
    updateWelcomerCanvasType: (type: 1 | 2) => void;
    updateCanvasHeight: (height: number) => void;
    updateCanvasWidth: (width: number) => void;
    updateCanvasBackground: (url: string) => void;
    updateElementLabel: (index: number, label: string) => void;
    updateTextElementProperties: (
        index: number,
        properties: Partial<
            Pick<
                TextElement,
                "x" | "y" | "width" | "color" | "wrap" | "align" | "fontSize"
            >
        >,
    ) => void;
    addTextElement: (newTextElement: Omit<TextElement, "type">) => void;
    deleteTextElement: (index: number) => void;
    updateImageElementProperties: (
        index: number,
        type: "userImage" | "guildImage",
        properties: Partial<
            Pick<
                ImagesElements,
                "x" | "y" | "width" | "height" | "radius" | "enabled"
            >
        >,
    ) => void;
    updateWelcomerImageType: (type: 1 | 2 | 3) => void;
    updateWelcomerImageChannel: (channel: string) => void;
    toggleWelcomerImage: () => void;
    updateText: (
        type: "dmWelcomer" | "welcomerText" | "goodbye",
        joinType: "normal" | "bot" | "self" | "vanity" | "unknown",
        newText: string,
    ) => void;
    toggleText: (type: "dmWelcomer" | "welcomerText" | "goodbye") => void;
    updateWelcomerChannel: (
        type: "dmWelcomer" | "welcomerText" | "goodbye",
        newChannel: string,
    ) => void;
    hasDataChanged: () => boolean;
    resetData: () => void;
    saveData: (t: ReturnType<typeof useTranslations>) => Promise<void>;
}

const defaultTexts: welcomerInterface["welcomerText"] = {
    enabled: false,
    normal: "Welcome [member] to [guild], you were invited by [inviterName] who has [invites]",
    bot: "[member] has been added by [inviter]",
    self: "[member] has joined [guild], he invited himself",
    vanity: "[member] has joined using the vanity invite",
    unknown: "[member] has joined, can not figure out the inviter",
    channel: "",
};

const useGuildWelcomer = create<WelcomerState>((set, get) => {
    const setQueryWelcomer = (
        guildId: string,
        data: welcomerInterface | null,
    ) => {
        const current = get();
        if (
            current.editorGuildId === guildId &&
            JSON.stringify(current.welcomer) !==
                JSON.stringify(current.initialWelcomer)
        )
            return;
        const welcomer = {
            dmWelcomer: data?.dmWelcomer ?? defaultWelcomerData.dmWelcomer,
            welcomerImage:
                data?.welcomerImage ?? defaultWelcomerData.welcomerImage,
            goodbye: data?.goodbye ?? defaultWelcomerData.goodbye,
            welcomerText:
                data?.welcomerText ?? defaultWelcomerData.welcomerText,
        };
        set({
            editorGuildId: guildId,
            welcomer,
            initialWelcomer: welcomer,
            isSaving:
                current.editorGuildId === guildId ? current.isSaving : false,
            status: "loaded",
            error: null,
        });
    };

    const defaultWelcomerData: welcomerInterface = {
        dmWelcomer: defaultTexts,
        welcomerText: defaultTexts,
        goodbye: defaultTexts,
        welcomerImage: {
            enabled: false,
            type: 1,
            channel: "",
            canvas: {
                height: 250,
                width: 550,
                background: {
                    type: 1,
                    url: "",
                },
                userImage: {
                    x: 21,
                    y: 20,
                    height: 81,
                    width: 81,
                    radius: 50,
                    enabled: true,
                },
                guildImage: {
                    x: 493,
                    y: 0,
                    height: 56,
                    width: 56,
                    radius: 50,
                    enabled: true,
                },
                texts: [
                    {
                        text: "[memberName]",
                        x: 114,
                        y: 39,
                        width: 145,
                        color: "#52525b",
                        fontSize: 20,
                        wrap: true,
                        align: "left",
                    },
                    {
                        text: "#[guildCount]",
                        x: 114,
                        y: 69,
                        width: 100,
                        color: "#ffffff",
                        fontSize: 15,
                        wrap: true,
                        align: "left",
                    },
                    {
                        text: "Welcome to [guild]!",
                        x: 47,
                        y: 155,
                        width: 455,
                        color: "#ffffff",
                        fontSize: 29,
                        wrap: true,
                        align: "center",
                    },
                ],
            },
        },
    };

    const updateWelcomerCanvasType = (type: 1 | 2) => {
        set((state) => {
            const newType = type;
            return {
                welcomer: {
                    ...state.welcomer!,
                    welcomerImage: {
                        ...state.welcomer!.welcomerImage,
                        canvas: {
                            ...state.welcomer!.welcomerImage.canvas,
                            background: {
                                ...state.welcomer!.welcomerImage.canvas
                                    .background,
                                type: newType,
                                url:
                                    newType === 1
                                        ? ""
                                        : state.welcomer!.welcomerImage.canvas
                                              .background.url,
                            },
                        },
                    },
                },
            };
        });
    };

    const updateCanvasBackground = (url: string) => {
        set((state) => {
            return {
                welcomer: {
                    ...state.welcomer!,
                    welcomerImage: {
                        ...state.welcomer!.welcomerImage,
                        canvas: {
                            ...state.welcomer!.welcomerImage.canvas,
                            background: {
                                ...state.welcomer!.welcomerImage.canvas
                                    .background,
                                url,
                            },
                        },
                    },
                },
            };
        });
    };

    const updateCanvasHeight = (height: number) => {
        if (!Number.isFinite(height) || height < 1 || height > 1000) return;
        set((state) => {
            if (!state.welcomer || !state.welcomer.welcomerImage) return state;

            const newState = {
                welcomer: {
                    ...state.welcomer,
                    welcomerImage: {
                        ...state.welcomer.welcomerImage,
                        canvas: {
                            ...state.welcomer.welcomerImage.canvas,
                            height,
                        },
                    },
                },
            };

            return newState;
        });
    };

    const updateCanvasWidth = (width: number) => {
        if (!Number.isFinite(width) || width < 1 || width > 1000) return;
        set((state) => {
            if (!state.welcomer || !state.welcomer.welcomerImage) return state;
            return {
                welcomer: {
                    ...state.welcomer,
                    welcomerImage: {
                        ...state.welcomer.welcomerImage,
                        canvas: {
                            ...state.welcomer.welcomerImage.canvas,
                            width,
                        },
                    },
                },
            };
        });
    };

    const updateElementLabel = (index: number, label: string) => {
        set((state) => {
            if (!state.welcomer || !state.welcomer.welcomerImage) {
                return state;
            }

            const updatedElements =
                state.welcomer.welcomerImage.canvas.texts.map((el, i) =>
                    i === index ? { ...el, text: label } : el,
                );

            return {
                welcomer: {
                    ...state.welcomer,
                    welcomerImage: {
                        ...state.welcomer.welcomerImage,
                        canvas: {
                            ...state.welcomer.welcomerImage.canvas,
                            texts: updatedElements,
                        },
                    },
                },
            };
        });
    };

    const updateTextElementProperties = (
        index: number,
        properties: Partial<
            Pick<
                TextElement,
                "x" | "y" | "width" | "color" | "wrap" | "align" | "fontSize"
            >
        >,
    ) => {
        set((state) => {
            if (!state.welcomer || !state.welcomer.welcomerImage) {
                return state;
            }

            const elements = [...state.welcomer.welcomerImage.canvas.texts];
            if (elements[index]) {
                elements[index] = {
                    ...elements[index],
                    ...properties,
                };
            }

            return {
                welcomer: {
                    ...state.welcomer,
                    welcomerImage: {
                        ...state.welcomer.welcomerImage,
                        canvas: {
                            ...state.welcomer.welcomerImage.canvas,
                            texts: elements,
                        },
                    },
                },
            };
        });
    };

    const addTextElement = (newTextElement: Omit<TextElement, "type">) => {
        set((state) => {
            if (!state.welcomer) return state;

            const elements: TextElement[] = [
                ...state.welcomer.welcomerImage.canvas.texts,
                { ...newTextElement },
            ];

            return {
                welcomer: {
                    ...state.welcomer,
                    welcomerImage: {
                        ...state.welcomer.welcomerImage,
                        canvas: {
                            ...state.welcomer.welcomerImage.canvas,
                            texts: elements,
                        },
                    },
                },
            };
        });
    };

    const deleteTextElement = (index: number) => {
        set((state) => {
            const elements = state.welcomer!.welcomerImage.canvas.texts.filter(
                (_, i) => i !== index,
            );
            return {
                welcomer: {
                    ...state.welcomer!,
                    welcomerImage: {
                        ...state.welcomer!.welcomerImage,
                        canvas: {
                            ...state.welcomer!.welcomerImage.canvas,
                            texts: elements,
                        },
                    },
                },
            };
        });
    };

    const updateImageElementProperties = (
        _index: number,
        type: "userImage" | "guildImage",
        properties: Partial<
            Pick<
                ImagesElements,
                "x" | "y" | "width" | "height" | "radius" | "enabled"
            >
        >,
    ) => {
        set((state) => {
            if (!state.welcomer || !state.welcomer.welcomerImage) {
                return state;
            }

            const canvas = state.welcomer.welcomerImage.canvas;

            const element = { ...canvas[type], ...properties };

            // Return the updated state
            return {
                welcomer: {
                    ...state.welcomer,
                    welcomerImage: {
                        ...state.welcomer.welcomerImage,
                        canvas: {
                            ...canvas,
                            [type]: element,
                        },
                    },
                },
            };
        });
    };

    const updateWelcomerImageType = (type: 1 | 2 | 3) => {
        set((state) => {
            if (!state.welcomer || !state.welcomer.welcomerImage) return state;

            return {
                welcomer: {
                    ...state.welcomer,
                    welcomerImage: {
                        ...state.welcomer.welcomerImage,
                        type,
                    },
                },
            };
        });
    };

    const updateWelcomerImageChannel = (channel: string) => {
        set((state) => {
            if (!state.welcomer || !state.welcomer.welcomerImage) return state;

            return {
                welcomer: {
                    ...state.welcomer,
                    welcomerImage: {
                        ...state.welcomer.welcomerImage,
                        channel:
                            channel === state.welcomer.welcomerImage.channel
                                ? ""
                                : channel,
                    },
                },
            };
        });
    };

    const toggleWelcomerImage = () => {
        set((state) => {
            if (!state.welcomer || !state.welcomer.welcomerImage) return state;

            return {
                welcomer: {
                    ...state.welcomer,
                    welcomerImage: {
                        ...state.welcomer.welcomerImage,
                        enabled: !state.welcomer.welcomerImage.enabled,
                    },
                },
            };
        });
    };

    const updateText = (
        type: "dmWelcomer" | "welcomerText" | "goodbye",
        joinType: "normal" | "bot" | "self" | "vanity" | "unknown",
        newText: string,
    ) => {
        if (newText.length > 3000) return;
        set((state) => {
            if (!state.welcomer || !state.welcomer.welcomerImage) return state;

            return {
                welcomer: {
                    ...state.welcomer,
                    [type]: {
                        ...state.welcomer[type],
                        [joinType]: newText,
                    },
                },
            };
        });
    };

    const toggleText = (type: "dmWelcomer" | "welcomerText" | "goodbye") => {
        set((state) => {
            if (!state.welcomer || !state.welcomer.welcomerImage) return state;

            return {
                welcomer: {
                    ...state.welcomer,
                    [type]: {
                        ...state.welcomer[type],
                        enabled: !state.welcomer[type].enabled,
                    },
                },
            };
        });
    };

    const updateWelcomerChannel = (
        type: "dmWelcomer" | "welcomerText" | "goodbye",
        newChannel: string,
    ) => {
        set((state) => {
            if (!state.welcomer) return state;

            if (state.welcomer[type]) {
                const currentChannel = state.welcomer[type].channel;

                const updatedChannel =
                    currentChannel === newChannel ? "" : newChannel;

                return {
                    welcomer: {
                        ...state.welcomer,
                        [type]: {
                            ...state.welcomer[type],
                            channel: updatedChannel,
                        },
                    },
                };
            }

            return state;
        });
    };

    const hasDataChanged = (): boolean => {
        const { welcomer, initialWelcomer } = get();
        return !_.isEqual(welcomer, initialWelcomer);
    };

    const resetData = () => {
        const { initialWelcomer } = get();
        set({ welcomer: _.cloneDeep(initialWelcomer) });
    };

    const handleImageUpload = async (
        blobURL: string,
    ): Promise<{ url: string } | null> => {
        try {
            const guildId = get().editorGuildId;
            const guild = guildId ? { id: guildId } : null;
            if (!guild?.id) {
                return null;
            }
            const response = await fetch(blobURL);
            const blob = await response.blob();
            const formData = new FormData();
            const file = new File([blob], "background.png", {
                type: blob.type || "image/png",
                lastModified: Date.now(),
            });
            formData.append("images", file, file.name);
            const uploadResponse = await CDN.post(
                `/welcomer/${guild?.id}`,
                formData,
                {
                    headers: { "Content-Type": "multipart/form-data" },
                },
            );
            URL.revokeObjectURL(blobURL);
            return { url: uploadResponse.data.fileUrl };
        } catch {
            set({ isSaving: false });
            return null;
        }
    };

    const saveData = async (t: ReturnType<typeof useTranslations>) => {
        const guildId = get().editorGuildId;
        const guild = guildId ? { id: guildId } : null;
        if (!guild?.id) {
            return;
        }
        const { welcomer, isSaving } = get();
        if (isSaving) return;
        const { addNotifications, updateNotification } =
            useNotificationsStore.getState();
        set({ isSaving: true });
        let noti = undefined;
        const finalWelcomer = _.cloneDeep(welcomer ?? defaultWelcomerData);

        try {
            if (
                welcomer &&
                welcomer.welcomerImage?.canvas.background.url.startsWith(
                    "blob:",
                )
            ) {
                noti = addNotifications({
                    type: "warning",
                    time: null,
                    title: t("upload.warning.loading.title"),
                    message: t("upload.warning.loading.description"),
                });
                const uploadResult = await handleImageUpload(
                    welcomer.welcomerImage.canvas.background.url,
                );
                if (!uploadResult) {
                    updateNotification(noti, {
                        type: "failed",
                        time: 3000,
                        title: t("upload.failed.upload_failed.title"),
                        message: t("upload.failed.upload_failed.description"),
                    });
                    return;
                }
                if (finalWelcomer.welcomerImage) {
                    finalWelcomer.welcomerImage.canvas.background.url =
                        uploadResult.url;
                }
                updateCanvasBackground(uploadResult.url);
                updateNotification(noti, {
                    type: "warning",
                    title: t("warning.saving.title"),
                    message: t("warning.saving.description"),
                    time: null,
                });
            }

            const savingReq = await API.patch(
                `/guild/${guild.id}/welcomer`,
                finalWelcomer,
            );
            if (get().editorGuildId !== guild.id) return;
            if (savingReq.status === 200) {
                if (noti) {
                    updateNotification(noti, {
                        type: "success",
                        title: t("success.saved.title"),
                        message: t("success.saved.description"),
                        time: 4000,
                    });
                } else {
                    addNotifications({
                        type: "success",
                        title: t("success.saved.title"),
                        message: t("success.saved.description"),
                        time: 4000,
                    });
                }
                set({ initialWelcomer: finalWelcomer });
            }
        } catch (error) {
            const axiosError = error as AxiosError;
            const responseData = axiosError.response?.data as
                | ErrorResponse
                | undefined;
            const errorMessage = responseData ? responseData.errors : "";
            let enM = "unknown";
            switch (errorMessage) {
                case "height and width must be less than 1000":
                    enM = "sizes";
                    break;
                case "text must not exceed 3000 characters":
                    enM = "length";
                    break;
            }
            const titleToast = `failed.${enM}.title`;
            const messageToast = `failed.${enM}.description`;
            addNotifications({
                type: "failed",
                time: 3500,
                title: t(titleToast),
                message: t(messageToast),
            });
        }
        set({ isSaving: false });
    };

    return {
        editorGuildId: null,
        welcomer: defaultWelcomerData,
        initialWelcomer: defaultWelcomerData,
        status: "loading",
        error: null,
        isSaving: false,
        setQueryWelcomer,
        updateWelcomerCanvasType,
        updateCanvasHeight,
        updateCanvasWidth,
        updateCanvasBackground,
        updateElementLabel,
        updateTextElementProperties,
        addTextElement,
        deleteTextElement,
        updateImageElementProperties,
        updateWelcomerImageType,
        updateWelcomerImageChannel,
        toggleWelcomerImage,
        updateText,
        toggleText,
        updateWelcomerChannel,
        hasDataChanged,
        resetData,
        saveData,
    };
});

export default useGuildWelcomer;
