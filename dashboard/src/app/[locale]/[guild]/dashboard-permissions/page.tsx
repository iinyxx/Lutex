import DashboardPermissionsPage from "@/pagesComponent/Dashboard/guilds/dashboard-permissions/DashboardPermissions";
import metadata from "@metadata";
import { Metadata } from "next";
import { getTranslations } from "next-intl/server";

export async function generateMetadata(): Promise<Metadata> {
    const t = await getTranslations("metadata.dashboard.dashboard-perms");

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
export default async function DashboardSettings() {
    return (
        <div className="flex flex-col gap-2">
            <div className="dashboard-component">
                <DashboardPermissionsPage />
            </div>
        </div>
    );
}
