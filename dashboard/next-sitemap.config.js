/** @type {import('next-sitemap').IConfig} */
module.exports = {
    siteUrl: process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000",
    generateRobotsTxt: true,
    generateIndexSitemap: false,
    changefreq: "daily",
    priority: 0.7,
    additionalPaths: async () => {
        const urls = [];
        const locales = [
            "en",
            "ar",
            "bg",
            "hr",
            "da",
            "fi",
            "fr",
            "de",
            "id",
            "it",
            "ku",
            "pl",
            "pt",
            "ro",
            "ru",
            "sk",
            "es",
            "tr",
            "uk",
        ];
        const routes = [
            { path: "", priority: 1 },
            { path: "/status", priority: 1 },
            { path: "/terms-of-service", priority: 1 },
            { path: "/privacy-policy", priority: 1 },
            { path: "/refund-policy", priority: 1 },
            { path: "/commands", priority: 1 },
        ];

        locales.forEach((locale) => {
            routes.forEach(({ path, priority }) => {
                urls.push({
                    loc: `/${locale}${path}`,
                    changefreq: "daily",
                    priority,
                });
            });
        });
        return urls;
    },
};
