import dynamic from "next/dynamic";
import React, { useId, useState } from "react";
import {
    Popover,
    PopoverContent,
    PopoverTrigger,
} from "@/components/ui/popover";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useTranslations } from "next-intl";

// Dynamically import the color picker components with SSR disabled
const Slider = dynamic(
    () => import("@uiw/react-color").then((mod) => mod.Slider),
    { ssr: false },
);
const Sketch = dynamic(
    () => import("@uiw/react-color").then((mod) => mod.Sketch),
    { ssr: false },
);
const Material = dynamic(
    () => import("@uiw/react-color").then((mod) => mod.Material),
    { ssr: false },
);
const Colorful = dynamic(
    () => import("@uiw/react-color").then((mod) => mod.Colorful),
    { ssr: false },
);
const Compact = dynamic(
    () => import("@uiw/react-color").then((mod) => mod.Compact),
    { ssr: false },
);
const Circle = dynamic(
    () => import("@uiw/react-color").then((mod) => mod.Circle),
    { ssr: false },
);
const Wheel = dynamic(
    () => import("@uiw/react-color").then((mod) => mod.Wheel),
    { ssr: false },
);
const Block = dynamic(
    () => import("@uiw/react-color").then((mod) => mod.Block),
    { ssr: false },
);
const Github = dynamic(
    () => import("@uiw/react-color").then((mod) => mod.Github),
    { ssr: false },
);
const Chrome = dynamic(
    () => import("@uiw/react-color").then((mod) => mod.Chrome),
    { ssr: false },
);

interface ColorPickerProps {
    color: string;
    type:
        | "Slider"
        | "Sketch"
        | "Material"
        | "Colorful"
        | "Compact"
        | "Circle"
        | "Wheel"
        | "Block"
        | "Github"
        | "Chrome";
    onChange?: (color: string) => void;
    element?: React.ReactElement;
    className?: string;
    background?: string;
    triggerBG?: string;
    triggerRadius?: string;
}

export default function ColorPicker({
    color,
    type,
    onChange,
    element,
    className,
    background = "bg-card-raised",
    triggerBG = "conic-gradient(#ff6f61, #f9d423, #88cc70, #4ab3d3, #1c7df7, #9146ff, #ff61a6, #ff6f61)",
    triggerRadius = "50%",
}: ColorPickerProps) {
    const handleChange = (colorResult: { hex: string }) => {
        setNewColor(colorResult.hex);
        onChange?.(colorResult.hex);
    };

    const [newColor, setNewColor] = useState(color);
    const [invalid, setInvalid] = useState(false);
    const inputId = useId();
    const errorId = `${inputId}-error`;
    const t = useTranslations("global.components.color_picker");

    return (
        <Popover
            onOpenChange={(open) => {
                if (open) {
                    setNewColor(color);
                    setInvalid(false);
                }
            }}
        >
            <PopoverTrigger asChild>
                {element ? (
                    React.cloneElement(
                        element as React.ReactElement<{ className?: string }>,
                        { className },
                    )
                ) : (
                    <button
                        type="button"
                        aria-label={t("choose")}
                        className={className}
                        style={{
                            background: triggerBG,
                            borderRadius: triggerRadius,
                            display: "flex",
                            justifyContent: "center",
                            alignItems: "center",
                        }}
                    />
                )}
            </PopoverTrigger>
            <PopoverContent
                align="end"
                sideOffset={8}
                className={`${background} z-[70] w-fit min-w-56 max-w-[calc(100vw-2rem)] rounded-xl p-3 shadow-xl`}
            >
                {(() => {
                    switch (type) {
                        case "Slider":
                            return (
                                <Slider color={color} onChange={handleChange} />
                            );
                        case "Sketch":
                            return (
                                <Sketch color={color} onChange={handleChange} />
                            );
                        case "Material":
                            return (
                                <Material
                                    color={color}
                                    onChange={handleChange}
                                />
                            );
                        case "Colorful":
                            return (
                                <Colorful
                                    color={color}
                                    onChange={handleChange}
                                />
                            );
                        case "Compact":
                            return (
                                <Compact
                                    color={color}
                                    onChange={handleChange}
                                />
                            );
                        case "Circle":
                            return (
                                <Circle color={color} onChange={handleChange} />
                            );
                        case "Wheel":
                            return (
                                <Wheel color={color} onChange={handleChange} />
                            );
                        case "Block":
                            return (
                                <Block color={color} onChange={handleChange} />
                            );
                        case "Github":
                            return (
                                <Github color={color} onChange={handleChange} />
                            );
                        case "Chrome":
                            return (
                                <Chrome color={color} onChange={handleChange} />
                            );
                        default:
                            return null;
                    }
                })()}
                <form
                    className="mt-3 space-y-1.5"
                    onSubmit={(event) => {
                        event.preventDefault();
                        const value = newColor.trim();
                        if (!/^#[0-9a-f]{6}$/i.test(value)) {
                            setInvalid(true);
                            return;
                        }
                        setInvalid(false);
                        onChange?.(value);
                    }}
                >
                    <label
                        htmlFor={inputId}
                        className="text-xs font-medium text-muted-foreground"
                    >
                        {t("hex")}
                    </label>
                    <div className="flex items-center gap-2">
                        <Input
                            id={inputId}
                            className="h-9 min-w-0 flex-1 rounded-lg font-mono text-sm"
                            value={newColor}
                            onChange={(event) => {
                                setNewColor(event.target.value);
                                setInvalid(false);
                            }}
                            placeholder="#4285F4"
                            aria-invalid={invalid}
                            aria-describedby={invalid ? errorId : undefined}
                            dir="ltr"
                        />
                        <Button
                            type="submit"
                            variant="secondary"
                            size="sm"
                            className="h-9 rounded-lg"
                        >
                            {t("apply")}
                        </Button>
                    </div>
                    {invalid && (
                        <p
                            id={errorId}
                            role="alert"
                            className="text-xs text-destructive"
                        >
                            {t("invalid")}
                        </p>
                    )}
                </form>
            </PopoverContent>
        </Popover>
    );
}
