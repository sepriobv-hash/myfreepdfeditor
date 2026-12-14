"use client";
import { useEffect, useMemo, useState } from "react";
import { Download } from "lucide-react";
import { useTranslation, useLocale } from "@/components/i18n/LocaleProvider";
import type { Labels } from "@/lib/documents/labels";
import { getLocalizedPath } from "@/lib/localePaths";
import { compare, markdown, type DocumentText } from "@/lib/documents/text";
import { errorKey, fileBase } from "@/lib/pdf/toolkit/core";
import type { Save } from "./DocumentWorkspace";
import s from "./documents.module.css";
import { PdfPreview } from "./workflows/PdfPreview";

function Source({ file, total }: { file: File; total: number }) {
  const t = useTranslation();
  const [bytes, setBytes] = useState<ArrayBuffer>();
  const [page, setPage] = useState(1);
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
      <div className={s.viewport}>
        {bytes && <PdfPreview bytes={bytes} page={page} />}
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
}: {
  files: File[];
  docs: DocumentText[];
  l: Labels;
  save: Save;
}) {
  const t = useTranslation(),
    locale = useLocale();
  const pair = docs.length === 2;
  const [strip, setStrip] = useState(false);
  const [edited, edit] = useState<string | null>(null);
  const [copied, setCopied] = useState("");
  const result = useMemo(() => {
    try {
      if (pair) return { changes: compare(docs[0], docs[1], strip) };
      const value = markdown(docs[0], strip);
      if (!value) throw new Error("NO_SELECTABLE_TEXT");
      return { value };
    } catch (e) {
      return { error: errorKey(e) };
    }
  }, [docs, pair, strip]);
  const value = edited ?? result.value ?? "";
  const changes = result.changes;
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
        type: (pair ? "text/plain" : "text/markdown") + ";charset=utf-8",
      }),
    }));
  }
  function report() {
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
    ];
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
                <a href={getLocalizedPath(locale, "/scanned-pdf-to-text")}>
                  OCR →
                </a>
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
          {!!changes.length && (
            <ol className={s.diff}>
              {changes.map(({ left, right, from, to, before, after }, i) => (
                <li key={i}>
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
          <button data-export className={s.primary} onClick={report}>
            <Download size={17} aria-hidden />
            {l.report} · TXT
          </button>
        </>
      )}
      {result.value && (
        <>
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
              onClick={async () => {
                try {
                  await navigator.clipboard.writeText(value);
                  setCopied(l.saved);
                } catch {
                  setCopied(t("Select and copy the text manually."));
                }
              }}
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
