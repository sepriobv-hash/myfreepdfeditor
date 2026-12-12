export const ANALYTICS_CONSENT_KEY = "myfreepdfeditor_analytics_consent";

export type AnalyticsConsent = "granted" | "denied";

export function getAnalyticsConsent(): AnalyticsConsent | null {
  if (typeof window === "undefined") return null;
  try {
    const value = window.localStorage.getItem(ANALYTICS_CONSENT_KEY);
    return value === "granted" || value === "denied" ? value : null;
  } catch {
    return "denied";
  }
}

export function setAnalyticsConsent(value: AnalyticsConsent) {
  try {
    window.localStorage.setItem(ANALYTICS_CONSENT_KEY, value);
  } catch {
    value = "denied";
  }
  window.dispatchEvent(new CustomEvent("analytics-consent-changed", { detail: value }));
}

export function clearAnalyticsConsent() {
  try {
    window.localStorage.removeItem(ANALYTICS_CONSENT_KEY);
  } catch {
    // Continue to revoke consent in the current page.
  }
  window.dispatchEvent(new CustomEvent("analytics-consent-changed", { detail: null }));
}
