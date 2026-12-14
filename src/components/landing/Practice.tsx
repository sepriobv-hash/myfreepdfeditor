"use client";

import { useEffect, useRef, useState, type PointerEvent } from "react";
import { FileText, Highlighter, Maximize2, MousePointer2, PencilLine, Redo2, Signature, Sunrise, Type, Undo2, X } from "lucide-react";
import Image from "next/image";
import { useTranslation } from "@/components/i18n/LocaleProvider";
import { useBrowserReady } from "@/hooks/useFilePicker";
import type { DemoLabels } from "./homeContent";
import s from "./home.module.css";

type Page = { title: string; highlighted: boolean; lines: string; signature: string };
const initial: Page = { title: "Amalfi", highlighted: true, lines: "", signature: "" };

// Store only local SVG coordinates. Don't send demo edits or strokes to analytics.
function Ink({ value, label, onStroke }: { value: string; label: string; onStroke: (line: string) => void }) {
  const pointer = useRef<number | null>(null);
  const draft = useRef<SVGPathElement>(null);
  function point(e: PointerEvent<SVGSVGElement>) {
    const box = e.currentTarget.getBoundingClientRect();
    return Math.round(700 * (e.clientX - box.left) / box.width) + " " + Math.round(430 * (e.clientY - box.top) / box.height);
  }
  return (
    <svg viewBox="0 0 700 430" preserveAspectRatio="none" aria-label={label} role="img"
      className={s.ink} fill="none" stroke="currentColor" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round"
      onPointerDown={e => {
        if (pointer.current !== null || e.button !== 0) return;
        pointer.current = e.pointerId;
        e.currentTarget.setPointerCapture(e.pointerId);
        draft.current?.setAttribute("d", "M" + point(e) + "l0.1 0");
      }}
      onPointerMove={e => {
        if (pointer.current !== e.pointerId || !draft.current) return;
        draft.current.setAttribute("d", draft.current.getAttribute("d") + "L" + point(e));
      }}
      onLostPointerCapture={e => {
        if (pointer.current !== e.pointerId) return;
        pointer.current = null;
        const path = draft.current?.getAttribute("d");
        if (path) onStroke(path);
        draft.current?.removeAttribute("d");
      }}
    >
      <path d={value} /><path ref={draft} />
    </svg>
  );
}

