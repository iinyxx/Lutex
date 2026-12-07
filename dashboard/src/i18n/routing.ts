import { defineRouting } from "next-intl/routing";
import { createNavigation } from "next-intl/navigation";
export const locales = ["en", "ar"] as const;
export const routing = defineRouting({
    locales: locales,
    defaultLocale: "en",
    localeDetection: true,
    localePrefix: "as-needed",
});
export const { Link, redirect, usePathname, useRouter } =
    createNavigation(routing);
