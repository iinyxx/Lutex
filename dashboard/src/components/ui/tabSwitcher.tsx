"use client";

import React, {
    useEffect,
    useLayoutEffect,
    useRef,
    useState,
    useCallback,
} from "react";
import { motion } from "framer-motion";
import { useDir } from "@/contexts/DirContext";

interface Tab {
    label: string;
    id: string;
    component?: React.ReactNode;
}

interface TabsSwitcherProps {
    tabs: Tab[];
    selectedTab: Tab;
    onTabChange: (selectedTab: Tab) => void;
}

const TabsSwitcher: React.FC<TabsSwitcherProps> = ({
    tabs,
    selectedTab,
    onTabChange,
}) => {
    const [underlineStyle, setUnderlineStyle] = useState({});
    const [contentHeight, setContentHeight] = useState<number>();
    const tabsContainerRef = useRef<HTMLDivElement>(null);
    const contentRef = useRef<HTMLDivElement>(null);
    const dir = useDir();

    const updateUnderlinePosition = useCallback(() => {
        if (tabsContainerRef.current) {
            const activeTabElement = tabsContainerRef.current.querySelector(
                `[data-id="${selectedTab.id}"]`,
            );
            if (activeTabElement) {
                const tabRect = activeTabElement.getBoundingClientRect();
                const containerRect =
                    tabsContainerRef.current.getBoundingClientRect();

                if (dir === "ltr") {
                    setUnderlineStyle({
                        left: tabRect.left - containerRect.left,
                        width: tabRect.width,
                    });
                } else {
                    setUnderlineStyle({
                        right: containerRect.right - tabRect.right,
                        width: tabRect.width,
                    });
                }
            }
        }
    }, [selectedTab.id, dir]);

    useEffect(() => {
        updateUnderlinePosition();
        const container = tabsContainerRef.current;
        const resizeObserver = new ResizeObserver(() => {
            updateUnderlinePosition();
        });

        if (container) {
            resizeObserver.observe(container);
            container.addEventListener("scroll", updateUnderlinePosition);
            return () => {
                resizeObserver.unobserve(container);
                container.removeEventListener(
                    "scroll",
                    updateUnderlinePosition,
                );
            };
        }

        return () => {
            resizeObserver.disconnect();
        };
    }, [updateUnderlinePosition]);

    const handleTabClick = (tabId: string) => {
        const clickedTab = tabs.find((tab) => tab.id === tabId);
        if (clickedTab) {
            onTabChange(clickedTab);
        }
    };

    const selectedTabIndex = tabs.findIndex((tab) => tab.id === selectedTab.id);

    useLayoutEffect(() => {
        const selectedPanel = contentRef.current?.querySelector<HTMLElement>(
            `[data-tab-panel="${selectedTab.id}"]`,
        );
        if (!selectedPanel) return;

        const updateContentHeight = () => {
            setContentHeight(selectedPanel.getBoundingClientRect().height);
        };

        updateContentHeight();
        const resizeObserver = new ResizeObserver(updateContentHeight);
        resizeObserver.observe(selectedPanel);
        return () => resizeObserver.disconnect();
    }, [selectedTab.id, tabs]);

    return (
        <div>
            <div
                className="relative overflow-x-auto whitespace-nowrap pb-2 border-b border-border-transparent"
                ref={tabsContainerRef}
            >
                <div className="inline-flex">
                    {tabs.map((tab) => (
                        <button
                            key={tab.id}
                            data-id={tab.id}
                            className={`relative px-4 py-2 text-base transition-colors ${
                                selectedTab.id === tab.id
                                    ? "text-header-color font-medium"
                                    : "text-description-color hover:text-header-color"
                            }`}
                            onClick={() => handleTabClick(tab.id)}
                        >
                            {tab.label}
                        </button>
                    ))}
                </div>
                <div
                    className="absolute bottom-0 h-[3px] rounded-t-md bg-header-color transition-all"
                    style={underlineStyle}
                ></div>
            </div>
            <motion.div
                ref={contentRef}
                className="relative overflow-hidden"
                animate={{ height: contentHeight ?? "auto" }}
                transition={{ duration: 0.3, ease: "easeInOut" }}
            >
                <motion.div
                    className="flex items-start"
                    initial={false}
                    animate={{
                        x:
                            dir === "ltr"
                                ? `-${selectedTabIndex * 100}%`
                                : `${selectedTabIndex * 100}%`,
                    }}
                    transition={{ duration: 0.3, ease: "easeInOut" }}
                >
                    {tabs.map((tab) => (
                        <div
                            key={tab.id}
                            data-tab-panel={tab.id}
                            className="min-w-full"
                        >
                            {tab.component}
                        </div>
                    ))}
                </motion.div>
            </motion.div>
        </div>
    );
};

export default TabsSwitcher;
