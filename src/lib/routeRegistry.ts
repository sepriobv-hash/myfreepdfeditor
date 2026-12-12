import { activePdfTools } from "./pdfTools";
import { editorialLocales, limitedInformationPaths, supportedLocales, type SupportedLocale } from "./localePaths";

export { defaultLocale, supportedLocales, localeOptions, type SupportedLocale } from "./localePaths";

// Publication is explicit: newly added languages must pass the locale suite before joining.
export const completedLocales: readonly SupportedLocale[] = ["en", "nl", "de", "fr", "es", "it", "pt-BR", "id", "tr", "pl", "hi"];
export { editorialLocales } from "./localePaths";
export type PublicRoute = {
 path: string;
 kind: "home" | "directory" | "tool" | "information" | "editor";
 indexable: boolean;
 locales: readonly SupportedLocale[];
};
export const publicRoutes: PublicRoute[] = [
 { path: "/", kind: "home", indexable: true, locales: completedLocales },
 { path: "/all-tools", kind: "directory", indexable: true, locales: completedLocales },
 ...activePdfTools.map(tool => ({ path: `/${tool.slug}`, kind: "tool" as const, indexable: true, locales: completedLocales })),
 ...["/security", "/how-it-works"].map(path => ({ path, kind: "information" as const, indexable: true, locales: completedLocales })),
 ...limitedInformationPaths.map(path => ({ path, kind: "information" as const, indexable: path !== "/pricing", locales: editorialLocales })),
 { path: "/editor", kind: "editor", indexable: false, locales: completedLocales },
];
export function getPublicRoute(path: string) {
 const segments = path.split(/[?#]/, 1)[0].split("/").filter(Boolean);
 if (supportedLocales.includes(segments[0] as SupportedLocale)) segments.shift();
 return publicRoutes.find(route => route.path === (segments.length ? `/${segments.join("/")}` : "/"));
}
export function getIndexableLocales(path = "/"): readonly SupportedLocale[] {
 const route = getPublicRoute(path);
 return route?.indexable ? route.locales : [];
}
