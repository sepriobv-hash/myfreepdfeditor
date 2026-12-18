"use client";
import { useEffect, useMemo, useRef, useState } from "react";
import { Download } from "lucide-react";
import { useTranslation, useLocale } from "@/components/i18n/LocaleProvider";
import type { Labels } from "@/lib/documents/labels";
import { getLocalizedPath } from "@/lib/localePaths";
import { NoteReview } from "./NoteReview";
import { changeReport } from "@/lib/documents/report";
import {
  compare,
  markdown,
  type DocumentText,
  type Difference,
  type NoteMode,
} from "@/lib/documents/text";
import { errorKey, fileBase } from "@/lib/pdf/toolkit/core";
import type { Save } from "./DocumentWorkspace";
import s from "./documents.module.css";
import { PdfPreview } from "./workflows/PdfPreview";

function Source({
  file,
  total,
  initial = 1,
  areas = [],
  side,
  change,
}: {
  file: File;
  total: number;
  initial?: number;
  areas?: Difference["olderAreas"];
  side?: "older" | "newer";
  change?: number;
}) {
  const t = useTranslation();
  const [bytes, setBytes] = useState<ArrayBuffer>();
  const [page, setPage] = useState(initial);
  const viewport = useRef<HTMLDivElement>(null);
  const marks = areas
    .filter((area) => area.page === page)
    .map((area) => area.rect);
  const top = marks[0]?.y;
  useEffect(() => {
    setPage(initial);
  }, [initial, change]);
  useEffect(() => {
    const box = viewport.current;
    const canvas = box?.querySelector("canvas");
    if (!box || !canvas || !side) return;
    const center = () => {
      box.scrollTop = Math.max(
        0,
        (top ?? 0) * canvas.clientHeight - box.clientHeight * 0.4,
      );
    };
    const observer = new ResizeObserver(center);
    observer.observe(canvas);
    center();
    return () => observer.disconnect();
  }, [top, page, bytes, side]);
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    let active = true;
    void file
      .arrayBuffer()
      .then((buffer) => {
        if (active) setBytes(buffer);
      })
      .catch(() => {
        if (active) setFailed(true);
      });
    return () => {
      active = false;
    };
  }, [file]);
  return (
    <div>
      <div className={s.row}>
        <button
          className={s.btn}
          aria-label={t("Previous page")}
          disabled={page <= 1}
          onClick={() => setPage(page - 1)}
        >
          ←
        </button>
        <label>
          {t("Page")}{" "}
          <select
            value={page}
            onChange={(e) => setPage(Number(e.target.value))}
          >
            {Array.from({ length: total }, (_, i) => (
              <option key={i} value={i + 1}>
                {i + 1} / {total}
              </option>
            ))}
          </select>
        </label>
        <button
          className={s.btn}
          aria-label={t("Next page")}
          disabled={page >= total}
          onClick={() => setPage(page + 1)}
        >
          →
        </button>
      </div>
      <div className={s.viewport} ref={viewport}>
        {bytes && (
          <PdfPreview
            bytes={bytes}
            page={page}
            rects={marks}
            highlight={side}
          />
        )}
      </div>
      {failed && (
        <p role="alert">{t("Preview could not be loaded. Try another PDF.")}</p>
      )}
    </div>
  );
}

