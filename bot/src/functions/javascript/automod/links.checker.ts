export default function checkLinks(content: string, allowedLinks: string[]): boolean {
    const allowedDomains: string[] = [];
    const allowedSpecificLinks: string[] = [];

    allowedLinks.forEach(link => {
        if (link.startsWith("http")) {
            allowedSpecificLinks.push(link);
        } else {
            allowedDomains.push(link);
        }
    });

    const urlRegex = /https?:\/\/[a-zA-Z0-9.-]+(?:\/[a-zA-Z0-9._~:/?#[\]@!$&'()*+,;=%-]*)?/g;

    let match;
    while ((match = urlRegex.exec(content)) !== null) {
        const url = match[0];

        try {
            const urlObj = new URL(url);
            const domain = urlObj.hostname;

            if (allowedSpecificLinks.includes(url)) {
                continue;
            }

            if (allowedDomains.some(allowedDomain => domain === allowedDomain || domain.endsWith(`.${allowedDomain}`))) {
                continue;
            }

            return true;
        } catch (error) {
            return true;
        }
    }

    return false;
}