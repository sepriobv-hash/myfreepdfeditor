import type { EntryOutcome } from "@/types/usage";

export function EntryOutcomes({ rows }: { rows: EntryOutcome[] }) {
  const format = new Intl.NumberFormat("en", { style: "percent", maximumFractionDigits: 1 });
  return (
    <section className="mt-8 rounded-lg border border-line bg-white shadow-soft" aria-labelledby="outcome-title">
      <div className="p-5">
        <h2 id="outcome-title" className="text-lg font-semibold">Sessions by first page</h2>
        <p className="mt-1 max-w-4xl text-sm leading-6 text-muted">
          Each tab counts once, under its first recorded homepage or tool visit. Export rate is the share of
          sessions that generated a file in any tool. A retry can count as both an error and a successful export.
          Sessions that started with a sample appear only in the last column.
        </p>
      </div>
      {rows.length ? (
        <div role="group" aria-labelledby="outcome-title" tabIndex={0}
          className="max-h-96 overflow-auto focus-visible:outline focus-visible:outline-2 focus-visible:outline-brand-700">
          <table className="w-full min-w-[790px] text-right text-sm tabular-nums">
            <thead className="sticky top-0 bg-mist text-xs text-muted">
              <tr>
                <th scope="col" className="px-5 py-3 text-left">First page</th>
                {["Sessions", "File opened", "Exported", "Export rate", "Had errors", "Sample starts"].map(label =>
                  <th scope="col" className="px-4 py-3" key={label}>{label}</th>)}
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {rows.map(row => (
                <tr key={row.path}>
                  <th scope="row" className="max-w-72 break-words px-5 py-3 text-left font-medium">{row.path}</th>
                  <td className="px-4 py-3">{row.sessions}</td>
                  <td className="px-4 py-3">{row.opened}</td>
                  <td className="px-4 py-3">{row.exported}</td>
                  <td className="px-4 py-3 font-semibold">{row.sessions ? format.format(row.exported / row.sessions) : "—"}</td>
                  <td className="px-4 py-3">{row.failed}</td>
                  <td className="px-4 py-3">{row.samples}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : <p className="px-5 pb-5 text-sm text-muted">No landing sessions in this window.</p>}
      <p className="border-t border-line px-5 py-3 text-xs leading-5 text-muted">
        Based on the latest 2,000 events available, up to 90 days. Sessions may be incomplete.
        An export confirms file creation. It cannot confirm that a visitor saved the file.
      </p>
    </section>
  );
}
