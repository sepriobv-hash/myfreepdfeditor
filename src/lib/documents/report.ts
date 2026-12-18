import type { Labels } from "./labels";
import type { Difference } from "./text";
import type { SupportedLocale } from "../localePaths";

const escape = (text: string) =>
  text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

// A standalone, printable report. No markup supplied by a PDF is executed.
export function changeReport(
  changes: Difference[],
  locale: SupportedLocale,
  l: Labels,
  notes: string[],
) {
  const title = changes.length ? l.changes + " · " + changes.length : l.equal;
  return [
    '<!doctype html><html lang="' + locale + '"><meta charset="utf-8">',
    '<meta name="viewport" content="width=device-width,initial-scale=1">',
    "<meta http-equiv=\"Content-Security-Policy\" content=\"default-src 'none'; style-src 'unsafe-inline'\">",
    "<title>" + escape(title) + "</title>",
    "<style>body{font:16px/1.6 system-ui;color:#292522;max-width:70rem;margin:3vw auto;padding:1rem;overflow-wrap:anywhere}section{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:1.5rem;border-top:1px solid #ccc;padding:1rem 0;break-inside:avoid}h2{font-size:.9rem}del{color:#7d230e;background:#ffe4dd}ins{color:#164831;background:#dbf5e4}ins,del{padding:.1em}small{color:#61564e}@media(max-width:600px){section{grid-template-columns:1fr;gap:0}}</style>",
    "<h1>" + escape(title) + "</h1>",
    ...notes.map((n) => "<p>" + escape(n) + "</p>"),
    ...changes.map(
      (c, i) =>
        "<section>" +
        [c.left, c.right]
          .map((v, j) => {
            const tag = j ? "ins" : "del";
            return (
              "<div><h2>" +
              (i + 1) +
              " · " +
              escape(j ? l.newer : l.older) +
              " (" +
              (j ? c.to : c.from) +
              ")</h2><p>" +
              escape(c.before) +
              " " +
              (v ? "<" + tag + ">" + escape(v) + "</" + tag + ">" : "…") +
              " " +
              escape(c.after) +
              "</p></div>"
            );
          })
          .join("") +
        "</section>",
    ),
    "</html>",
  ].join("\n");
}
