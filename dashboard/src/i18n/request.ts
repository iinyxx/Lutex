import { getRequestConfig } from "next-intl/server";
import { routing, locales } from "./routing";

type Locale = (typeof locales)[number];

type MessageValue = string | MessageDictionary;
interface MessageDictionary {
    [key: string]: MessageValue;
}

export default getRequestConfig(async ({ requestLocale }) => {
    let locale = (await requestLocale) as Locale | undefined;
    if (!locale || !routing.locales.includes(locale)) {
        locale = routing.defaultLocale as Locale;
    }
    let messages: MessageDictionary = {};
    const fallbackMessages = (await import(`../languages/en.json`))
        .default as MessageDictionary;

    try {
        const localeMessages = (await import(`../languages/${locale}.json`))
            .default as MessageDictionary;
        messages = deepMerge({ ...fallbackMessages }, localeMessages);
    } catch {
        messages = fallbackMessages;
    }

    return {
        locale,
        messages,
    };
});

function deepMerge(
    target: MessageDictionary,
    source: MessageDictionary,
): MessageDictionary {
    return Object.keys(source).reduce(
        (acc, key) => {
            const sourceValue = source[key];
            const targetValue = acc[key];

            if (isObject(targetValue) && isObject(sourceValue)) {
                acc[key] = deepMerge(
                    targetValue as MessageDictionary,
                    sourceValue as MessageDictionary,
                );
            } else {
                acc[key] = sourceValue;
            }

            return acc;
        },
        { ...target },
    );
}

function isObject(item: unknown): item is MessageDictionary {
    return typeof item === "object" && item !== null && !Array.isArray(item);
}
