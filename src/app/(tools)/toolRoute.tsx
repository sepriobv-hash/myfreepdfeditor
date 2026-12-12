import { ProductData, StructuredData } from "@/components/brand/StructuredData";
import { localizeTool } from "@/lib/localizedTools";
import { getAbsoluteLocalizedUrl, type SupportedLocale } from "@/lib/i18n";
import { translators } from "@/lib/translations";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ToolLandingPage } from "@/components/tools/ToolLandingPage";
import { getToolBySlug, getRelatedTools } from "@/lib/pdfTools";
import { pageMetadata } from "@/lib/pageMetadata";

export function createToolMetadata(slug: string, locale: SupportedLocale = "en"): Metadata { return pageMetadata(`/${slug}`, locale); }

export function ToolRoutePage({ slug, locale = "en" }: { slug: string; locale?: SupportedLocale }) {
  const original = getToolBySlug(slug);
  const tool = original ? localizeTool(original, locale) : undefined;
  if (!tool) notFound();

  const t = translators[locale];
  const breadcrumbSchema = {
    "@type": "BreadcrumbList",
    itemListElement: [
      {
        "@type": "ListItem",
        position: 1,
        name: t("Home"),
        item: getAbsoluteLocalizedUrl(locale),
      },
      {
        "@type": "ListItem",
        position: 2,
        name: t("All PDF tools"),
        item: getAbsoluteLocalizedUrl(locale, "/all-tools"),
      },
      {
        "@type": "ListItem",
        position: 3,
        name: tool.shortTitle,
        item: getAbsoluteLocalizedUrl(locale, `/${tool.slug}`),
      },
    ],
  };

  return (
    <>
      <ProductData locale={locale} slug={tool.slug} name={tool.h1} description={tool.description} faqs={tool.faqs} />
      <StructuredData data={breadcrumbSchema} />
      <ToolLandingPage tool={tool} locale={locale} relatedTools={getRelatedTools(tool).map(item => localizeTool(item, locale))} />
    </>
  );
}
