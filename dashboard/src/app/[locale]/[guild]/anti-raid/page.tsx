import AntiRaidMainComponent from "@/pagesComponent/Dashboard/guilds/anti-raid/MainComponent";
import metadata from "@metadata";
import { Metadata } from "next";
import { getTranslations } from "next-intl/server";

export async function generateMetadata(): Promise<Metadata> {
    const t = await getTranslations("metadata.dashboard.anti-raid");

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

export default async function AntiRaid() {
    return (
        <div className="flex flex-col gap-2">
            <div className="dashboard-component">
                <AntiRaidMainComponent />
            </div>
        </div>
    );
}
