import { getAbsoluteLocalizedUrl, type SupportedLocale } from "@/lib/i18n";
import { siteName, siteUrl } from "@/lib/site";

export function StructuredData({ data }: { data: Record<string, unknown> }) {
  // Treat markup in a translation as data, including any closing script tag.
  const json = JSON.stringify({ "@context": "https://schema.org", ...data }).replace(/</g, "\\u003c");
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: json }} />;
}

type Props = {
  locale: SupportedLocale;
  name: string;
  description: string;
  faqs: { question: string; answer: string }[];
  slug?: string;
  features?: string[];
};

export function ProductData({ locale, slug, name, description, faqs, features }: Props) {
  const url = getAbsoluteLocalizedUrl(locale, slug ? `/${slug}` : "/");
  const website = { "@type": "WebSite", "@id": `${siteUrl}/#website`, url: siteUrl, name: siteName };
  return (
    <>
      {!slug && <StructuredData data={website} />}
      <StructuredData data={{
        "@type": "FAQPage",
        "@id": `${url}#faq`,
        inLanguage: locale,
        url: `${url}#faq`,
        mainEntity: faqs.map(({ question, answer }) => ({
          "@type": "Question", name: question,
          acceptedAnswer: { "@type": "Answer", text: answer },
        })),
      }} />
      <StructuredData data={{
        "@type": "SoftwareApplication",
        "@id": `${url}#application`,
        name, url, description,
        inLanguage: locale,
        isPartOf: { "@id": website["@id"] },
        applicationCategory: "BusinessApplication",
        operatingSystem: "Web",
        offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
        ...(features?.length ? { featureList: features } : {}),
      }} />
    </>
  );
}
