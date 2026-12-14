import { expect } from "@playwright/test";
import { test, captureUsage } from "./usage-capture";
import { getLocalizedPath, supportedLocales } from "../../src/lib/localePaths";
import { homeContent } from "../../src/components/landing/homeContent";
import { translators } from "../../src/lib/translations";
import { createDigitalPdf } from "./fixtures";

test("the practice page fits every language and needs no PDF engine, upload or download", async ({ page }) => {
  const requests: string[] = [];
  page.on("request", r => {
    if (/\/(examples|tool-assets)\/|pdf\.worker|\.wasm/.test(r.url())) requests.push(r.url());
  });
  const usage = await captureUsage(page);
  await page.setViewportSize({ width: 320, height: 740 });
  for (const locale of supportedLocales) {
    await page.goto(getLocalizedPath(locale));
    const { demo, faq } = homeContent[locale];
    const t = translators[locale];
    await expect(page.locator("html")).toHaveAttribute("lang", locale);
    await expect(page.locator("h1")).toHaveCount(1);
    await expect(page.locator("#faq summary").first()).toHaveText(faq[0]);
    const preview = page.locator("[data-practice]");
    await expect(preview.getByRole("button", { name: t("Download") })).toHaveCount(0);
    await expect(preview.locator("a[download]")).toHaveCount(0);
    await expect(preview.getByText(demo[2], { exact: true })).toBeVisible();
    await expect(page.getByRole("button", { name: t("Choose PDF"), exact: true })).toBeEnabled();
    await page.evaluate(() => document.fonts.ready);
    expect(await page.evaluate(() => document.documentElement.scrollWidth), locale).toBe(320);
    await page.locator('button[aria-haspopup="dialog"]').click();
    const modal = page.getByRole("dialog", { name: demo[0] });
    await expect(modal).toBeVisible();
    await modal.getByRole("button", { name: demo[6] }).click();
    const input = modal.getByRole("textbox");
    await expect(input).toBeFocused();
    await input.fill("Napoli");
    await input.press("Enter");
    await expect(modal.getByText("Napoli", { exact: true })).toBeVisible();
    const mark = modal.getByRole("button", { name: t("Highlight"), exact: true });
    await mark.click();
    await expect(mark).toHaveAttribute("aria-pressed", "false");
    await modal.getByRole("button", { name: t("Undo") }).click();
    await expect(mark).toHaveAttribute("aria-pressed", "true");
    await modal.getByRole("button", { name: t("Close") }).first().click();
    await expect(modal).toHaveCount(0);
    await expect(preview.getByText("Napoli", { exact: true })).toBeVisible();
    expect((await usage()).join("")).not.toMatch(/Napoli|upload_started/);
  }
  expect(requests).toEqual([]);
});

test("drawing and signing stay inside the example", async ({ page }) => {
  await page.goto("/nl");
  const demo = page.locator("[data-practice]");
  await page.locator('button[aria-haspopup="dialog"]').click();
  for (const name of ["Tekenen", "Ondertekenen"]) {
    await demo.getByRole("button", { name, exact: true }).click();
    const pad = name === "Tekenen" ? demo.locator("svg[role=img]").first() : page.getByRole("dialog", { name: "Teken een voorbeeldhandtekening" }).getByRole("img");
    await pad.scrollIntoViewIfNeeded();
    const box = (await pad.boundingBox())!;
    await page.mouse.move(box.x + 20, box.y + 20);
    await page.mouse.down();
    await page.mouse.move(box.x + 90, box.y + 75, { steps: 4 });
    await page.mouse.up();
    if (name === "Ondertekenen") await page.getByRole("button", { name: "Handtekening toevoegen" }).click();
    await expect(demo.getByRole("button", { name: "Ongedaan maken" })).toBeEnabled();
    await expect(demo.locator("svg[role=img] path[d^=M]")).toHaveCount(name === "Tekenen" ? 1 : 2);
  }
  await expect(page.getByRole("dialog", { name: "Probeer demo" })).toBeVisible();
  await expect(page).toHaveURL(/\/nl$/);
});

test("a homepage file picked before hydration reaches the localized editor exactly once", async ({ page }) => {
  const usage = await captureUsage(page);
  let release!: () => void;
  const gate = new Promise<void>(resolve => { release = resolve; });
  await page.route("**/_next/static/**/*.js*", async route => {
    await gate;
    await route.continue().catch(() => {});
  });
  try {
    await page.goto("/nl", { waitUntil: "commit" });
    await page.locator("main input[type=file]").setInputFiles({
      name: "early.pdf", mimeType: "application/pdf", buffer: await createDigitalPdf(),
    });
  } finally { release(); }
  await expect(page).toHaveURL(/\/nl\/editor$/, { timeout: 20000 });
  await expect(page.getByText(/Pagina 1 van 1/)).toBeVisible();
  expect((await usage()).filter(body => JSON.parse(body).name === "upload_success")).toHaveLength(1);
});
