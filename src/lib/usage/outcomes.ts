import type { EntryOutcome, UsageEvent } from "@/types/usage";

type Session = {
  path: string;
  source?: "sample" | "document";
  opened: boolean;
  exported: boolean;
  failed: boolean;
};

/**
 * Both storage backends return newest first. Credit only the first observed
 * landing in a tab. Later tools (including the editor) can finish the job.
 * Never infer a landing from a bare export at the edge of the event window.
 */
export function entryOutcomes(newestFirst: UsageEvent[]): EntryOutcome[] {
  const sessions = new Map<string, Session>();
  for (let i = newestFirst.length - 1; i >= 0; i--) {
    const { sessionId, path, name, metadata } = newestFirst[i];
    if (!sessionId || sessionId === "unknown") continue;
    if (name === "landing_view" && !sessions.has(sessionId)) {
      sessions.set(sessionId, {
        path: path.split(/[?#]/, 1)[0], opened: false, exported: false, failed: false,
      });
    }
    const session = sessions.get(sessionId);
    if (!session) continue;
    if (name === "upload_started" && !session.source) {
      session.source = metadata?.source === "sample" ? "sample" : "document";
    }
    if (name === "upload_success") session.opened = true;
    if (name === "export_success") session.exported = true;
    if (name === "upload_failed" || name === "export_failed") session.failed = true;
  }

  const rows = new Map<string, EntryOutcome>();
  for (const session of sessions.values()) {
    const { path } = session;
    const row = rows.get(path) ?? { path, sessions: 0, samples: 0, opened: 0, exported: 0, failed: 0 };
    if (session.source === "sample") {
      row.samples++;
    } else {
      row.sessions++;
      if (session.opened) row.opened++;
      if (session.exported) row.exported++;
      if (session.failed) row.failed++;
    }
    rows.set(path, row);
  }
  return [...rows.values()].sort((a, b) => b.sessions - a.sessions || b.samples - a.samples || a.path.localeCompare(b.path));
}
