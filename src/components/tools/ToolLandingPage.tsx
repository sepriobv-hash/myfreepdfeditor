import { ShippingGuides, ShippingLinks } from "./ShippingGuides";
import {screenCopy} from "@/lib/documents/screenCopy";
import { DocumentWorkspace } from "./DocumentWorkspace";
import { labels } from "@/lib/documents/labels";
import { documentTool, related } from "@/lib/documents/catalog";
import { taskFor, tasks } from "@/lib/documents/tasks";
import { TaskLink } from "./TaskLink";
import { TaskDiagram } from "./TaskDiagram";
import { ArrowLeft, ArrowRight, ShieldCheck } from "lucide-react";
import { SiteFooter } from "@/components/brand/SiteFooter";
import { SiteHeader } from "@/components/brand/SiteHeader";
import { FaqList } from "@/components/ui/FaqList";
import { getLocalizedPath, type SupportedLocale } from "@/lib/i18n";
import type { PdfTool } from "@/lib/pdfTools";
import { getToolGuide } from "@/lib/toolGuides";
import { translators } from "@/lib/translations";
import { CompressionExamples, DocumentExample } from "./ToolExamples";
import { TextExample } from "./ExtractionExamples";
import { SplitExamples } from "./SplitExamples";
import { WorkflowNote } from "./WorkflowNote";
import { ToolWorkspace } from "./ToolWorkspace";

const scriptNotice: Record<SupportedLocale, string> = {
  en: "Enable JavaScript to process files on this device. The instructions below are available without it.",
  nl: "Schakel JavaScript in om bestanden op dit apparaat te verwerken. Je kunt de uitleg hieronder alvast lezen.",
  de: "Aktiviere JavaScript, um Dateien auf diesem Gerät zu bearbeiten. Die Anleitung unten kannst du auch ohne JavaScript lesen.",
  fr: "Activez JavaScript pour traiter les fichiers sur cet appareil. Vous pouvez déjà lire les instructions ci-dessous.",
  es: "Activa JavaScript para procesar archivos en este dispositivo. Puedes consultar las instrucciones a continuación.",
  it: "Attiva JavaScript per elaborare i file su questo dispositivo. Puoi già leggere le istruzioni qui sotto.",
  "pt-BR": "Ative o JavaScript para processar arquivos neste dispositivo. Você já pode ler as instruções abaixo.",
  id: "Aktifkan JavaScript untuk memproses file di perangkat ini. Petunjuk di bawah tetap dapat dibaca.",
  tr: "Dosyaları bu cihazda işlemek için JavaScript’i etkinleştirin. Aşağıdaki talimatları şimdiden okuyabilirsiniz.",
  pl: "Włącz JavaScript, aby przetwarzać pliki na tym urządzeniu. Poniższą instrukcję możesz przeczytać bez JavaScriptu.",
  hi: "इस डिवाइस पर फ़ाइलों पर काम करने के लिए JavaScript चालू करें। नीचे दिए गए निर्देश इसके बिना भी पढ़ सकते हैं।",
};

