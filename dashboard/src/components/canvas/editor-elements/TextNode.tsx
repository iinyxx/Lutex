"use client";

import { useEffect, useMemo, useState } from "react";
import {
    drawWelcomeText,
    layoutWelcomeText,
    welcomeFont,
} from "@lutex/contracts/welcomer-canvas";
import { Shape } from "react-konva";
import EditableElement from "./EditableElement";
import type { TextElement } from "@/global/store/database/guilds/welcomer/welcomer.store";

interface TextNodeProps {
    id: string;
    text: TextElement;
    previewText: string;
    selected: boolean;
    canvasWidth: number;
    canvasHeight: number;
    onSelect: () => void;
    onChange: (text: TextElement) => void;
}

export default function TextNode({
    id,
    text,
    previewText,
    selected,
    canvasWidth,
    canvasHeight,
    onSelect,
    onChange,
}: TextNodeProps) {
    const [fontReady, setFontReady] = useState(false);
    useEffect(() => {
        void document.fonts
            .load(welcomeFont(16))
            .then(() => setFontReady(true));
    }, []);

    const layout = useMemo(() => {
        const ctx =
            typeof document === "undefined"
                ? null
                : document.createElement("canvas").getContext("2d");
        return ctx && layoutWelcomeText(ctx, { ...text, text: previewText });
    }, [fontReady, previewText, text]);

    if (!layout) return null;

    return (
        <EditableElement
            id={id}
            x={text.x}
            y={text.y}
            width={Math.max(1, text.width)}
            height={layout.height}
            fontSize={text.fontSize}
            selected={selected}
            canvasWidth={canvasWidth}
            canvasHeight={canvasHeight}
            onSelect={onSelect}
            onCommit={(bounds, scaleY) =>
                onChange({
                    ...text,
                    x: bounds.x,
                    y: bounds.y,
                    width: bounds.width,
                    fontSize: text.fontSize * scaleY,
                })
            }
        >
            <Shape
                width={text.width}
                height={layout.height}
                listening={false}
                sceneFunc={(context) =>
                    drawWelcomeText(context._context, text, layout)
                }
            />
        </EditableElement>
    );
}
