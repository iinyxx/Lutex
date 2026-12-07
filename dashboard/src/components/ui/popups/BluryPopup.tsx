"use client";

import React, { useCallback } from "react";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";

interface PopupProps extends React.HTMLAttributes<HTMLDivElement> {
    state: boolean;
    onClose: () => void;
    children: React.ReactNode;
    background?: string;
    maxWidth?: string;
    maxHeight?: string;
    closeOnClickOutside?: boolean;
    excludeIds?: string[];
}

const Popup: React.FC<PopupProps> = ({
    state,
    onClose,
    children,
    background = "bg-card",
    maxWidth = "max-w-[90vw]",
    maxHeight = "max-h-[70vh]",
    closeOnClickOutside = true,
    excludeIds = ["save_ui"],
    className = "",
    ...props
}) => {
    const handleInteractOutside = useCallback(
        (e: Event) => {
            if (!closeOnClickOutside) {
                e.preventDefault();
                return;
            }

            const target = e.target as HTMLElement;
            let currentElement: HTMLElement | null = target;

            while (currentElement) {
                if (
                    currentElement.id &&
                    excludeIds.includes(currentElement.id)
                ) {
                    e.preventDefault();
                    e.stopPropagation();
                    return;
                }
                currentElement = currentElement.parentElement;
            }
        },
        [closeOnClickOutside, excludeIds],
    );

    return (
        <Dialog open={state} onOpenChange={(open) => !open && onClose()}>
            <DialogTitle className="sr-only"></DialogTitle>
            <DialogContent
                onInteractOutside={handleInteractOutside}
                className={`${background} ${maxWidth} ${maxHeight} rounded-lg overflow-scroll ${className}`}
                {...props}
            >
                {children}
            </DialogContent>
        </Dialog>
    );
};

export default Popup;
