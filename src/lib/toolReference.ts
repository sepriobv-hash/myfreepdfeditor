import { getAbsoluteLocalizedUrl, indexableLocaleOptions } from "./i18n";
import { localizeTool } from "./localizedTools";
import { activePdfTools } from "./pdfTools";
import { siteDescription, siteName, siteUrl } from "./site";
import { getToolGuide } from "./toolGuides";

/** Public discovery files use the same facts, examples and limits as the tool pages. */
export function toolReference(full: boolean) {
  const locales = indexableLocaleOptions.map(({ code, label }) =>
    `- [${label} editor](${getAbsoluteLocalizedUrl(code)}) · [${label} tools](${getAbsoluteLocalizedUrl(code, "/all-tools")})`);
  const pages = activePdfTools.map(original => {
    const tool = localizeTool(original, "en");
    const link = `[${tool.title}](${getAbsoluteLocalizedUrl("en", "/" + tool.slug)})`;
    if (!full) return `- ${link} — ${tool.intro}`;
    const guide = getToolGuide("en", tool.slug);
    const first = tool.faqs[0];
    return [
      `## ${link}`,
      tool.intro,
      tool.steps.map((step, index) => `${index + 1}. ${step}`).join("\n"),
      guide?.example || tool.useCase,
      tool.limitation,
      first && first.answer !== tool.limitation ? `### ${first.question}\n\n${first.answer}` : undefined,
    ].filter(Boolean).join("\n\n");
  });
  const body = [
    `# ${siteName}${full ? " tool reference" : ""}`,
    `> ${siteDescription}`,
    "## Editing a PDF",
    "Choose a PDF on the homepage to open the editor. Select text, add a signature or rearrange pages, then download a copy without an account or watermark. The Amalfi preview is for practice only. Use the sample PDF below the tools to try the full editor and export a file.",
    "## Choosing a tool",
    [
      "- Split makes one file per page or group. Extract puts the selected pages in one PDF. Merge combines documents or parts of documents.",
      "- PDF to Text can recognize pages without a text layer. Use Scanned PDF to Text to read a complete page image or OCR PDF to create a searchable PDF.",
      "- Text overlays, shapes and cropping can leave the original content intact. Use Redact PDF for sensitive information and check the exported copy.",
      "- Files are processed in the browser. Moving a document between tools can use temporary local storage. OCR may download language models from this site.",
    ].join("\n"),
    "## Tools",
    pages.join(full ? "\n\n" : "\n"),
    "## Languages",
    locales.join("\n"),
    "## Site information",
    [
      `- [${siteName}](${siteUrl})`,
      `- [About](${siteUrl}/about)`,
      `- [How it works](${siteUrl}/how-it-works)`,
      `- [Security](${siteUrl}/security)`,
      `- [Privacy](${siteUrl}/privacy)`,
      `- [Terms](${siteUrl}/terms)`,
      `- [Sitemap](${siteUrl}/sitemap.xml)`,
      `- [Page sitemap](${siteUrl}/sitemaps/pages.xml)`,
      `- [Robots policy](${siteUrl}/robots.txt)`,
      full ? `- [Tool index](${siteUrl}/llms.txt)` : `- [Full tool reference](${siteUrl}/llms-full.txt)`,
    ].join("\n"),
  ].join("\n\n");
  return new Response(body + "\n", {
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "public, max-age=3600, s-maxage=86400",
    },
  });
}
