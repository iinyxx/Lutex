"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Image as KonvaImage, Layer, Stage } from "react-konva";
import useImage from "use-image";
import type {
    Canvas,
    ImagesElements,
    TextElement,
} from "@/global/store/database/guilds/welcomer/welcomer.store";
import useGuildStore from "@/global/store/guild/guildStore";
import useSessionStore from "@/global/store/session/sessionStore";
import ImageNode from "./editor-elements/ImageNode";
import TextNode from "./editor-elements/TextNode";

export type CanvasSelection =
    | { type: "background" }
    | { type: "image"; key: "userImage" | "guildImage" }
    | { type: "text"; index: number };

interface CanvasComponentProps {
    data: Canvas;
    selected: CanvasSelection;
    zoom: number;
    previewMemberName: string;
    previewMemberUsername: string;
    previewGuildCount: number | null;
    previewAvatarUrl?: string;
    onSelect: (selection: CanvasSelection) => void;
    onChangeImage: (
        key: "userImage" | "guildImage",
        image: ImagesElements,
    ) => void;
    onChangeText: (index: number, text: TextElement) => void;
}

const getPreviewText = (
    text: string,
    guildName: string,
    memberName: string,
    memberUsername: string,
    memberCount: number | null,
) =>
    text
        .replaceAll("[memberName]", memberName)
        .replaceAll("[memberUsername]", memberUsername)
        .replaceAll("[memberId]", "123456789012345678")
        .replaceAll("[memberCreated]", "1609459200")
        .replaceAll("[member]", `@${memberName}`)
        .replaceAll("[guild]", guildName)
        .replaceAll(
            "[guildCount]",
            memberCount === null ? "[guildCount]" : String(memberCount),
        )
        .replaceAll("[inviterCode]", "abc123")
        .replaceAll("[inviteCode]", "abc123")
        .replaceAll("[inviterName]", "Sam")
        .replaceAll("[inviterUsername]", "sam")
        .replaceAll("[inviterId]", "987654321098765432")
        .replaceAll("[inviterCreated]", "1609459200")
        .replaceAll("[inviterJoined]", "1609459200")
        .replaceAll("[inviter]", "@Sam")
        .replaceAll("[fakeInvites]", "0")
        .replaceAll("[leaves]", "0")
        .replaceAll("[invites]", "12");

export default function CanvasComponent({
    data,
    selected,
    zoom,
    previewMemberName,
    previewMemberUsername,
    previewGuildCount,
    previewAvatarUrl,
    onSelect,
    onChangeImage,
    onChangeText,
}: CanvasComponentProps) {
    const previewRef = useRef<HTMLDivElement>(null);
    const [previewSize, setPreviewSize] = useState({ width: 0, height: 0 });
    const guild = useGuildStore((state) => state.guild);
    const user = useSessionStore((state) => state.user);
    const [backgroundImage] = useImage(
        data.background.url || "",
        "anonymous",
    );
    const memberImageUrl =
        previewAvatarUrl ??
        user?.image_url ??
        `https://cdn.discordapp.com/embed/avatars/${Math.abs(Number(user?.id?.slice(-1) ?? 0) % 6)}.png`;
    const guildImageUrl = guild?.icon
        ? `https://cdn.discordapp.com/icons/${guild.id}/${guild.icon}.webp?size=512`
        : "";

    useEffect(() => {
        const container = previewRef.current;
        if (!container) return;
        const resizeObserver = new ResizeObserver(([entry]) => {
            setPreviewSize({
                width: entry.contentRect.width,
                height: entry.contentRect.height,
            });
        });
        resizeObserver.observe(container);
        return () => resizeObserver.disconnect();
    }, []);

    const scale = useMemo(() => {
        if (!previewSize.width || !previewSize.height) return 0.1;
        const fit = Math.min(
            previewSize.width / data.width,
            previewSize.height / data.height,
        );
        return Math.max(0.05, fit * zoom);
    }, [data.height, data.width, previewSize, zoom]);
    const stageWidth = data.width * scale;
    const stageHeight = data.height * scale;

    const previewTexts = useMemo(
        () =>
            data.texts.map((text) =>
                getPreviewText(
                    text.text,
                    guild?.name ?? "Your server",
                    previewMemberName,
                    previewMemberUsername,
                    previewGuildCount,
                ),
            ),
        [
            data.texts,
            guild?.name,
            previewMemberName,
            previewMemberUsername,
            previewGuildCount,
        ],
    );

    return (
        <div
            ref={previewRef}
            className="h-[340px] overflow-auto rounded-xl border border-border/60 bg-[linear-gradient(45deg,#24242a_25%,transparent_25%),linear-gradient(-45deg,#24242a_25%,transparent_25%),linear-gradient(45deg,transparent_75%,#24242a_75%),linear-gradient(-45deg,transparent_75%,#24242a_75%)] bg-[position:0_0,0_8px,8px_-8px,-8px_0] bg-[size:16px_16px] p-6 sm:h-[460px]"
            aria-label="Welcome image canvas preview"
        >
            <div
                className="grid shrink-0 place-items-center"
                style={{
                    width: Math.max(previewSize.width, stageWidth),
                    height: Math.max(previewSize.height, stageHeight),
                }}
            >
                <Stage
                    width={stageWidth}
                    height={stageHeight}
                    onMouseDown={(event) => {
                        if (event.target === event.target.getStage())
                            onSelect({ type: "background" });
                    }}
                    onTouchStart={(event) => {
                        if (event.target === event.target.getStage())
                            onSelect({ type: "background" });
                    }}
                >
                    <Layer scaleX={scale} scaleY={scale}>
                            {backgroundImage && (
                                <KonvaImage
                                    image={backgroundImage}
                                    width={data.width}
                                    height={data.height}
                                    onClick={() => onSelect({ type: "background" })}
                                    onTap={() => onSelect({ type: "background" })}
                                />
                            )}
                            {data.userImage.enabled && (
                                <ImageNode
                                    id="welcomer-user-image"
                                    image={data.userImage}
                                    src={memberImageUrl}
                                    selected={selected.type === "image" && selected.key === "userImage"}
                                    canvasWidth={data.width}
                                    canvasHeight={data.height}
                                    onSelect={() => onSelect({ type: "image", key: "userImage" })}
                                    onChange={(image) => onChangeImage("userImage", image)}
                                />
                            )}
                            {data.guildImage.enabled && (
                                <ImageNode
                                    id="welcomer-guild-image"
                                    image={data.guildImage}
                                    src={guildImageUrl}
                                    selected={selected.type === "image" && selected.key === "guildImage"}
                                    canvasWidth={data.width}
                                    canvasHeight={data.height}
                                    onSelect={() => onSelect({ type: "image", key: "guildImage" })}
                                    onChange={(image) => onChangeImage("guildImage", image)}
                                />
                            )}
                            {data.texts.map((text, index) => (
                                <TextNode
                                    key={`welcomer-text-${index}`}
                                    id={`welcomer-text-${index}`}
                                    text={text}
                                    previewText={previewTexts[index]}
                                    selected={selected.type === "text" && selected.index === index}
                                    canvasWidth={data.width}
                                    canvasHeight={data.height}
                                    onSelect={() => onSelect({ type: "text", index })}
                                    onChange={(nextText) => onChangeText(index, nextText)}
                                />
                            ))}
                    </Layer>
                </Stage>
            </div>
        </div>
    );
}
