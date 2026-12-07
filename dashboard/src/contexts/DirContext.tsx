"use client";

import { createContext, useContext } from "react";

const DirContext = createContext<"rtl" | "ltr">("ltr");

export const useDir = () => useContext(DirContext);

export const DirProvider = ({
    value,
    children,
}: {
    value: "rtl" | "ltr";
    children: React.ReactNode;
}) => {
    return <DirContext.Provider value={value}>{children}</DirContext.Provider>;
};
