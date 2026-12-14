import type { ReactNode } from "react";
import { notFound } from "next/navigation";
import { LocaleProvider } from "@/components/i18n/LocaleProvider";
import { isSupportedLocale } from "@/lib/localePaths";
import { clientMessages } from "@/lib/translations/clientMessages";

export default async function LocalizedContent({ children, params }: {
  children: ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!isSupportedLocale(locale) || locale === "en") notFound();
  return <LocaleProvider locale={locale} messages={clientMessages(locale)}>{children}</LocaleProvider>;
}
