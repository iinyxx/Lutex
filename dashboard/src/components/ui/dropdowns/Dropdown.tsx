"use client";

import { useEffect, useRef, useState } from "react";
import Icons, { IconsInterface } from "../Icons";
import { useTranslations } from "next-intl";
import Image from "next/image";
import imporvedSearch from "@functions_javascript/strings/ImprovedSearch";

interface ListOptions {
    id: string;
    title?: string | null;
    description?: string | null;
    icon?: IconsInterface["IconName"] | string | null;
    size?: number;
}

interface DropdownOptions extends React.HTMLAttributes<HTMLDivElement> {
    list: ListOptions[];
    selected: string[];
    listChanged: (option: string[]) => void;
    showSelected?: boolean;
    disabled?: boolean;
    title?: string;
    background?: string;
    type?: "normal" | "above";
    maxHeight?: number;
    zIndex?: string;
    loading?: boolean;
}

export default function Dropdown({
    list,
    selected,
    showSelected = false,
    disabled = false,
    title,
    background = "bg-secondary",
    type = "above",
    maxHeight = 300,
    listChanged,
    zIndex = "z-10",
    loading = false,
    ...rest
}: DropdownOptions) {
    const t = useTranslations("global.components.dropdown");

    const [toggleDropdown, setToggleDropdown] = useState(false);
    const [filter, setFilter] = useState<string | null>(null);

    const dropdownRef = useRef<HTMLDivElement | null>(null);

    useEffect(() => {
        if (disabled) setToggleDropdown(false);
    }, [disabled]);

    const handleItemClicked = (item: ListOptions | null) => {
        if (!item) return;
        listChanged([item.id]);
        setToggleDropdown(false); // Close dropdown after selection
    };

    const filteredList = list.filter((listI) => {
        if (!showSelected && selected.includes(listI.id)) {
            return false;
        }
        if (
            filter &&
            !imporvedSearch(listI.title || listI.description || "", filter)
        ) {
            return false;
        }
        return true;
    }) as ListOptions[];

    const searchWithId = (id: string) => {
        const idFound = list.find((item) => item.id === id);
        if (!idFound) {
            return {
                id: "",
                title: "not-found",
                description: null,
                icon: null,
            };
        }
        return idFound;
    };

    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (
                dropdownRef.current &&
                !dropdownRef.current.contains(event.target as Node)
            ) {
                setToggleDropdown(false);
            }
        };

        if (toggleDropdown) {
            document.addEventListener("mousedown", handleClickOutside);
        } else {
            document.removeEventListener("mousedown", handleClickOutside);
        }

        return () => {
            document.removeEventListener("mousedown", handleClickOutside);
        };
    }, [toggleDropdown]);

    return (
        <div
            className={`${loading ? `primary-loading-div` : "relative"} ${zIndex}`}
            {...rest}
            ref={dropdownRef}
        >
            <div
                className={`flex ${background} w-full rounded-lg items-center flex-wrap gap-2 p-3 border-[1px] border-border-transparent cursor-pointer`}
                onClick={() => !disabled && setToggleDropdown(!toggleDropdown)}
            >
                {selected?.map((item: string, index) => {
                    const foundItem = searchWithId(item);
                    return (
                        <div
                            key={index}
                            className={`relative flex items-center gap-2 p-2 ${(selected.length || 0) > 1 && "bg-card-raised"} rounded-lg group`}
                        >
                            {foundItem?.icon &&
                                (foundItem.icon.startsWith("http") ||
                                foundItem.icon.includes("/") ? (
                                    <Image
                                        src={foundItem.icon}
                                        height={30}
                                        width={30}
                                        quality={100}
                                        alt=""
                                        className="rounded-sm"
                                    />
                                ) : (
                                    <Icons
                                        IconName={
                                            foundItem.icon as IconsInterface["IconName"]
                                        }
                                        height={20}
                                        width={20}
                                    />
                                ))}
                            <p className="text-sm text-header-color">
                                {foundItem?.title || t("item_not_found")}
                            </p>
                        </div>
                    );
                })}
                <input
                    value={filter || ""}
                    onChange={(e) => setFilter(e.target.value)}
                    className={`h-full min-w-[50px] flex-grow bg-transparent py-2 px-2 rounded-lg outline-none border-none text-sm`}
                    style={{
                        flexBasis:
                            filter && filter?.length > 0 ? "auto" : "50px",
                    }}
                    placeholder={
                        selected.length > 0 ? "" : title || t("select_items")
                    }
                    onClick={(e) => toggleDropdown && e.stopPropagation()}
                />
                <div className="mr-auto ml-0 flex gap-2 items-center">
                    <div className="w-[1px] h-5 bg-border-transparent" />
                    <span
                        className={`${!toggleDropdown ? "rotate-[-90deg]" : "rotate-90"} transition-all duration-200`}
                    >
                        <Icons IconName="chevron-back" height={20} width={20} />
                    </span>
                </div>
            </div>

            {toggleDropdown && (
                <div
                    className={`flex flex-col gap-2 ${background} p-2 rounded-lg border-[1px] border-border-transparent ${type === "above" ? "absolute w-full left-0 top-full" : ""} overflow-y-scroll mt-1 z-20`}
                    style={{
                        maxHeight: maxHeight,
                    }}
                >
                    {filteredList.length === 0 ? (
                        <div className="flex items-center justify-center w-full h-full">
                            {t("no_items")}
                        </div>
                    ) : (
                        <div className="flex flex-col gap-2">
                            {filteredList.map((item, index) => (
                                <div
                                    key={index}
                                    className="flex items-center rounded-lg gap-3 px-2 py-3 hover:bg-card-raised w-full transition-all duration-200 cursor-pointer text-description-color text-sm hover:text-header-color"
                                    onClick={() => handleItemClicked(item)}
                                >
                                    {item.icon &&
                                        (item.icon.startsWith("http") ||
                                        item.icon.includes("/") ? (
                                            <Image
                                                src={item.icon}
                                                height={40}
                                                width={40}
                                                quality={100}
                                                alt=""
                                                className="rounded-lg"
                                            />
                                        ) : (
                                            <Icons
                                                IconName={
                                                    item.icon as IconsInterface["IconName"]
                                                }
                                                height={item?.size || 20}
                                                width={item?.size || 20}
                                            />
                                        ))}
                                    <div className="flex flex-col">
                                        <h1 className="text-lg text-header-color">
                                            {item.title}
                                        </h1>
                                        {item.description && (
                                            <p className="text-sm text-description-color">
                                                {item.description}
                                            </p>
                                        )}
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            )}
        </div>
    );
}
