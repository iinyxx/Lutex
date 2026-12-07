"use client";

import React, { useState } from "react";
import Icons, { IconsInterface } from "../../Icons";

interface BannerProps extends React.HTMLAttributes<HTMLDivElement> {
    title: string;
    enabled: boolean;
    description: string;
    icon?: IconsInterface["IconName"];
    background?: string;
    handleClick: () => void;
    children?: React.ReactNode;
    className?: string;
}

export default function BannerCheckbox({
    icon,
    title,
    description,
    background = "bg-card",
    enabled,
    handleClick,
    children,
    className = "",
    ...rest
}: BannerProps) {
    const [isAnimating, setIsAnimating] = useState(false);

    const handleAnimation = () => {
        if (enabled) {
            setIsAnimating(true);
            setTimeout(() => {
                setIsAnimating(false);
                handleClick();
            }, 200);
        } else {
            handleClick();
        }
    };

    return (
        <div
            className={`relative flex gap-3 w-full h-full ${background} rounded-lg border-[1px] border-border-transparent p-3 cursor-pointer ${className}`}
            onClick={handleAnimation}
            {...rest}
        >
            {enabled && (
                <span
                    className={`absolute top-[-5px] right-[-5px] bg-bot-color-glass text-bot-color-darker rounded-full p-1 flex items-center justify-center 
                        ${isAnimating ? "animate-[fadeOutScale_0.2s_ease-in-out_forwards]" : "animate-[fadeInScale_0.2s_ease-in-out_forwards]"}`}
                >
                    <Icons IconName="checkmark" height={16} width={16} />
                </span>
            )}
            {icon && (
                <div
                    className={`${
                        enabled && "text-bot-color duration-200 transition-all"
                    } flex justify-center items-start`}
                >
                    <span className="bg-card-raised p-2 rounded-lg inline-flex items-center justify-center">
                        <Icons IconName={icon} height={25} width={25} />
                    </span>
                </div>
            )}
            <div className="flex flex-col gap-0">
                <h1 className="text-header-color break-words">{title}</h1>
                <p className="text-sm break-words">{description}</p>
                {children}
            </div>
        </div>
    );
}
