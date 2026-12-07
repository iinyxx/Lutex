"use client";

import EditableElement from "./EditableElement";
import { Group, Image as KonvaImage } from "react-konva";
import useImage from "use-image";
import type { ImagesElements } from "@/global/store/database/guilds/welcomer/welcomer.store";

interface ImageNodeProps {
    id: string;
    image: ImagesElements;
    src: string;
    selected: boolean;
    canvasWidth: number;
    canvasHeight: number;
    onSelect: () => void;
    onChange: (image: ImagesElements) => void;
}

export default function ImageNode({
    id,
    image,
    src,
    selected,
    canvasWidth,
    canvasHeight,
    onSelect,
    onChange,
}: ImageNodeProps) {
    const [loadedImage] = useImage(src, "anonymous");
    const { width, height } = image;
    const radius =
        (Math.min(width, height) *
            Math.min(Math.max(Math.round(image.radius), 0), 50)) /
        100;

    return (
        <EditableElement
            id={id}
            {...image}
            selected={selected}
            canvasWidth={canvasWidth}
            canvasHeight={canvasHeight}
            onSelect={onSelect}
            onCommit={(bounds) => onChange({ ...image, ...bounds })}
        >
            <Group
                listening={false}
                clipFunc={(context) => {
                    context.beginPath();
                    if (image.radius >= 50) {
                        context.arc(
                            width / 2,
                            height / 2,
                            Math.min(width, height) / 2,
                            0,
                            Math.PI * 2,
                        );
                    } else {
                        context.roundRect(0, 0, width, height, radius);
                    }
                    context.closePath();
                }}
            >
                {loadedImage && (
                    <KonvaImage
                        image={loadedImage}
                        width={width}
                        height={height}
                    />
                )}
            </Group>
        </EditableElement>
    );
}
