"use client";

import { locales } from "@/i18n/routing";
import Image from "next/image";
import { usePathname, useRouter } from "next/navigation";

export default function LanguageSelector() {
    const pathname = usePathname();
    const router = useRouter();

    function getReplacedLocale(newLocale: string) {
        const pathWithoutLocale =
            pathname.replace(/^\/(?:en|ar)(?=\/|$)/, "") || "/";
        if (newLocale === "en") return pathWithoutLocale;
        return `/${newLocale}${pathWithoutLocale === "/" ? "" : pathWithoutLocale}`;
    }

    function handleLocaleChange(locale: string) {
        const newPath = getReplacedLocale(locale);
        router.push(newPath);
    }

    return (
        <ul className="flex flex-col">
            {locales.map((local) => (
                <li
                    className="transition-all duration-200 hover:bg-card cursor-pointer hover:text-header-color"
                    key={local}
                >
                    <button
                        type="button"
                        className="w-full py-3 px-3 flex items-center justify-between"
                        onClick={() => handleLocaleChange(local)}
                    >
                        <div className="flex items-center gap-3">
                            <Image
                                src={`/flags/${local}.png`}
                                height={25}
                                width={40}
                                alt={local}
                                quality={100}
                                className="rounded-sm"
                            />
                            <p>{local}</p>
                        </div>
                    </button>
                </li>
            ))}
        </ul>
    );
}
