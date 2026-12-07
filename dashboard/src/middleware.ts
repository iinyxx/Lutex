import { NextRequest } from "next/server";
import { routing } from "./i18n/routing";
import createMiddleware from "next-intl/middleware";

const intlMiddleware = createMiddleware(routing);
const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";
const botId = process.env.NEXT_PUBLIC_BOT_ID ?? "";
const supportServerUrl =
    process.env.NEXT_PUBLIC_SUPPORT_SERVER_URL ??
    "https://discord.gg/yawXm42XEX";

export default async function middleware(req: NextRequest) {
    const response = intlMiddleware(req);

    const segments = req.nextUrl.pathname.split("/").filter(Boolean);
    const hasLocale = routing.locales.includes(
        segments[0] as (typeof routing.locales)[number],
    );
    const locale = hasLocale ? segments.shift() : undefined;
    const pathname = `/${segments.join("/")}`;

    if (pathname === "/invite" || pathname.startsWith("/invite/")) {
        const discordInvite = new URL("https://discord.com/oauth2/authorize");
        discordInvite.searchParams.set("client_id", botId);
        discordInvite.searchParams.set("scope", "bot identify email guilds");
        discordInvite.searchParams.set("permissions", "8");
        discordInvite.searchParams.set(
            "redirect_uri",
            new URL("/en/dashboard", siteUrl).toString(),
        );

        const searchParams = req.nextUrl.searchParams;
        const guildId = searchParams.get("guild_id");
        const inviteLink = guildId
            ? `${discordInvite.toString()}&guild_id=${guildId}&disable_guild_select=true`
            : discordInvite.toString();

        return Response.redirect(inviteLink);
    }

    if (pathname === "/support" || pathname.startsWith("/support/")) {
        return Response.redirect(supportServerUrl);
    }

    const dashboardGuildPath = pathname.match(/^\/(\d+)(?:\/.*)?$/);
    if (dashboardGuildPath) {
        return response;
    }

    // The root route is the server picker. Guild dashboards live directly under
    // their guild ID, with settings pages nested beneath that route.
    if (pathname !== "/") {
        const url = req.nextUrl.clone();
        url.pathname = locale ? `/${locale}` : "/";
        url.search = "";
        return Response.redirect(url);
    }

    return response;
}

export const config = {
    matcher: [
        "/((?!api|_next|favicon.ico|.*\\.(?:png|jpg|jpeg|svg|gif|webp|ico|tiff|bmp|woff|woff2|eot|ttf|otf)).*)",
    ],
};
