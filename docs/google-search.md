# Google Search and tool quality

This is the working guide for changes to MyFreePDFEditor. Start at [AGENTS.md](../AGENTS.md) for the setup. Open [the research review](seo-agent-research.md) for sources and decisions. The site has both English routes and language-prefixed routes. The two versions must lead to the same working operation in the selected language.

## Choose a change from evidence

1. Check the exact release currently serving the URL. Compare two equal, completed Search Console windows with the same search type and filters. Use property totals without dimensions for overall clicks and impressions. Inspect page, page/query, device and country separately. Date boundaries in this report follow Pacific time.
2. Use the submitted sitemap and the [URL Inspection API](https://developers.google.com/webmaster-tools/v1/urlInspection.index/inspect) for coverage. Record the inspection date, status, last crawl, fetch status, selected canonical and declared canonical privately. The API describes Google's stored view. The [sitemap API](https://developers.google.com/webmaster-tools/v1/sitemaps) has a deprecated indexed count. Never use it to calculate coverage. Respect [quotas](https://developers.google.com/webmaster-tools/limits).
3. Reproduce the task with a built-in example. Read the downloaded PDF, TXT, DOCX or ZIP. Look for an ambiguity, a missing feature or a concrete failure. Write the expected result before changing copy. Confirm the same behavior on a phone.
4. Keep one durable URL per genuinely different outcome. Prefer fixing an existing tool over adding a near-duplicate landing page. Use native phrasing in the visible introduction and useful labels in the interface. Check the title, H1, first paragraph and sample as a set.

| Evidence | First check | Useful follow-up |
| --- | --- | --- |
| Unknown URL | Exact protocol, host, language case and path, sitemap download, rendered anchors from indexed pages | Inspect again after a later sitemap download and crawl |
| Discovered without a crawl | Server responses, redirects, internal paths, incidental query URLs and site health | Track first successful crawl separately from first impression |
| Crawled without indexing or different canonical | Compare actual content, task outcome, locale, response and canonical chain | Consolidate only equivalent pages, preserve distinct tasks |
| Indexed without impressions | Compare phrasing with real usage and visible utility | Watch page/query impressions after a new crawl |
| Many impressions far from the top | Check intent, competing formats and usefulness before changing a title | Compare position and impressions at a similar query mix |
| Visible in similar positions but few clicks | Read the result and the first screen together | Compare clicks and CTR with the position, device and country mix held in view |
| Clicks without a completed file | Reproduce the exact upload and download on the affected device | Check document sessions separately from practice sessions in `src/lib/usage/outcomes.ts` |

Search Console can omit individual queries. Row sums from a dimensioned view can differ from property totals. Repeated impressions from a few queries are weak evidence. Separate brand searches, rank changes, new URLs and traffic shifts when reporting. Keep raw exports, account IDs, internal usage counts and query lists out of the public tree.

## Route each job to the right output

| Visitor’s goal | Primary path | Critical distinction to preserve |
| --- | --- | --- |
| Change an existing line | `/edit-pdf-text` | Visual replacement can leave original content accessible |
| Add a label or enter a real form value | `/add-text-to-pdf`, `/fill-pdf` | A visual overlay does not set an AcroForm field |
| Deliver a copy with fixed answers | `/flatten-pdf-form` | Keep an editable original. Check the resulting field count |
| Share selected pages together | `/extract-pdf-pages` | Selection order is the output order, one PDF |
| Produce separate documents | `/split-pdf` | Several outputs arrive in a ZIP. One range can produce one PDF |
| Combine selected parts of different files | `/merge-pdf` | Selections belong to files, including after reordering |
| Rearrange an existing PDF | `/reorder-pdf-pages` | Printed page labels can differ from thumbnail positions |
| Copy selectable text and recover missing scans | `/pdf-to-text` | Optional OCR reads only pages without selectable text. Review selected pages and save the corrected text as TXT or DOCX |
| Read an entire scan, including a page with a digital header | `/scanned-pdf-to-text` | Full-page recognition produces text. Compare names and numbers with the scan before exporting TXT or DOCX |
| Keep images and make pages searchable | `/ocr-pdf` | A searchable text layer can contain recognition errors |
| Convert to or from Word | `/pdf-to-word`, `/word-to-pdf` | Editable text and page images have different tradeoffs. Word input requires DOCX |
| Reduce file size | `/compress-pdf` | A requested size may be unachievable. Check both file size and features retained |
| Check blank backs | `/remove-blank-pdf-pages` | Suggest blanks and review faint marks. Manual page removal stays separate |
| Normalize paper | `/resize-pdf-pages` | Paper size and byte size serve different goals |
| Trim white margins | `/crop-pdf` | Choose a shared frame or automatic bounds for each page. Hidden data can still be recovered |
| Print a shipping label | `/crop-shipping-label` | Check the frame and physical roll dimensions before printing |
| Check revised wording | `/compare-pdf` | Highlights lines with changed selectable text. Export as HTML or TXT |
| Move notes to Markdown | `/pdf-to-markdown` | Choose local OCR for scans. Review tables, headings and reading order before copying or saving notes |
| Remove sensitive content | `/redact-pdf` | Check the actual masked output. Cropping or drawing is insufficient |

## Follow the files

- **Publication.** `src/lib/localePaths.ts` contains client-safe paths and supported editions. `src/lib/routeRegistry.ts` controls indexing. Use `src/lib/i18n.ts` for absolute URLs and language alternatives. English has no path prefix. Preserve the case of `pt-BR` and the existing www host. Do not send visitors to another language automatically.
- **Home and directory.** `src/components/landing/LandingPage.tsx` contains frequent tasks. `DocumentExamples.tsx` illustrates five tasks with regional scenarios. `TaskGuide.tsx` shows the remaining links directly and keeps optional tips in native disclosures. The union must cover the active catalog with ordinary anchors. `src/components/tools/AllToolsContent.tsx` and `ToolDirectory.tsx` provide the complete directory. Check `src/lib/directoryTerms.ts` for natural search phrases.
- **Tool copy.** Follow `src/lib/pdfTools.ts`, `additionalPdfTools.ts`, `localizedTools.ts` and `toolSearchCopy.ts`. Check the final output of `localizeTool` because overrides can replace a translated field. The five document workflows use `src/lib/documents/catalog.ts`, `copy.ts` and `labels.ts`. Extended advice lives in `toolGuides.ts`. Keep comparisons near the decision in `src/components/tools/`. Add examples only for actions a visitor can reproduce.
- **Structured data.** `src/lib/pageMetadata.ts`, `src/components/brand/StructuredData.tsx` and `src/app/(tools)/toolRoute.tsx` use the same localized input. Preserve the self-canonical URL, language, real price, visible FAQ answers and correct breadcrumb order. Never invent reviews or treat a schema type as proof of a rich result.
- **Languages.** Check actual headings, paragraphs, notices, input labels, error states, the download and language switching. Long-form translations belong in `src/lib/translations/`. Verify `clientMessages.ts` if an interactive control uses new vocabulary. All five information pages have localized copy and links in every published language. Check local policy and contact text as well as the processing and storage guides. Pricing and editor routes stay out of the sitemap.
- **Crawler files.** Use `src/app/robots.ts`, `src/app/sitemap.xml/route.ts` and `src/app/sitemaps/pages.xml/route.ts`. Record only verified significant changes by path, language and actual publication day in `src/lib/contentChanges.ts`. The root sitemap is a complete URL set. Keep the previously submitted pages.xml address identical through the shared static generator in `src/lib/publicSitemap.ts`. Leave unverified dates absent. Keep examples fetchable with an HTTP noindex header. Check `src/lib/toolReference.ts` for optional text references.
- **Performance.** Confirm the initial HTML contains the task, directions, contextual anchors, example action and file input in the main content. Leave room for stable controls before hydration. Load OCR and examples on demand. Check delayed script behavior and keyboard input. Look at real field data separately from a lab trace.

## Check a production build

Build with the [repository commands](../AGENTS.md#verify-the-change). In one terminal run the production server.

```sh
npm run start -- --hostname 127.0.0.1 --port 3000
```

In another terminal, run the independent crawl against that server. Canonicals and alternate URLs still use the real production origin.

```sh
python3 scripts/verify-public-seo.py --origin http://127.0.0.1:3000 --output /tmp/pdf-local-search.json
```

The Python check compares physical tool routes with the XML and rendered HTML. Look for missing or duplicate URLs, date errors, mismatched alternates, wrong canonicals, unlinked tools, navigation to unpublished pages, missing inputs, missing examples, structured data mismatches, invalid pages returning 200 and duplicate metadata within a language. Read the errors in the output file even when the summary is short.

For a focused production check, run the following command after building. The full suite remains the release check.

```sh
PLAYWRIGHT_PRODUCTION=1 npx playwright test --project=chromium --retries=0 tests/e2e/seo.spec.ts tests/e2e/new-locales.spec.ts tests/e2e/discovery.spec.ts tests/e2e/first-render.spec.ts tests/e2e/practice-files.spec.ts
```

## Publish and verify

- Before merging, check the exact PR head, changed files, CI and preview deployment. Separate unrelated upstream changes. Publish only within the requested release scope.
- For an authorized release, match the production commit and tree to the reviewed change. Check the production deployment status. Run `python3 scripts/verify-public-seo.py --output /tmp/pdf-live-search.json` against the public domain. Compare the public and local reports. Try an example from [the workflow table](pdf-workflows-and-discovery.md), read the exported file, then check a narrow screen and another language.
- If the live site regresses, record the affected routes, console messages without user content and deployed SHA. Restore the last working release within the granted scope or revert the isolated change through the normal PR flow. Avoid rewriting shared history.
- Record a release annotation privately. At the next review, compare last crawl dates with deployment. Use the same previously published URLs for coverage comparisons and report new URLs separately. Compare the first complete 7 and 28 days after recrawl with comparable earlier windows. A live deployment alone cannot demonstrate a change in Google visibility.
