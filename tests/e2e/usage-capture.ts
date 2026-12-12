import { test as base, type Page } from "@playwright/test";

// These UI scenarios generate many short sessions. Observe the actual requests
// without consuming the shared server quota used by the endpoint integration tests.
export const test = base.extend({
  page: async ({ page }, use) => {
    await page.route("**/api/usage", route => route.fulfill({ json: { ok: true } }));
    await use(page);
  },
});

// Browser network inspectors can omit the body of sendBeacon(Blob). Read the
// exact Blob before dispatching it to the intercepted endpoint.
export async function captureUsage(page: Page) {
  await page.addInitScript(() => {
    const original = navigator.sendBeacon.bind(navigator);
    const pending: Promise<string>[] = [];
    Object.assign(window, { usageBodies: pending });
    navigator.sendBeacon = (url, body) => {
      if (String(url) === "/api/usage" && body instanceof Blob) pending.push(body.text());
      return original(url, body);
    };
  });
  return () => page.evaluate(() => Promise.all((window as Window & { usageBodies?: Promise<string>[] }).usageBodies ?? []));
}
