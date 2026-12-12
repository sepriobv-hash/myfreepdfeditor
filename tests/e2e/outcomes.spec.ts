import { expect, test } from "@playwright/test";
import { readFile } from "node:fs/promises";
import { PDFDocument } from "pdf-lib";
import { entryOutcomes } from "../../src/lib/usage/outcomes";
import type { UsageEvent, UsageEventName } from "../../src/types/usage";

function event(sessionId: string, name: UsageEventName, path = "/split-pdf", source = "tool"): UsageEvent {
  return { id: crypto.randomUUID(), sessionId, name, path, metadata: { source }, timestamp: new Date().toISOString() };
}

test("first observed landing gets one export per session and separates samples", async ({ page }) => {
  const events = [
    event("1", "landing_view", "/split-pdf?x=1"),
    event("1", "landing_view", "/edit-pdf"),
    event("1", "upload_started"), event("1", "upload_success"),
    event("1", "export_failed", "/editor"), event("1", "export_success", "/editor"), event("1", "export_success", "/editor"),
    event("2", "landing_view"), event("2", "upload_started", "/split-pdf", "sample"), event("2", "export_success"),
    event("3", "landing_view"), event("3", "upload_failed"),
    event("4", "export_success"), event("4", "landing_view", "/fr"),
    event("unknown", "landing_view"), event("", "landing_view"),
    event("5", "landing_view", "/nl"), event("5", "upload_started", "/nl", "sample"),
  ];
  const rows = entryOutcomes(events.reverse());
  expect(rows).toEqual([
    { path: "/split-pdf", sessions: 2, samples: 1, opened: 1, failed: 2, exported: 1 },
    { path: "/fr", sessions: 1, samples: 0, opened: 0, failed: 0, exported: 0 },
    { path: "/nl", sessions: 0, samples: 1, opened: 0, failed: 0, exported: 0 },
  ]);
  await page.route("**/api/admin/usage", route => route.fulfill({ json: {
    totalEvents: events.length, uniqueSessions: 5, countsByEvent: {}, storage: "memory",
    entryOutcomes: rows, recentEvents: [], lastEventAt: null,
  } }));
  await page.goto("/admin");
  const field = page.locator("input[type=password]");
  await field.fill("test");
  await field.press("Enter");
  const table = page.getByRole("region", { name: "Sessions by first page" });
  await expect(table.getByRole("row", { name: /split-pdf/ })).toContainText("50%");
  await expect(table.getByRole("row", { name: /\/nl/ })).toContainText("—");
});

test("blocked web storage cannot prevent a local export", async ({ page }) => {
  const errors: string[] = [];
  page.on("pageerror", error => errors.push(error.message));
  await page.addInitScript(() => {
    for (const key of ["sessionStorage", "localStorage"]) {
      Object.defineProperty(window, key, {
        get() { throw new DOMException("Storage blocked", "SecurityError"); },
      });
    }
  });
  await page.goto("/extract-pdf-pages");
  await page.getByRole("button", { name: "Try a sample PDF" }).click();
  await page.getByRole("button", { name: "Create file", exact: true }).click();
  const download = page.waitForEvent("download");
  await page.getByRole("button", { name: "Download file" }).click();
  const data = await readFile((await (await download).path())!);
  expect((await PDFDocument.load(data)).getPageCount()).toBe(5);
  expect(errors).toEqual([]);
});
