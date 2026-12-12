"use client";

import { useState } from "react";
import { ArrowDown, ArrowUp, ArrowDownAZ, ArrowUpDown, GripVertical, Trash2 } from "lucide-react";
import { useLocale, useTranslation } from "@/components/i18n/LocaleProvider";
import { type MergeInput, selectionStatus } from "@/lib/pdf/toolkit/merge";

export function formatBytes(bytes: number) {
  if (bytes < 1024 * 1024) return `${Math.max(1, Math.round(bytes / 1024))} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

const control = "inline-flex size-10 shrink-0 items-center justify-center rounded-md text-muted hover:bg-mist hover:text-ink disabled:opacity-30";
const action = "inline-flex min-h-10 items-center gap-1.5 rounded-md border border-line bg-white px-2.5 text-sm font-medium hover:bg-paper";

export function MergeQueue({ files, disabled, update }: {
  files: MergeInput[];
  disabled: boolean;
  update: (files: MergeInput[]) => void;
}) {
  const t = useTranslation();
  const locale = useLocale();
  const [dragged, setDragged] = useState<number>();
  const [target, setTarget] = useState<number>();
  const status = files.map(selectionStatus);
  const loaded = status.every(item => item.count > 0);
  const total = status.reduce((sum, item) => sum + item.count, 0);
  function move(from: number, to: number) {
    if (disabled || from === to || to < 0 || to >= files.length) return;
    const reordered = [...files];
    reordered.splice(to, 0, ...reordered.splice(from, 1));
    update(reordered);
  }
  function stopDrag() {
    setDragged(undefined);
    setTarget(undefined);
  }
  return (
    <fieldset className="min-w-0" disabled={disabled}>
      <legend className="w-full text-sm font-semibold text-ink">
        {t("PDF order")}
        <span className="ml-2 font-normal text-muted">
          {files.length} {t(files.length === 1 ? "file" : "files")} · {formatBytes(files.reduce((sum, row) => sum + row.file.size, 0))}
        </span>
      </legend>
      {files.length > 1 && (
        <div className="mt-2 flex flex-wrap gap-2">
          <button type="button" className={action} onClick={() =>
            update([...files].sort((a, b) => a.file.name.localeCompare(b.file.name, locale, { numeric: true, sensitivity: "base" })))
          }>
            <ArrowDownAZ aria-hidden="true" size={16} />{t("Sort by name")}
          </button>
          <button type="button" className={action} onClick={() => update([...files].reverse())}>
            <ArrowUpDown aria-hidden="true" size={16} />{t("Reverse order")}
          </button>
        </div>
      )}
      <p className="mt-3 text-xs leading-5 text-muted">
        {t("Leave empty for all pages. Example: 1-3, 5. The entered order is preserved.")}
      </p>
      <ol className="mt-2 max-h-[24rem] space-y-2 overflow-y-auto overscroll-contain p-1">
        {files.map(({ id, file, count, selection }, index) => {
          const message = status[index].error;
          const errorId = `input-${id}-error`;
          return (
            <li key={id}
              className={`min-w-0 rounded-lg border p-2.5 ${target === index ? "border-brand-700 bg-brand-50" : "border-line bg-paper"}`}
              onDragOver={event => {
                if (dragged === undefined || disabled) return;
                event.preventDefault();
                event.dataTransfer.dropEffect = "move";
                setTarget(index);
              }}
              onDrop={event => {
                if (dragged === undefined) return;
                event.preventDefault();
                move(dragged, index);
                stopDrag();
              }}
            >
              <div className="flex flex-col gap-1 min-[470px]:flex-row min-[470px]:items-center">
                <div className="flex min-w-0 flex-1 items-center gap-2 sm:cursor-grab" draggable={!disabled}
                  onDragStart={event => {
                    event.dataTransfer.setData("text/plain", String(index + 1));
                    event.dataTransfer.effectAllowed = "move";
                    setDragged(index);
                  }}
                  onDragEnd={stopDrag}>
                  <GripVertical aria-hidden="true" size={16} className="hidden shrink-0 text-muted sm:block" />
                  <span className="grid size-6 shrink-0 place-items-center rounded bg-white text-xs font-semibold text-brand-700">{index + 1}</span>
                  <div className="min-w-0">
                    <div className="line-clamp-2 [overflow-wrap:anywhere] text-sm font-semibold" title={file.name}>{file.name}</div>
                    <div className="text-xs text-muted">
                      {formatBytes(file.size)}
                      {count && <> · {count} {t(count === 1 ? "Page" : "Pages")}</>}
                    </div>
                  </div>
                </div>
                <div className="flex shrink-0 justify-end">
                  <button type="button" className={control} disabled={index === 0} title={t("Move up")}
                    aria-label={t("Move up") + ": " + file.name} onClick={() => move(index, index - 1)}>
                    <ArrowUp aria-hidden="true" size={16} />
                  </button>
                  <button type="button" className={control} disabled={index === files.length - 1} title={t("Move down")}
                    aria-label={t("Move down") + ": " + file.name} onClick={() => move(index, index + 1)}>
                    <ArrowDown aria-hidden="true" size={16} />
                  </button>
                  <button type="button" className={control} title={t("Remove")} aria-label={t("Remove") + ": " + file.name}
                    onClick={() => update(files.filter(row => row.id !== id))}>
                    <Trash2 aria-hidden="true" size={16} />
                  </button>
                </div>
              </div>
              {count ? (
                <label className="mt-2 flex items-center gap-2 text-sm text-muted">
                  {t("Pages")}
                  <input value={selection} aria-label={t("Pages") + ": " + file.name} autoComplete="off" spellCheck={false}
                    aria-invalid={Boolean(message)} aria-describedby={message ? errorId : undefined}
                    className="min-h-10 min-w-0 flex-1 rounded-md border border-line bg-white px-2 text-base text-ink placeholder:text-muted aria-invalid:border-brand-700 sm:text-sm"
                    placeholder={t("All pages")}
                    onChange={event => update(files.map(row => row.id === id ? { ...row, selection: event.target.value } : row))} />
                </label>
              ) : !message && <p className="mt-2 text-xs text-muted">{t("Reading document…")}</p>}
              {message && <p id={errorId} role="alert" className="mt-2 text-sm text-brand-700">{t(message)}</p>}
            </li>
          );
        })}
      </ol>
      <div role="status" className="mt-2 text-sm font-semibold tabular-nums">
        {loaded && files.length > 1 && <>{t("Output")} · 1 PDF · {total} {t("Pages")}</>}
      </div>
    </fieldset>
  );
}