export default function TextEditor({
  files,
  docs,
  l,
  save,
  prepareOcr,
}: {
  prepareOcr?: () => void;
  files: File[];
  docs: DocumentText[];
  l: Labels;
  save: Save;
}) {
  const t = useTranslation(),
    locale = useLocale();
  const pair = docs.length === 2;
  const [mode, setMode] = useState<NoteMode>("md");
  const [tables, setTables] = useState(true);
  const [change, setChange] = useState(0);
  const [showSources, setShowSources] = useState(true);
  const pageLabel = t("Page");
  const [strip, setStrip] = useState(false);
  const [edited, edit] = useState<string | null>(null);
  const [copied, setCopied] = useState("");
  const result = useMemo(() => {
    try {
      if (pair) return { changes: compare(docs[0], docs[1], strip) };
      const value = markdown(docs[0], strip, mode, tables, pageLabel);
      if (!value) throw new Error("NO_SELECTABLE_TEXT");
      return { value };
    } catch (e) {
      return { error: errorKey(e) };
    }
  }, [docs, pair, strip, mode, tables, pageLabel]);
  const value = edited ?? result.value ?? "";
  const changes = result.changes;
  const active = changes?.[change];
  const recognized = docs[0].flatMap((page, i) =>
    page.some((line) => line.recognized) ? [i + 1] : [],
  );
  async function copyText(content: string) {
    try {
      await navigator.clipboard.writeText(content);
      setCopied(l.saved);
    } catch {
      setCopied(t("Select and copy the text manually."));
    }
  }
  const repeats = useMemo(
    () =>
      Array.from(
        new Set(
          docs
            .flat(2)
            .filter((line) => line.edge)
            .map((line) => line.text),
        ),
      ),
    [docs],
  );
  function download(text: string, ext: string) {
    save(async () => ({
      name: fileBase(files[0].name) + ext,
      blob: new Blob([text], {
        type:
          (ext.endsWith(".html")
            ? "text/html"
            : pair
              ? "text/plain"
              : "text/markdown") + ";charset=utf-8",
      }),
    }));
  }
  function report(html = false) {
    if (!changes) return;
    const content = [
      l.textOnly,
      l.strip + " " + (strip ? "✓" : "–"),
      ...docs.map((d, i) =>
        [
          i ? l.newer : l.older,
          d.length + " " + l.pages,
          l.scan + " " + (missing(d) || "–"),
        ].join(" · "),
      ),
    ];
    if (html) {
      download(changeReport(changes, locale, l, content), "-diff.html");
      return;
    }
    content.push(
      changes.length ? l.changes + " · " + changes.length : l.equal,
      ...changes.map((c, i) =>
        [
          i +
            1 +
            ". " +
            l.older +
            " (" +
            c.from +
            ") → " +
            l.newer +
            " (" +
            c.to +
            ")",
          c.before,
          "− " + c.left,
          "+ " + c.right,
          c.after,
        ].join("\n"),
      ),
    );
    download(content.join("\n\n"), "-diff.txt");
  }
  function missing(doc: DocumentText) {
    return doc.flatMap((p, i) => (!p.length ? [i + 1] : [])).join(", ");
  }
  return (
    <div className={s.text}>
      <div className={s.row}>
        {docs.map((doc, i) => (
          <div key={i}>
            <strong>
              {i ? l.newer : l.older} · {l.pages} ({doc.length})
            </strong>
            {missing(doc) && (
              <p className={s.warning}>
                {l.scan} · {missing(doc)}{" "}
                {prepareOcr && doc.length <= 20 ? (
                  <button
                    type="button"
                    className={s.link}
                    disabled={edited !== null}
                    onClick={prepareOcr}
                  >
                    {t("Use OCR on pages without selectable text")}
                  </button>
                ) : (
                  <a href={getLocalizedPath(locale, "/scanned-pdf-to-text")}>
                    OCR →
                  </a>
                )}
              </p>
            )}
          </div>
        ))}
      </div>
      {pair ? <p>{l.textOnly}</p> : <p>{l.order}</p>}
      {repeats.length > 0 && (
        <details className={s.repeats}>
          <summary>
            {l.repeats} ({repeats.length})
          </summary>
          {repeats.map((row) => (
            <p key={row}>{strip ? <del>{row}</del> : <mark>{row}</mark>}</p>
          ))}
        </details>
      )}
      <label className={s.check}>
        <input
          type="checkbox"
          checked={strip}
          disabled={edited !== null}
          onChange={() => {
            setCopied("");
            setChange(0);
            setStrip(!strip);
          }}
        />
        {l.strip}
      </label>
      {result.error && (
        <p role="alert" className={s.warning}>
          {t(result.error)}
        </p>
      )}
      {changes && (
        <>
          <h3 role="status">
            {changes.length ? l.changes + " · " + changes.length : l.equal}
          </h3>
          <div className={s.row}>
            <button
              type="button"
              className={s.btn}
              aria-pressed={showSources}
              onClick={() => setShowSources(!showSources)}
            >
              <span className={s.wideOnly}>{l.sideBySide}</span>
              <span className={s.compactOnly}>
                {l.older} / {l.newer}
              </span>
            </button>
            {!!changes.length && (
              <div className={s.stepper}>
                <button
                  className={s.btn}
                  aria-label={l.previousChange}
                  disabled={!change}
                  onClick={() => setChange(change - 1)}
                >
                  ←
                </button>
                <span aria-live="polite">
                  {change + 1} / {changes.length}
                </span>
                <button
                  className={s.btn}
                  aria-label={l.nextChange}
                  disabled={change >= changes.length - 1}
                  onClick={() => setChange(change + 1)}
                >
                  →
                </button>
              </div>
            )}
          </div>
          {showSources && (
            <div data-sources>
              {active && (
                <p className={s.context}>
                  {active.before}{" "}
                  <span className={s.deleted}>{active.left}</span>{" "}
                  <span className={s.inserted}>{active.right}</span>{" "}
                  {active.after}
                </p>
              )}
              <div className={s.cols}>
                {docs.map((doc, i) => (
                  <div key={i}>
                    <h3>{i ? l.newer : l.older}</h3>
                    <Source
                      file={files[i]}
                      total={doc.length}
                      initial={i ? active?.to : active?.from}
                      change={change}
                      areas={i ? active?.newerAreas : active?.olderAreas}
                      side={i ? "newer" : "older"}
                    />
                  </div>
                ))}
              </div>
              {active && <small>{l.position}</small>}
            </div>
          )}
          {!!changes.length && (
            <ol className={s.diff}>
              {changes.map(({ left, right, from, to, before, after }, i) => (
                <li key={i} aria-current={change === i ? "true" : undefined}>
                  <button
                    className={s.link}
                    onClick={() => {
                      setChange(i);
                      setShowSources(true);
                      requestAnimationFrame(() =>
                        document
                          .querySelector("[data-sources]")
                          ?.scrollIntoView({ block: "start" }),
                      );
                    }}
                  >
                    {l.changes} · {i + 1}
                  </button>
                  <div className={s.compare}>
                    <div>
                      <strong>
                        {i + 1} · {l.older} · {t("Page")} {from}
                      </strong>
                      <p>
                        {before} {left ? <del>{left}</del> : "…"} {after}
                      </p>
                    </div>
                    <div>
                      <strong>
                        {l.newer} · {t("Page")} {to}
                      </strong>
                      <p>
                        {before} {right ? <ins>{right}</ins> : "…"} {after}
                      </p>
                    </div>
                  </div>
                </li>
              ))}
            </ol>
          )}
          <div className={s.row}>
            <button data-export className={s.primary} onClick={() => report()}>
              <Download size={17} aria-hidden />
              {l.report} · TXT
            </button>
            <button
              data-html-report
              className={s.btn}
              onClick={() => report(true)}
            >
              <Download size={17} aria-hidden />
              {l.report} · HTML
            </button>
          </div>
        </>
      )}
      {result.value && (
        <>
          {recognized.length > 0 && (
            <p className={s.warning} data-recognized>
              OCR · {l.pages} {recognized.join(", ")}.{" "}
              {t(
                "OCR can misread letters and digits. Compare names and numbers with your scan before using the text.",
              )}
            </p>
          )}
          <div className={s.row} role="group" aria-label="Markdown">
            {(["md", "ai", "obsidian"] as const).map((key) => (
              <button
                key={key}
                className={s.btn}
                disabled={edited !== null}
                aria-pressed={mode === key}
                onClick={() => {
                  setMode(key);
                  setCopied("");
                }}
              >
                {key === "ai"
                  ? "ChatGPT / Claude"
                  : key === "obsidian"
                    ? "Obsidian"
                    : "Markdown"}
              </button>
            ))}
          </div>
          <div className={s.row}>
            <span>{l.tableFormat}</span>
            <button
              type="button"
              disabled={edited !== null}
              className={s.btn}
              aria-pressed={tables}
              onClick={() => {
                setTables(!tables);
                setCopied("");
              }}
            >
              {tables ? "Markdown → " + l.plain : l.plain + " → Markdown"}
            </button>
            {mode !== "md" && (
              <small>
                {l.pageRefs} ·{" "}
                {mode === "ai" ? "## " + pageLabel + " 1" : "^pdf-1"}
              </small>
            )}
          </div>
          <div className={s.cols}>
            <Source file={files[0]} total={docs[0].length} />
            <div>
              <h3>
                <label htmlFor="markdown-output">{l.edit}</label>
              </h3>
              <textarea
                id="markdown-output"
                spellCheck={false}
                rows={20}
                value={value}
                onChange={(e) => {
                  edit(e.target.value === result.value ? null : e.target.value);
                  setCopied("");
                }}
              />
            </div>
          </div>
          <NoteReview l={l} value={value} ai={mode === "ai"} copy={copyText} />
          <div className={s.row}>
            <button
              data-export
              className={s.primary}
              disabled={!value.trim()}
              onClick={() => download(value, ".md")}
            >
              <Download size={17} aria-hidden />
              {t("Download")} .md
            </button>
            <button
              className={s.btn}
              disabled={!value.trim()}
              onClick={() => void copyText(value)}
            >
              {t("Copy text")}
            </button>
            <button
              className={s.btn}
              disabled={edited === null}
              onClick={() => {
                edit(null);
                setCopied("");
              }}
            >
              {l.restore}
            </button>
            <span role="status">{copied}</span>
          </div>
        </>
      )}
    </div>
  );
}
