import { activePdfTools } from "@/lib/pdfTools";
import { localizeTool } from "@/lib/localizedTools";
import { labels } from "@/lib/documents/labels";
import { siteName } from "@/lib/site";
import { BrandLogo } from "@/components/brand/BrandLogo";
import { LanguageSelector } from "@/components/landing/LanguageSelector";
import { availableLocales, defaultLocale, getLocalizedPath, type SupportedLocale } from "@/lib/i18n";

const links = [
  { path: "/all-tools", label: "All PDF tools" },
  { path: "/about", label: "About" },
  { path: "/security", label: "Security" },
  { path: "/how-it-works", label: "How it works" },
  { path: "/privacy", label: "Privacy policy" },
  { path: "/terms", label: "Terms of use" },
] as const;

export function SiteFooter({ locale, t }: { locale: SupportedLocale; t: (text: string) => string }) {
  return (
    <footer className="border-t border-line bg-paper">
      <div className="site-wrap py-7 sm:py-9">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <a href={getLocalizedPath(locale)} className="inline-flex min-h-11 w-fit items-center rounded-sm">
            <BrandLogo />
          </a>
          <nav aria-label={siteName} className="flex flex-wrap gap-x-5 gap-y-1 text-sm text-muted">
            {links.map(link => {
              const target = availableLocales(link.path).includes(locale) ? locale : defaultLocale;
              return (
                <a
                  key={link.path}
                  href={getLocalizedPath(target, link.path)}
                  hrefLang={target === locale ? undefined : target}
                  className="inline-flex min-h-9 items-center hover:text-ink hover:underline"
                >
                  {t(link.label)}{target !== locale && " (EN)"}
                </a>
              );
            })}
          </nav>
        </div>
        <details className="mt-5 border-t border-line pt-2 text-sm">
          <summary className="cursor-pointer py-3 font-semibold hover:text-brand-700">{labels[locale].other} ({activePdfTools.length})</summary>
          <nav aria-label={labels[locale].other} className="grid gap-x-5 sm:grid-cols-2 lg:grid-cols-4">
            {activePdfTools.map(tool => (
              <a key={tool.slug} className="py-2 text-muted hover:text-ink hover:underline" href={getLocalizedPath(locale, "/" + tool.slug)}>
                {localizeTool(tool,locale).shortTitle}
              </a>
            ))}
          </nav>
        </details>
        <div className="mt-5 border-t border-line pt-4">
          <LanguageSelector currentLocale={locale} label={t("Language")} />
        </div>
      </div>
    </footer>
  );
}
