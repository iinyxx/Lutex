import type { Metadata } from "next";
import { Manrope, Noto_Sans_Arabic } from "next/font/google";
// import localFont from "next/font/local";
import "../globals.css";
import { getMessages, getTranslations } from "next-intl/server";
import { NextIntlClientProvider } from "next-intl";
import { locales, routing } from "../../i18n/routing";
import { notFound } from "next/navigation";
import "aos/dist/aos.css";
import metadata from "@metadata";
import { ThemeProvider } from "@/providers/theme-provider";
import { DirProvider } from "@/contexts/DirContext";
import { TooltipProvider } from "@/components/ui/tooltip";
import { DirectionProvider } from "@radix-ui/react-direction";
import QueryProvider from "@/providers/QueryProvider";

const manrope = Manrope({
    subsets: ["latin"],
    variable: "--font-manrope",
    display: "swap",
});
const notoSansArabic = Noto_Sans_Arabic({
    subsets: ["arabic"],
    variable: "--font-noto-sans-arabic",
    display: "swap",
});

// const geistSans = localFont({
//   src: "../../fonts/GeistVF.woff",
//   variable: "--font-geist-sans",
//   weight: "100 900",
// });

// const geistMono = localFont({
//   src: "../../fonts/GeistMonoVF.woff",
//   variable: "--font-geist-mono",
//   weight: "100 900",
// });

// const CairoLight = localFont({
//   src: "../../fonts/cairo/static/Cairo-ExtraLight.ttf",
//   variable: "--font-cairo-light",
//   weight: "300",
// });

// const Tahwal = localFont({
//   src: "../../fonts/Tajwal/Tajawal-Light.ttf",
//   variable: "--font-tajwal-default",
//   weight: "300"
// })

export async function generateMetadata(): Promise<Metadata> {
    const t = await getTranslations("metadata.main");

    return {
        metadataBase: metadata.base_url,
        title: t("title"),
        description: t("description"),
        keywords: metadata.keywords,
        robots: { index: true, follow: true },
        icons: {
            icon: metadata.icon,
            apple: metadata.icon,
        },
    };
}

interface RootLayoutProps {
    children: React.ReactNode;
    params: Promise<{ locale: string }>;
}

type Locale = (typeof locales)[number];

export default async function RootLayout({
    children,
    params,
}: RootLayoutProps) {
    const { locale } = await Promise.resolve(params);
    const messages = await getMessages();
    if (!routing.locales.includes(locale as Locale)) {
        notFound();
    }

    const dir = locale === "ar" ? "rtl" : "ltr";
    return (
        <html
            lang={locale}
            dir={dir}
            className={`${manrope.variable} ${notoSansArabic.variable}`}
            suppressHydrationWarning
        >
            <body className="antialiased">
                <ThemeProvider
                    attribute="class"
                    defaultTheme="dark"
                    enableSystem={false}
                    themes={["dark", "light"]}
                >
                    <TooltipProvider>
                        <DirectionProvider dir={dir}>
                            <NextIntlClientProvider messages={messages}>
                                <DirProvider value={dir}>
                                    <QueryProvider>{children}</QueryProvider>
                                </DirProvider>
                            </NextIntlClientProvider>
                        </DirectionProvider>
                    </TooltipProvider>
                </ThemeProvider>
            </body>
        </html>
    );
}