export function ToolLandingPage({
  tool,
  relatedTools,
  locale,
}: {
  tool: PdfTool;
  relatedTools: PdfTool[];
  locale: SupportedLocale;
}) {
  const t = translators[locale];
  const guide = getToolGuide(locale, tool.slug);
  const task = taskFor(tool.slug);
  const relatedLinks = guide?.links?.slice() ?? relatedTools.map(item => ({
    slug: item.slug,
    label: item.shortTitle,
    description: item.intro,
  }));

  if (!task) {
    for (const key of tasks.filter(key => related[key].includes(tool.slug))) {
      const item = documentTool(key, locale, t);
      relatedLinks.push({slug: item.slug, label: item.shortTitle, description: item.intro});
    }
  }

  return (
    <main className="min-h-screen bg-paper text-ink">
      <SiteHeader locale={locale} path={`/${tool.slug}`} t={t} />
      <section className="site-wrap py-6 sm:py-8 lg:py-11">
        <a
          href={getLocalizedPath(locale, "/all-tools")}
          className="mb-4 inline-flex min-h-9 items-center gap-2 rounded-sm text-sm font-medium text-muted hover:text-ink hover:underline"
        >
          <ArrowLeft aria-hidden="true" size={16} />
          {t("All PDF tools")}
        </a>
        <div className={task ? "mx-auto grid max-w-5xl grid-cols-1 gap-4 [overflow-wrap:anywhere]" : "grid gap-6 md:grid-cols-[0.9fr_1.1fr] md:items-start lg:gap-14"}>
          <div className="min-w-0">
            <h1 className="site-title text-[clamp(2.35rem,5vw,4rem)]">{tool.h1}</h1>
            <p className={task ? "mt-3 max-w-[78ch] text-base leading-relaxed text-muted sm:text-lg" : "mt-3 max-w-[49ch] text-base leading-relaxed text-muted sm:mt-4 sm:text-lg"}>
              {tool.intro}
            </p>
            {task === "label" && <ShippingLinks locale={locale} />}
            <a
              href={getLocalizedPath(locale, "/security")}
              className="mt-4 inline-flex min-h-8 items-center gap-2 rounded-sm text-sm font-medium text-muted hover:text-ink hover:underline"
            >
              <ShieldCheck aria-hidden="true" className="size-4 shrink-0 text-brand-700" />
              {t("Files stay on your device")}
            </a>
          </div>
          <div className="min-w-0">
            <noscript><p className="mb-3 text-sm text-ink">{scriptNotice[locale]}</p></noscript>
            {task ? <DocumentWorkspace key={locale + task} task={task} l={labels[locale]} screen={screenCopy[locale]} />
              : <ToolWorkspace screen={screenCopy[locale]} slug={tool.slug} workflow={tool.workflow} uploadTitle={tool.uploadTitle} />}
          </div>
        </div>
      </section>

      {task && <section className="site-wrap pb-9">
        <div className="mx-auto grid max-w-5xl items-center gap-5 rounded-xl border border-line bg-white p-5 sm:grid-cols-[14rem_1fr] sm:p-7">
          <TaskDiagram task={task} />
          <div>
            <h2 className="site-title text-2xl">{labels[locale].example}</h2>
            <p className="mt-2 leading-relaxed text-muted">{tool.useCase}</p>
          </div>
        </div>
      </section>}

      {task === "label" && <ShippingGuides locale={locale} />}

      <section className="border-y border-line bg-white">
        <div className="site-wrap grid gap-8 py-8 sm:py-10 lg:grid-cols-[1.2fr_0.8fr] lg:gap-16">
          <div>
            <h2 className="site-title text-3xl">{t("How it works")}</h2>
            <ol className="mt-3 list-decimal space-y-2 pl-5 leading-relaxed text-muted marker:font-semibold marker:text-brand-700">
              {tool.steps.map(step => <li key={step} className="pl-1">{step}</li>)}
            </ol>
            {!task && tool.useCase && (
              <div className="mt-5 max-w-[65ch] border-l-2 border-brand-100 pl-4" data-use-case={tool.slug}>
                <h3 className="font-semibold">{labels[locale].example}</h3>
                <p className="mt-1 text-sm leading-6 text-muted">{tool.useCase}</p>
              </div>
            )}
          </div>
          {tool.limitation && (
            <div className="border-t border-line pt-5 lg:border-l lg:border-t-0 lg:pl-8 lg:pt-0">
              <h2 className="text-base font-semibold">{t("Important limits")}</h2>
              <p className="mt-2 text-sm leading-6 text-muted">{tool.limitation}</p>
              <TaskLink slug={tool.slug} locale={locale} />
            </div>
          )}
        </div>
      </section>

      {tool.workflow === "split" && <SplitExamples locale={locale} />}
      {tool.workflow === "pdf-to-text" && <TextExample locale={locale} />}
      <DocumentExample slug={tool.slug} locale={locale} />
      {tool.workflow === "compress" && <CompressionExamples locale={locale} />}

      {guide && (
        <section className="site-wrap border-b border-line py-8 sm:py-12" aria-labelledby="tool-guide-heading">
          <h2 id="tool-guide-heading" className="site-title max-w-[30ch] text-3xl sm:text-4xl">{guide.heading}</h2>
          <div className="mt-4 max-w-[70ch] space-y-3 leading-relaxed text-muted">
            {guide.paragraphs.map(paragraph => <p key={paragraph}>{paragraph}</p>)}
          </div>
          <div className="mt-6 grid gap-6 sm:grid-cols-2">
            <div className="rounded-lg border border-line bg-white p-5">
              <h3 className="font-semibold">{guide.exampleHeading}</h3>
              <p className="mt-2 text-sm leading-6 text-muted">{guide.example}</p>
            </div>
            <div className="border-t border-line pt-5 sm:border-l sm:border-t-0 sm:pl-6 sm:pt-0">
              <h3 className="font-semibold">{guide.tipsHeading}</h3>
              <ul className="ml-4 mt-2 list-disc space-y-1 text-sm leading-6 text-muted">
                {guide.tips.map(tip => <li key={tip}>{tip}</li>)}
              </ul>
            </div>
          </div>
        </section>
      )}

      <WorkflowNote slug={tool.slug} locale={locale} />

      {relatedLinks.length > 0 && (
        <section className="site-wrap py-8 sm:py-11">
          <h2 className="site-title mb-4 text-3xl">{guide?.relatedHeading ?? t("Related tools")}</h2>
          <div className="tool-link-grid grid gap-px overflow-hidden rounded-lg border border-line bg-line sm:grid-cols-2 lg:grid-cols-3">
            {relatedLinks.map(({ slug, label, description }) => (
              <a
                key={slug}
                href={getLocalizedPath(locale, `/${slug}`)}
                className="group flex items-start gap-3 bg-white px-4 py-4 hover:bg-mist focus-visible:outline-offset-[-3px]"
              >
                <div className="min-w-0 flex-1">
                  <h3 className="font-semibold leading-snug group-hover:text-brand-700">{label}</h3>
                  <p className="mt-1 text-sm leading-5 text-muted">{description}</p>
                </div>
                <ArrowRight aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-muted group-hover:text-brand-700" />
              </a>
            ))}
          </div>
        </section>
      )}

      <section id="faq" className="site-wrap grid gap-4 pb-10 sm:pb-14 lg:grid-cols-[0.8fr_1.2fr] lg:gap-12">
        <h2 className="site-title text-3xl">{t("FAQ")}</h2>
        <FaqList faqs={tool.faqs} />
      </section>
      <SiteFooter locale={locale} t={t} />
    </main>
  );
}
