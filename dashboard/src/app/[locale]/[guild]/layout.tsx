import fetchDiscordGuild from "@/functions/api/servers/fetchGuild";
import GuildProvider from "@/providers/GuildProvider";
import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar";
import Sidebar from "@components/Sidebar/Sidebar";
import DashboardHeader from "@components/Sidebar/DashboardHeader";
import Notifications from "@ui/Notifications";
import { redirect } from "next/navigation";

type GuildLayoutProps = {
    children: React.ReactNode;
    params: Promise<{ guild: string; locale: string }>;
};

export default async function GuildLayout({
    children,
    params,
}: GuildLayoutProps) {
    const { guild, locale } = await params;
    const fetchedGuild = await fetchDiscordGuild(guild);

    if (!fetchedGuild) redirect(`/${locale}`);

    return (
        <GuildProvider initialGuild={fetchedGuild}>
            <section className="relative flex h-dvh overflow-hidden">
                <SidebarProvider className="h-full min-h-0 overflow-hidden">
                    <Notifications />
                    <Sidebar />
                    <SidebarInset className="min-h-0 min-w-0 overflow-hidden border border-border/70 bg-dashboard-inset shadow-sm">
                        <DashboardHeader />
                        <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain">
                            {children}
                        </div>
                    </SidebarInset>
                </SidebarProvider>
            </section>
        </GuildProvider>
    );
}
