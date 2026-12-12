import { pageMetadata } from "@/lib/pageMetadata";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { LandingPage } from "@/components/landing/LandingPage";
import { isSupportedLocale, supportedLocales } from "@/lib/i18n";

type LocalePageProps = {
  params: Promise<{ locale: string }>;
};

export function generateStaticParams() {
  return supportedLocales
    .filter((locale) => locale !== "en")
    .map((locale) => ({ locale }));
}

export async function generateMetadata({ params }: LocalePageProps): Promise<Metadata> {
 const { locale } = await params;
 if (!isSupportedLocale(locale) || locale === "en") notFound();
 return pageMetadata("/", locale);
}

export default async function LocaleHomePage({ params }: LocalePageProps) {
  const { locale } = await params;
  if (!isSupportedLocale(locale) || locale === "en") notFound();
  return <LandingPage locale={locale} />;
}
