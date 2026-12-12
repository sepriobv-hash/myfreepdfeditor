import type { SupportedLocale } from "./localePaths";

// Show small text exports exactly. Use decimal units throughout the UI so a
// measured example and the downloaded file are expressed on the same scale.
export function displayFileSize(bytes: number, locale: SupportedLocale) {
  if (bytes < 1_000) return `${bytes.toLocaleString(locale)} B`;
  const [divisor, unit] = bytes >= 1_000_000 ? [1_000_000, "MB"] : [1_000, "KB"];
  return `${(bytes / divisor).toLocaleString(locale, { maximumFractionDigits: 1 })} ${unit}`;
}
