"use client";

import { useLayoutEffect, useRef, type ReactNode } from "react";
import { Group, Rect, Transformer } from "react-konva";
import type Konva from "konva";

interface Bounds {
    x: number;
    y: number;
    width: number;
    height: number;
}

interface Props extends Bounds {
    id: string;
    selected: boolean;
    canvasWidth: number;
    canvasHeight: number;
    fontSize?: number;
    onSelect: () => void;
    onCommit: (bounds: Bounds, scaleY: number) => void;
    children: ReactNode;
}

const corners = ["top-left", "top-right", "bottom-left", "bottom-right"];
const imageAnchors = [
    ...corners,
    "middle-left",
    "middle-right",
    "top-center",
    "bottom-center",
];

export default function EditableElement({
    id,
    x,
    y,
    width,
    height,
    selected,
    canvasWidth,
    canvasHeight,
    fontSize,
    onSelect,
    onCommit,
    children,
}: Props) {
    const group = useRef<Konva.Group>(null);
    const transformer = useRef<Konva.Transformer>(null);

    useLayoutEffect(() => {
        const controls = transformer.current;
        if (!controls || !group.current) return;
        controls.nodes([group.current]);
        controls.moveToTop();
        return () => {
            controls.nodes([]);
        };
    }, [selected]);

    return (
        <>
            <Group
                ref={group}
                id={id}
                x={x}
                y={y}
                draggable
                onMouseDown={onSelect}
                onTouchStart={onSelect}
                onDragMove={({ currentTarget: node }) => {
                    node.position({
                        x: Math.max(0, Math.min(node.x(), canvasWidth - width)),
                        y: Math.max(
                            0,
                            Math.min(node.y(), canvasHeight - height),
                        ),
                    });
                }}
                onDragEnd={({ currentTarget: node }) => {
                    onCommit({ x: node.x(), y: node.y(), width, height }, 1);
                }}
                onTransformEnd={({ currentTarget: node }) => {
                    const scaleY = node.scaleY();
                    const bounds = {
                        x: node.x(),
                        y: node.y(),
                        width: width * node.scaleX(),
                        height: height * scaleY,
                    };
                    node.scale({ x: 1, y: 1 });
                    onCommit(bounds, scaleY);
                }}
            >
                <Rect width={width} height={height} fill="transparent" />
                {children}
            </Group>
            {selected && (
                <Transformer
                    ref={transformer}
                    rotateEnabled={false}
                    flipEnabled={false}
                    keepRatio
                    shiftBehavior="none"
                    enabledAnchors={
                        fontSize !== undefined ? corners : imageAnchors
                    }
                    anchorSize={10}
                    anchorFill="#171717"
                    anchorStroke="#f7a94b"
                    borderStroke="#f7a94b"
                    boundBoxFunc={(previous, next) => {
                        const layer = group.current?.getLayer();
                        if (!layer) return previous;
                        const scale = layer.getAbsoluteScale();
                        const nextWidth = next.width / scale.x;
                        const nextHeight = next.height / scale.y;
                        const left = next.x / scale.x;
                        const top = next.y / scale.y;
                        // Allow an existing partially off-canvas element to shrink back into view.
                        const epsilon = 0.001;
                        if (
                            nextWidth < 1 ||
                            nextHeight < 1 ||
                            left < Math.min(0, x) - epsilon ||
                            top < Math.min(0, y) - epsilon ||
                            left + nextWidth >
                                Math.max(canvasWidth, x + width) + epsilon ||
                            top + nextHeight >
                                Math.max(canvasHeight, y + height) + epsilon
                        )
                            return previous;
                        if (fontSize !== undefined) {
                            const nextFontSize =
                                (fontSize * nextHeight) / height;
                            if (nextFontSize < 1 || nextFontSize > 512)
                                return previous;
                        }
                        return next;
                    }}
                />
            )}
        </>
    );
}
