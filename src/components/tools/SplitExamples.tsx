import type { SupportedLocale } from "@/lib/i18n";
import { planSplit, type SplitMode } from "@/lib/pdf/toolkit/selection";
import { translators } from "@/lib/translations";

const examples: { mode: SplitMode; label: string; selection: string }[] = [
  { mode: "pages", label: "One PDF per page", selection: "" },
  { mode: "fixed", label: "Fixed number of pages", selection: "" },
  { mode: "ranges", label: "Custom ranges", selection: "1-2, 3-5" },
];

export function SplitExamples({ locale }: { locale: SupportedLocale }) {
  const t = translators[locale];
  return (
    <figure className="site-wrap border-b border-line py-7 sm:py-10">
      <figcaption className="mb-4 flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
        <span className="text-xl font-semibold">{t("Example")} · 5 {t("Pages")}</span>
        <a href="/examples/pages-sample.pdf" download className="inline-flex min-h-10 items-center text-sm font-semibold text-brand-700 hover:underline">
          {t("Download sample PDF")}
        </a>
      </figcaption>
      <div className="grid gap-px overflow-hidden rounded-lg border border-line bg-line md:grid-cols-3">
        {examples.map(({ mode, selection, label }) => {
          const groups = planSplit(selection, 5, { mode, size: "2" });
          return (
            <div key={mode} className="flex flex-col bg-white p-4 sm:p-5">
              <h3 className="font-semibold">{t(label)}</h3>
              <p className="mt-1 grow text-sm text-muted">
                {selection || (mode === "fixed" ? `2 · ${t("Pages per file")}` : t("All pages"))}
              </p>
              <ol className="mt-5 flex flex-wrap gap-1.5" aria-label={t("Output")}>
                {groups.map(pages => (
                  <li key={pages[0]} className="flex gap-0.5 rounded-md border border-[#dccabb] bg-paper p-1">
                    <span className="sr-only">PDF</span>
                    {pages.map(page => (
                      <span key={page} className="grid h-8 w-5 place-items-center rounded-sm bg-white font-mono text-sm font-medium text-brand-700 shadow-sm">
                        {page + 1}
                      </span>
                    ))}
                  </li>
                ))}
              </ol>
              <p className="mt-3 text-sm font-medium">{groups.length} × PDF · ZIP</p>
            </div>
          );
        })}
      </div>
    </figure>
  );
}
