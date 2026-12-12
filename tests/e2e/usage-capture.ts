import type { Page } from "@playwright/test";

// Browser network inspectors can omit the body of sendBeacon(Blob). Read the
// exact Blob as well as dispatching it to the real, local usage endpoint.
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