export function Practice({ labels, expanded, onExpand, onClose }: {
  labels: DemoLabels; expanded: boolean; onExpand: () => void; onClose: () => void;
}) {
  const t = useTranslation();
  const ready = useBrowserReady();
  const [demo, hint, journal, subtitle, text, notes, editTitle, drawHint, signHint] = labels;
  const [history, setHistory] = useState([initial]);
  const [index, setIndex] = useState(0);
  const [drawing, setDrawing] = useState(false);
  const [editing, setEditing] = useState(false);
  const [signature, setSignature] = useState("");
  const input = useRef<HTMLInputElement>(null);
  const pad = useRef<HTMLDialogElement>(null);
  const page = history[index];

  function commit(changes: Partial<Page>) {
    const next = [...history.slice(0, index + 1), { ...page, ...changes }].slice(-30);
    setHistory(next);
    setIndex(next.length - 1);
  }
  function edit() {
    setDrawing(false);
    setEditing(true);
    input.current?.focus({ preventScroll: true });
    input.current?.select();
  }
  function accept() {
    const title = input.current?.value.trim();
    if (title && title !== page.title) commit({ title });
    else if (input.current) input.current.value = page.title;
    setEditing(false);
  }
  const name = page.title;
  const dialog = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    if (expanded) dialog.current?.showModal();
  }, [expanded]);

  const view = (
    <div className={s.practice} data-practice="">
      <div className={s.frame}>
        <div className={s.bar} role="group" aria-label={demo}>
          <button disabled={!ready} onClick={edit} data-active={!drawing}><Type />{t("Text")}</button>
          <button disabled={!ready} onClick={() => commit({ highlighted: !page.highlighted })} aria-pressed={page.highlighted}>
            <Highlighter />{t("Highlight")}
          </button>
          <button disabled={!ready} onClick={() => { setDrawing(false); setSignature(""); pad.current?.showModal(); }}>
            <Signature />{t("Sign")}
          </button>
          <button disabled={!ready} aria-pressed={drawing} data-active={drawing} onClick={() => setDrawing(!drawing)}>
            <PencilLine />{t("Draw")}
          </button>
          <button disabled={!index} aria-label={t("Undo")} title={t("Undo")} onClick={() => setIndex(index - 1)}><Undo2 /></button>
          <button disabled={index === history.length - 1} aria-label={t("Redo")} title={t("Redo")} onClick={() => setIndex(index + 1)}><Redo2 /></button>
        </div>
        <div className={s.workspace}>
          <div className={s.paper}>
            <Image className={s.coast} src="/brand/amalfi-v1.svg" alt="" width={340} height={430} unoptimized priority fetchPriority="high" />
            <div className={s.journal}><Sunrise />{journal}</div>
            <button type="button" className={s.title} hidden={editing || drawing} onClick={edit} aria-label={editTitle}>
              <i /><i /><i /><i />
              <MousePointer2 />
            </button>
            <span className={s.name} hidden={editing} style={{ fontSize: Math.min(11.8, 70 / Math.max(1, Array.from(name).length)) + "cqw" }}>{name}</span>
            <input ref={input} key={name} defaultValue={name} className={s.field} data-editing={editing}
              tabIndex={editing ? 0 : -1} aria-hidden={!editing} maxLength={16} aria-label={editTitle}
              enterKeyHint="done" autoComplete="off" spellCheck={false}
              onBlur={accept} onKeyDown={e => {
                if (e.nativeEvent.isComposing) return;
                if (e.key === "Escape") { e.preventDefault(); e.currentTarget.value = name; e.currentTarget.blur(); }
                if (e.key === "Enter") e.currentTarget.blur();
              }} />
            <em className={s.subtitle} data-highlight={page.highlighted}>{subtitle}</em>
            <p className={s.copy}>{text}</p>
            <div className={s.notes}>{notes}<span>01</span></div>
            {page.signature && <svg viewBox="0 0 700 430" className={s.signed} aria-label={t("Signature")} role="img">
              <path d={page.signature} stroke="#143879" strokeWidth="10" strokeLinecap="round" strokeLinejoin="round" fill="none" />
            </svg>}
            <div className={s.layer} data-draw={drawing}>
              <Ink label={drawHint} value={page.lines} onStroke={line => commit({ lines: page.lines + line })} />
            </div>
          </div>
        </div>
        <div className={s.status}>
          <span><FileText />Amalfi.pdf</span>
          <span>{t("Page")} 1 / 1</span>
          <button disabled={!ready} aria-label={expanded ? t("Close") : demo} onClick={expanded ? () => dialog.current?.close() : onExpand}>
            {expanded ? <X /> : <Maximize2 />}
          </button>
        </div>
      </div>
      <p className={s.caption} aria-live="polite"><MousePointer2 />{drawing ? drawHint : hint}</p>
      <dialog ref={pad} aria-label={signHint} className={s.pad} onClose={event => { event.stopPropagation(); setSignature(""); }}>
        <div><strong>{signHint}</strong><button aria-label={t("Close")} onClick={() => pad.current?.close()}><X /></button></div>
        <Ink label={signHint} value={signature} onStroke={line => setSignature(prev => prev + line)} />
        <div><button onClick={() => setSignature("")}>{t("Clear")}</button>
          <button className={s.primary} disabled={!signature} onClick={() => {
            commit({ signature }); pad.current?.close();
          }}>{t("Add Signature")}</button></div>
      </dialog>
    </div>
  );

  return expanded ? (
    <dialog ref={dialog} className={s.expanded} aria-label={demo} onClose={() => { setEditing(false); onClose(); }}>
      <button className={s.exit} aria-label={t("Close")} onClick={() => dialog.current?.close()}><X /></button>
      {view}
    </dialog>
  ) : view;
}
