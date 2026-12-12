import { siteUrl } from "@/lib/site";
import { completedLocales, getIndexableLocales } from "./routeRegistry";
import { defaultLocale, getLocalizedPath, localeOptions, type SupportedLocale } from "./localePaths";

export * from "./localePaths";

export const indexableLocales = completedLocales;
export type LocaleOption = (typeof localeOptions)[number];

export const indexableLocaleOptions = localeOptions.filter((locale) =>
  indexableLocales.includes(locale.code),
);

export function isIndexableLocale(locale: SupportedLocale) {
  return indexableLocales.includes(locale);
}

export function getAbsoluteLocalizedUrl(locale: SupportedLocale, path = "/") {
  const localized = getLocalizedPath(locale, path);
  return `${siteUrl}${localized === "/" ? "" : localized}`;
}

export function getLanguageAlternates(path = "/"): Record<string, string> {
  const locales = getIndexableLocales(path);
  if (locales.length === 0) return {};
  return {
    ...Object.fromEntries(
      localeOptions.filter(locale => locales.includes(locale.code)).map((locale) => [
        locale.hreflang,
        getAbsoluteLocalizedUrl(locale.code, path),
      ]),
    ),
    "x-default": getAbsoluteLocalizedUrl(defaultLocale, path),
  };
}
