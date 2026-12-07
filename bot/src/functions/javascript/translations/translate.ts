import AvailableLanguages from "@interfaces/AvailableLanguages";
import en from "@languages/en.json";
import ar from "@languages/ar.json";
import bg from "@languages/bg.json";
import hr from "@languages/hr.json";
import da from "@languages/da.json";
import fi from "@languages/fi.json";
import fr from "@languages/fr.json";
import de from "@languages/de.json";
import id from "@languages/id.json";
import it from "@languages/it.json";
import ku from "@languages/ku.json";
import pl from "@languages/pl.json";
import pt from "@languages/pt.json";
import ro from "@languages/ro.json";
import ru from "@languages/ru.json";
import sk from "@languages/sk.json";
import es from "@languages/es.json";
import tr from "@languages/tr.json";
import uk from "@languages/uk.json";

type NestedKeyOf<ObjectType extends object> = {
    [Key in keyof ObjectType & (string | number)]: ObjectType[Key] extends object
    ? `${Key}` | `${Key}.${NestedKeyOf<ObjectType[Key]>}`
    : `${Key}`;
}[keyof ObjectType & (string | number)];

export type TranslationKey = NestedKeyOf<typeof en>;

interface TranslateOptions {
    to: AvailableLanguages;
    key: TranslationKey;
}

const languages: Record<string, any> = {
    ar,
    bg,
    hr,
    da,
    en,
    fi,
    fr,
    de,
    id,
    it,
    ku,
    pl,
    pt,
    ro,
    ru,
    sk,
    es,
    tr,
    uk
};

function getNestedValue(obj: any, path: string): string {
    return path.split('.').reduce((acc, part) => acc && acc[part], obj) || "";
}

export default function translate({ to, key }: TranslateOptions): string {
    const translations = languages[to] || languages['en'];
    const englishTranslations = languages["en"]
    let value = getNestedValue(translations, key);
    if (!value) value = getNestedValue(englishTranslations, key)
    if (Array.isArray(value)) {
        return value[Math.floor(Math.random() * value.length)];
    }
    return value;
}