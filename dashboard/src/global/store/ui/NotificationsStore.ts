import { create } from "zustand";

interface addNotificationsOptions {
    type: "failed" | "success" | "warning" | "normal";
    time: number | null;
    message: string | null;
    title: string | null;
}

interface Notification extends addNotificationsOptions {
    id: number;
    isExiting: boolean;
    timeoutId?: NodeJS.Timeout;
}

interface notificationsState {
    notifications: Notification[];
    addNotifications: (options: addNotificationsOptions) => number;
    removeNotification: (id: number) => void;
    updateNotification: (
        id: number,
        updatedOptions: Partial<addNotificationsOptions>,
    ) => void;
}

const useNotificationsStore = create<notificationsState>((set, get) => {
    const addNotifications = ({
        type,
        time,
        message,
        title,
    }: addNotificationsOptions): number => {
        const { notifications } = get();

        const id = Math.floor(100000 + Math.random() * 900000);

        const newNotification: Notification = {
            type,
            time,
            message,
            title,
            id,
            isExiting: false,
        };

        set({ notifications: [newNotification, ...notifications] });

        if (time !== null) {
            const timeoutId = setTimeout(() => {
                set((state) => ({
                    notifications: state.notifications.map((notification) =>
                        notification.id === newNotification.id
                            ? { ...notification, isExiting: true }
                            : notification,
                    ),
                }));

                setTimeout(() => {
                    set((state) => ({
                        notifications: state.notifications.filter(
                            (notification) =>
                                notification.id !== newNotification.id,
                        ),
                    }));
                }, 450);
            }, time);

            set((state) => ({
                notifications: state.notifications.map((notification) =>
                    notification.id === newNotification.id
                        ? { ...notification, timeoutId }
                        : notification,
                ),
            }));
        }

        return id;
    };

    const removeNotification = (id: number) => {
        set((state) => ({
            notifications: state.notifications.filter(
                (notification) => notification.id !== id,
            ),
        }));
    };

    const updateNotification = (
        id: number,
        updatedOptions: Partial<addNotificationsOptions>,
    ) => {
        const { notifications } = get();
        const notification = notifications.find(
            (notification) => notification.id === id,
        );

        if (!notification) return;

        if (updatedOptions.time !== undefined && notification.timeoutId) {
            clearTimeout(notification.timeoutId);
        }

        set((state) => ({
            notifications: state.notifications.map((notification) =>
                notification.id === id
                    ? { ...notification, ...updatedOptions }
                    : notification,
            ),
        }));

        if (updatedOptions.time !== undefined && updatedOptions.time !== null) {
            const newTimeoutId = setTimeout(() => {
                set((state) => ({
                    notifications: state.notifications.map((notification) =>
                        notification.id === id
                            ? { ...notification, isExiting: true }
                            : notification,
                    ),
                }));

                setTimeout(() => {
                    set((state) => ({
                        notifications: state.notifications.filter(
                            (notification) => notification.id !== id,
                        ),
                    }));
                }, 450);
            }, updatedOptions.time);

            set((state) => ({
                notifications: state.notifications.map((notification) =>
                    notification.id === id
                        ? { ...notification, timeoutId: newTimeoutId }
                        : notification,
                ),
            }));
        }
    };

    return {
        notifications: [],
        addNotifications,
        removeNotification,
        updateNotification,
    };
});

export default useNotificationsStore;
