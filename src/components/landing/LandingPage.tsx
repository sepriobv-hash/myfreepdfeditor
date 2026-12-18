import { taskSlugs } from "@/lib/documents/tasks";
import { DocumentExamples } from "./DocumentExamples";
import { ArrowRight, Check, FilePenLine, FileType, Files, Minimize2, Scissors, ShieldCheck, Signature } from "lucide-react";
import { ProductData } from "@/components/brand/StructuredData";
import { siteName } from "@/lib/site";
import { SiteFooter } from "@/components/brand/SiteFooter";
import { FaqList } from "@/components/ui/FaqList";
import { SiteHeader } from "@/components/brand/SiteHeader";
import { TaskGuide } from "./TaskGuide";
import { LandingUpload, SampleButton } from "./LandingUpload";
import { getLandingFaqs } from "./faqData";
import { getLandingCopy } from "./landingCopy";
import { homeContent } from "./homeContent";
import { defaultLocale, getLocalizedPath, type SupportedLocale } from "@/lib/i18n";
import { localizeTool } from "@/lib/localizedTools";
import { getToolBySlug } from "@/lib/pdfTools";
import { translators } from "@/lib/translations";
import s from "./home.module.css";

const shortcuts = [
  ["merge-pdf", Files, "Combine several PDFs into one file."],
  ["split-pdf", Scissors, "Split by page, group size or range."],
  ["compress-pdf", Minimize2, "Reduce the file size for sharing or uploads."],
  ["pdf-to-word", FileType, "Convert a PDF into a Word document."],
  ["sign-pdf", Signature, "Draw or place your signature on a page."],
  ["edit-pdf-text", FilePenLine, "Replace existing text on the page."],
] as const;

export function LandingPage({ locale = defaultLocale }: { locale?: SupportedLocale }) {
  const t = translators[locale];
  const copy = getLandingCopy(locale);
  const { headings: [popular, how, open, local], demo, steps, faq } = homeContent[locale];
  const faqs = [{ question: faq[0], answer: faq[1] }, ...getLandingFaqs(locale)];
  const path = (slug: string) => getLocalizedPath(locale, "/" + slug);
  const name = (slug: string) => localizeTool(getToolBySlug(slug)!, locale).shortTitle;
  const [before, accent, after] = copy.title.split(/(online|en ligne|ऑनलाइन)/i);
  const more = ["crop-pdf", "extract-pdf-pages", "pdf-to-text", "ocr-pdf", "redact-pdf"];

  return (
    <main className={s.home}>
      <ProductData locale={locale} name={siteName} description={copy.description} faqs={faqs}
        features={[...shortcuts.map(([slug]) => name(slug)), ...Object.values(taskSlugs).map(name)]} />
      <SiteHeader locale={locale} path="/" t={t} homeAction={open} />

      <LandingUpload locale={locale} labels={demo} checks={
        <div className={s.checks}>
          <span><Check />{t("No signup")}</span>
          <span><Check />{t("No watermark")}</span>
          <a href={path("security")} title={t("Files stay on your device")}><ShieldCheck />{local}</a>
        </div>
      }>
        <h1 className="site-title">{before}<em>{accent}</em>{after}<span>.</span></h1>
        <p>{copy.description}</p>
      </LandingUpload>

      <section id="tools" className={s.tools}>
        <div className={s.row}>
          <h2 className="site-title">{popular}</h2>
          <a href={path("all-tools")}>{t("All PDF tools")} <ArrowRight size={17} /></a>
        </div>
        <ul className={s.cards}>
          {shortcuts.map(([slug, Icon, description]) => (
            <li key={slug}>
              <a href={path(slug)} aria-describedby={"home-" + slug}>
                <span><Icon aria-hidden="true" size={27} strokeWidth={1.75} /></span>{name(slug)}
              </a>
              <p className="sr-only" id={"home-" + slug}>{t(description)}</p>
            </li>
          ))}
        </ul>
        <ul className={s.more}>
          {more.map(slug => <li key={slug}><a href={path(slug)}>{name(slug)} <ArrowRight size={14} /></a></li>)}
        </ul>
      </section>

      <section id="steps" className={s.steps}>
        <div className="site-wrap grid items-start gap-6 lg:grid-cols-[0.8fr_1.2fr] lg:gap-12">
          <div>
            <h2 className="site-title">{how}</h2>
            <SampleButton locale={locale} />
          </div>
          <ol>{steps.map((step, i) => <li key={step}><span aria-hidden="true">{i + 1}</span>{step}</li>)}</ol>
        </div>
      </section>
      <DocumentExamples locale={locale} />
      <TaskGuide locale={locale} />
      <section id="faq" className="site-wrap grid gap-4 border-t border-line py-9 sm:py-12 lg:grid-cols-[0.8fr_1.2fr] lg:gap-12">
        <h2 className="site-title text-3xl sm:text-4xl">{t("FAQ")}</h2>
        <FaqList faqs={faqs} />
      </section>
      <SiteFooter locale={locale} t={t} />
    </main>
  );
}
