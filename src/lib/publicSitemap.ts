import { contentLastModified } from "./contentChanges";
import { getAbsoluteLocalizedUrl, getLanguageAlternates } from "./i18n";
import { publicRoutes } from "./routeRegistry";

function escapeXml(value: string) {
  return value.replaceAll("&", "&amp;").replaceAll('"', "&quot;")
    .replaceAll("<", "&lt;").replaceAll(">", "&gt;").replaceAll("'", "&apos;");
}

// Both submitted URLs use a single, build-time snapshot of the public catalog.
export function publicSitemap() {
  const entries = publicRoutes.filter(route => route.indexable).flatMap(route => {
    const alternates = Object.entries(getLanguageAlternates(route.path))
      .map(([lang, href]) => `    <xhtml:link rel="alternate" hreflang="${escapeXml(lang)}" href="${escapeXml(href)}" />`)
      .join("\n");
    return route.locales.map(locale => {
      const url = escapeXml(getAbsoluteLocalizedUrl(locale, route.path));
      const date = contentLastModified(route.path, locale);
      const lastmod = date ? `    <lastmod>${date}</lastmod>\n` : "";
      return `  <url>\n    <loc>${url}</loc>\n${lastmod}${alternates}\n  </url>`;
    });
  });
  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">
${entries.join("\n")}
</urlset>
`;
  return new Response(xml, {
    headers: {
      "Content-Type": "application/xml; charset=utf-8",
      "Cache-Control": "public, max-age=0, must-revalidate",
    },
  });
}
