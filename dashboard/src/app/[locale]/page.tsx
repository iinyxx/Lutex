import type { Metadata } from "next";
import GuildSelector from "@/pagesComponent/Dashboard/GuildSelector";

export const metadata: Metadata = {
    title: "Lutex Dashboard",
    description: "Choose a Discord server to manage with Lutex.",
    robots: { index: false, follow: false },
};

export default function DashboardHomePage() {
    return <GuildSelector />;
}
