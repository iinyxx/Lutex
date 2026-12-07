import { parseDashboardPublicEnvironment } from "@lutex/config/dashboard";

const environment = parseDashboardPublicEnvironment({
    apiUrl: process.env.NEXT_PUBLIC_API_URL,
    cdnUrl: process.env.NEXT_PUBLIC_CDN_URL,
});
const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";

const config = {
    api: environment.apiUrl,
    cdn: environment.cdnUrl,
    siteUrl,
    animation: {
        global_duration: 700,
    },
    domain: new URL(siteUrl).hostname,
};

export default config;
