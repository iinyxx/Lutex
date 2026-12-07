"use client";
import AOS from "aos";
import { useEffect } from "react";
import useNotificationsStore from "@store/ui/NotificationsStore";
import Icons, { IconsInterface } from "./Icons";

export default function Notifications() {
    const { notifications } = useNotificationsStore();

    useEffect(() => {
        AOS.init({ duration: 400 });
    }, []);

    useEffect(() => {
        AOS.refresh();
    }, [notifications]);

    function getIcon(
        type: "success" | "failed" | "warning" | "normal",
    ): IconsInterface["IconName"] {
        return type === "success"
            ? "checkmark"
            : type === "failed"
              ? "x-sign"
              : type === "warning"
                ? "warning"
                : "bell";
    }

    function getProgressColor(
        type: "success" | "failed" | "warning" | "normal",
    ): string {
        if (type === "normal") return "card";
        if (type === "failed") return "danger";
        return type;
    }

    function getGradientClasses(
        type: "success" | "failed" | "warning" | "normal",
    ): string {
        switch (type) {
            case "success":
                return "before:from-success-glass before:via-success-glass/30";
            case "failed":
                return "before:from-danger-glass before:via-danger-glass/30";
            case "warning":
                return "before:from-warning-glass before:via-warning-glass/30";
            default:
                return "before:from-card-raised before:via-card-raised/30";
        }
    }

    return (
        <div className="fixed top-16 right-3 z-[60] space-y-4">
            {notifications.map((notification) => (
                <div
                    key={notification.id}
                    data-aos={
                        notification.isExiting ? "fade-right" : "fade-left"
                    }
                    className={`
                        relative
                        flex
                        flex-col
                        transition-transform
                        transform
                        shadow-2xl-black
                        bg-card
                        overflow-hidden
                        rounded-lg
                        before:absolute
                        before:inset-0
                        before:rounded-lg
                        before:bg-gradient-to-r
                        ${getGradientClasses(notification.type)}
                        before:to-transparent
                        before:opacity-70
                        before:-z-10
                        before:blur-lg
                        before:[--tw-gradient-from-position:0%]
                        before:[--tw-gradient-via-position:20%]
                        before:[--tw-gradient-to-position:70%]
                        max-h-[200px]
                        ${notification.isExiting ? "animate-fade-right" : ""}
                    `}
                >
                    <div className="flex items-center gap-4 px-4 py-3">
                        <div className="rounded-full bg-card-raised flex">
                            <span
                                className="rounded-full p-2 text-card"
                                style={{
                                    background: `var(--${getProgressColor(notification.type)}-glass)`,
                                }}
                            >
                                <Icons
                                    IconName={getIcon(notification.type)}
                                    height={
                                        notification.type === "success" ||
                                        notification.type === "failed"
                                            ? 20
                                            : 27
                                    }
                                    width={
                                        notification.type === "success" ||
                                        notification.type === "failed"
                                            ? 20
                                            : 27
                                    }
                                    style={{
                                        color:
                                            notification.type === "normal"
                                                ? "var(--foreground)"
                                                : `var(--${getProgressColor(notification.type)})`,
                                    }}
                                />
                            </span>
                        </div>
                        <div className="flex flex-col">
                            {notification.title && (
                                <h1
                                    className="text-lg"
                                    style={{
                                        color:
                                            notification.type === "normal"
                                                ? "var(--foreground)"
                                                : `var(--${getProgressColor(notification.type)})`,
                                    }}
                                >
                                    {notification.title}
                                </h1>
                            )}
                            {notification.message && (
                                <p className="text-description-color break-words">
                                    {notification.message}
                                </p>
                            )}
                        </div>
                    </div>
                    {notification.time === null ? (
                        <div className="relative h-1 w-full bg-card rounded-full overflow-hidden">
                            <div
                                className="absolute left-0 top-0 h-full w-full rounded-full animate-infiniteProgressBar"
                                style={{
                                    animationDuration: "2000ms",
                                    background:
                                        notification.type === "normal"
                                            ? "var(--foreground)"
                                            : `var(--${getProgressColor(notification.type)})`,
                                }}
                            ></div>
                        </div>
                    ) : (
                        <div className="relative h-1 w-full bg-card-raised rounded-full overflow-hidden">
                            <div
                                className="absolute left-0 top-0 h-full rounded-full animate-progressBar"
                                style={{
                                    animationDuration: `${notification.time - 50 || 2000}ms`,
                                    background: `var(--${getProgressColor(notification.type)})`,
                                }}
                            ></div>
                        </div>
                    )}
                </div>
            ))}
        </div>
    );
}
