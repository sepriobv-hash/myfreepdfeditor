"use client";

import { useId, useState } from "react";
import { ChevronDown, FileOutput, LayoutGrid } from "lucide-react";
import { practiceCopy } from "@/lib/practiceCopy";
import { useLocale, useTranslation } from "@/components/i18n/LocaleProvider";
import {
  formatPages, parsePages, planSplit, selectionError, type SplitMode, type SplitOptions,
} from "@/lib/pdf/toolkit/selection";
import { PagePicker } from "./PagePicker";

const field = "mt-1.5 min-h-11 w-full rounded-md border border-[#c5b9ac] bg-white px-3 py-2 text-base font-normal sm:text-sm";
const chip = "min-h-10 rounded-md border border-line bg-white px-3 py-1 text-sm font-medium hover:bg-paper disabled:opacity-40";

type Props = {
  bytes: ArrayBuffer;
  count: number;
  selection: string;
  error: string;
  onChange: (selection: string) => void;
  split?: SplitOptions;
  practice: boolean;
  onSplit: (options: SplitOptions) => void;
};

export function PageSelection({ bytes, count, selection, error, onChange, split, practice, onSplit }: Props) {
  const t = useTranslation();
  const copy = practiceCopy[useLocale()];
  const id = useId();
  const [expanded, setExpanded] = useState(false);
  const ranges = split?.mode === "ranges";
  let groups: number[][] = [];
  let problem = "";
  try {
    groups = split ? planSplit(selection, count, split) : [parsePages(selection, count)];
  } catch (error) {
    problem = t(selectionError(error));
  }

  function preset(parity: number) {
    const pages = Array.from({ length: count }, (_, i) => i).filter(i => i % 2 === parity);
    onChange(formatPages(pages));
  }

  return (
    <div className="space-y-3">
      {split && (
        <div className="flex flex-wrap gap-3">
          <label className="min-w-0 flex-[2_1_12rem] text-sm font-semibold">
            {t("Split by")}
            <select className={field} value={split.mode}
              onChange={event => onSplit({ ...split, mode: event.target.value as SplitMode })}>
              <option value="pages">{t("One PDF per page")}</option>
              <option value="fixed">{t("Fixed number of pages")}</option>
              <option value="ranges">{t("Custom ranges")}</option>
            </select>
          </label>
          {split.mode === "fixed" && (
            <label className="min-w-0 flex-[1_1_7rem] text-sm font-semibold">
              {t("Pages per file")}
              <input type="number" inputMode="numeric" min={1} max={count} step={1} className={field}
                value={split.size} onChange={event => onSplit({ ...split, size: event.target.value })} />
            </label>
          )}
        </div>
      )}
      <div>
        <label className="block text-sm font-semibold" htmlFor={id}>
          {ranges ? t("Page ranges") : t("Pages to process")}
        </label>
        <input id={id} value={selection} className={field}
          placeholder={ranges ? "1-2, 3-5" : "1-3, 5"} autoComplete="off" spellCheck={false}
          aria-describedby={id + "-hint " + id + "-result"}
          onChange={event => onChange(event.target.value)} />
        <p id={id + "-hint"} className="mt-1.5 text-xs leading-5 text-muted">
          {ranges
            ? t("Each comma starts a new PDF. For example, 1-2, 3-5 makes two files.")
            : t("Leave empty for all pages. Example: 1-3, 5. The entered order is preserved.")}
        </p>
      </div>
      {!ranges && (
        <>
          <div className="flex flex-wrap gap-1.5">
            <button type="button" className={chip} onClick={() => onChange("")}>{t("All pages")}</button>
            {!split && count > 1 && (
              <>
                <button type="button" className={chip} onClick={() => onChange("1")}>{copy.first}</button>
                <button type="button" className={chip} onClick={() => onChange(String(count))}>{copy.last}</button>
              </>
            )}
            <button type="button" className={chip} onClick={() => preset(0)}>{t("Odd pages")}</button>
            <button type="button" className={chip} disabled={count < 2} onClick={() => preset(1)}>{t("Even pages")}</button>
            {!split && practice && count === 5 && (
              <button type="button" className={chip} onClick={() => onChange("5,1-2")}>
                {t("Example")} · 5,1-2
              </button>
            )}
          </div>
          <div>
            <button className="flex min-h-10 w-full items-center gap-2 text-left text-sm font-semibold text-brand-700"
              type="button" aria-expanded={expanded} onClick={() => setExpanded(!expanded)}>
              <LayoutGrid aria-hidden="true" size={16} />
              {t("Select from thumbnails")}
              <ChevronDown aria-hidden="true" size={16} className={expanded ? "ml-auto rotate-180" : "ml-auto"} />
            </button>
            {expanded && <PagePicker bytes={bytes} count={count} pages={selection.trim() ? groups.flat() : []} onChange={onChange} />}
          </div>
        </>
      )}
      <div id={id + "-result"} hidden={!!problem && problem === error} role="status" aria-atomic="true" className="rounded-lg bg-paper p-3 text-sm leading-5">
        {problem ? <p className="text-brand-700">{problem}</p> : (
          <>
            <p className="flex items-center gap-2 font-semibold">
              <FileOutput aria-hidden="true" size={17} className="shrink-0 text-brand-700" />
              {t("Output")} · PDF × {groups.length}{groups.length > 1 ? " · ZIP" : ""}
            </p>
            <ol className="mt-2 flex flex-wrap gap-1.5 text-xs tabular-nums">
              {groups.slice(0, 6).map(group => (
                <li key={group[0]} className="min-w-0 break-words rounded border border-line bg-white px-2 py-1">
                  {t(group.length === 1 ? "Page" : "Pages")} {formatPages(group)}
                </li>
              ))}
              {groups.length > 6 && <li className="px-1 py-1">+{groups.length - 6}</li>}
            </ol>
          </>
        )}
      </div>
    </div>
  );
}
