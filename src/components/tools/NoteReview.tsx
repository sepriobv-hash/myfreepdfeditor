"use client";
import { useMemo, useState } from "react";
import { noteTables, noteParts } from "@/lib/documents/notes";
import type { Labels } from "@/lib/documents/labels";
import s from "./documents.module.css";

export function NoteReview({
  l,
  value,
  ai,
  copy,
}: {
  l: Labels;
  value: string;
  ai: boolean;
  copy: (text: string) => Promise<void>;
}) {
  const [expanded, setExpanded] = useState(false);
  const [index, setIndex] = useState(0);
  const tables = useMemo(() => noteTables(value), [value]);
  const parts = useMemo(() => (ai ? noteParts(value) : []), [ai, value]);
  const current = Math.min(index, parts.length - 1);
  return (
    <>
      {tables.length > 0 && (
        <div className={s.tables}>
          <button
            type="button"
            className={s.btn}
            aria-expanded={expanded}
            onClick={() => setExpanded(!expanded)}
          >
            {l.tables} ({tables.length})
          </button>
          {expanded &&
            tables.map(([head, ...rows], i) => (
              <table key={i}>
                <thead>
                  <tr>
                    {head.map((cell, j) => (
                      <th key={j} scope="col">
                        {cell}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {rows.map((row, j) => (
                    <tr key={j}>
                      {row.map((cell, k) => (
                        <td key={k}>{cell}</td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            ))}
        </div>
      )}
      {ai && parts.length > 0 && (
        <div className={s.parts}>
          <strong>{l.chunks}</strong>
          <div className={s.row}>
            <select
              aria-label={l.chunks}
              value={current}
              onChange={(e) => setIndex(Number(e.target.value))}
            >
              {parts.map((_, i) => (
                <option key={i} value={i}>
                  {i + 1} / {parts.length}
                </option>
              ))}
            </select>
            <button
              type="button"
              className={s.btn}
              onClick={() => void copy(parts[current])}
            >
              {l.copyPart} {current + 1}
            </button>
          </div>
          <pre tabIndex={0}>{parts[current]}</pre>
          <small>{l.sharing}</small>
        </div>
      )}
    </>
  );
}
