"use client";

import { useTranslations } from "next-intl";
import { useTheme } from "next-themes";

export default function ThemesSelector() {
    const t = useTranslations("global.components.themes_selector");
    const { themes, setTheme } = useTheme();

    const handleThemeChange = (theme: string) => {
        setTheme(theme);
    };

    return (
        <ul className="flex flex-col">
            {themes.map((theme, idx) => (
                <li
                    className="transition-all duration-200 hover:bg-card cursor-pointer hover:text-header-color w-full py-3 px-3 flex items-center justify-between"
                    key={idx}
                    onClick={() => handleThemeChange(theme)}
                >
                    <button>{t(`themes.${theme}`)}</button>
                </li>
            ))}
        </ul>
    );
}
