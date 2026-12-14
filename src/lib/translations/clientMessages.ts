import type { SupportedLocale } from "../localePaths";
import { informationPages } from "../informationContent";
import { additionalToolContent } from "../additionalPdfTools";
import { toolEducation } from "../toolEducation";
import { dictionaries } from ".";

// These paragraphs are already rendered by server components. Avoid serializing
// them (and their English source strings) again in every locale's client payload.
const serverCopy = new Set([
  ...Object.values(informationPages).flatMap(page => [
    page.intro,
    ...page.sections.flatMap(section => section.slice(1)),
  ]),
  ...additionalToolContent.flatMap(tool => [tool.intro, tool.example, tool.limit, tool.action]),
  ...Object.values(toolEducation).flatMap(tool => [tool.useCase, tool.question, tool.answer]),
]);

export function clientMessages(locale: Exclude<SupportedLocale, "en">) {
  return Object.fromEntries(
    Object.entries(dictionaries[locale]).filter(([key]) => !serverCopy.has(key)),
  );
}

// The shared layout renders consent and the home page. Load the complete
// editor/tool dictionary only in the two child routes that actually use it.
const homeKeys = [
  "Analytics preference", "Privacy details", "Decline", "Allow analytics",
  "We use optional Google Analytics to understand which pages help users. PDF files and document contents are never sent to analytics.",
  "Please choose a valid PDF file.", "Could not prepare this PDF.", "Choose PDF", "Opening PDF…",
  "Drop your PDF here", "Text", "Highlight", "Sign", "Draw", "Undo", "Redo", "Signature",
  "Page", "Close", "Clear", "Add Signature",
];

export function homeMessages(locale: Exclude<SupportedLocale, "en">) {
  return Object.fromEntries(homeKeys.map(key => [key, dictionaries[locale][key]]));
}
