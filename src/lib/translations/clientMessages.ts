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
