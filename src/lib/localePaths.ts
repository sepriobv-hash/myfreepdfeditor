// Client-safe URL helpers. Do not import the tool catalog or translations here.
export const supportedLocales = ["en", "nl", "de", "fr", "es", "it", "pt-BR", "id", "tr", "pl", "hi"] as const;
export type SupportedLocale = (typeof supportedLocales)[number];
export const defaultLocale: SupportedLocale = "en";
export const localeOptions = [
 { code: "en", hreflang: "en", label: "English", nativeLabel: "English" },
 { code: "nl", hreflang: "nl", label: "Dutch", nativeLabel: "Nederlands" },
 { code: "de", hreflang: "de", label: "German", nativeLabel: "Deutsch" },
 { code: "fr", hreflang: "fr", label: "French", nativeLabel: "Français" },
 { code: "es", hreflang: "es", label: "Spanish", nativeLabel: "Español" },
 { code: "it", hreflang: "it", label: "Italian", nativeLabel: "Italiano" },
 { code: "pt-BR", hreflang: "pt-BR", label: "Brazilian Portuguese", nativeLabel: "Português (Brasil)" },
 { code: "id", hreflang: "id", label: "Indonesian", nativeLabel: "Bahasa Indonesia" },
 { code: "tr", hreflang: "tr", label: "Turkish", nativeLabel: "Türkçe" },
 { code: "pl", hreflang: "pl", label: "Polish", nativeLabel: "Polski" },
 { code: "hi", hreflang: "hi", label: "Hindi", nativeLabel: "हिन्दी" },
] as const;

export function isSupportedLocale(locale: string): locale is SupportedLocale {
  return supportedLocales.includes(locale as SupportedLocale);
}

export function getLocalizedPath(locale: SupportedLocale, path = "/") {
  if (!path.startsWith("/") || path.startsWith("//")) return path;
  const boundary = path.search(/[?#]/);
  const pathname = boundary < 0 ? path : path.slice(0, boundary);
  const suffix = boundary < 0 ? "" : path.slice(boundary);
  if (/^\/(api|brand|_next)(\/|$)/.test(pathname)) return path;
  const segments = pathname.split("/").filter(Boolean);
  if (isSupportedLocale(segments[0] ?? "")) segments.shift();
  const base = segments.length ? `/${segments.join("/")}` : "";
  return (locale === defaultLocale ? base || "/" : `/${locale}${base}`) + suffix;
}

// Menu targets must exist in the requested language. Keep this data client-safe
// so switching languages never needs the full tool catalog or dictionaries.
export const editorialLocales: readonly SupportedLocale[] = ["en", "nl", "de", "fr", "es", "it"];
export const limitedInformationPaths = ["/about", "/privacy", "/terms", "/pricing"] as const;

export function availableLocales(path: string): readonly SupportedLocale[] {
  const page = getLocalizedPath(defaultLocale, path).split(/[?#]/, 1)[0];
  return limitedInformationPaths.some(item => item === page) ? editorialLocales : supportedLocales;
}

export function languageOptionsFor(path: string) {
  const available = availableLocales(path);
  return localeOptions.filter(option => available.includes(option.code));
}
