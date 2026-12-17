# PDF workflows and discovery

The changes address three different jobs. Split produces separate documents. Extract keeps the selected pages together. Merge can combine selected pages from different documents. The five-page sample makes the differences reproducible without a personal file.

## Review with the built-in examples

| Page | Action | Expected result |
| --- | --- | --- |
| /split-pdf | Try the sample and choose a fixed group size of 2 | A ZIP with three PDFs containing 1–2, 3–4 and 5 |
| /split-pdf | Enter `1-2,3-5` in custom ranges | Two PDFs in a ZIP. Changing to `2-3` produces one PDF directly |
| /extract-pdf-pages | Click thumbnails 5, 1, 2 | One PDF with those pages in that order |
| /merge-pdf | Try both examples. Keep page 1 from the checklist and 2–4 from the numbered file | A four-page PDF. Empty page fields yield seven pages |
| /pt-BR/pdf-to-text | Select the example, type `5,1-2` and turn on original page labels | A TXT file with page labels in the selected order. No OCR model request |
| /pdf-to-text | Try the scanned example without OCR. Set up OCR for missing text, choose the language, then create the file again | First `PDF 104`. The image on page 2 also yields `PDF 205` with OCR on the supplied test file. Recognition quality varies on real scans |
| /pdf-to-text and /scanned-pdf-to-text | Compare a selected page with its source, edit a reference and download TXT and Word | Both exports contain the correction. Word keeps text and line breaks only. Restoring recovers the first result without repeating recognition |
| /reorder-pdf-pages | Open the sample, move page 3 up twice and download | A five-page PDF in order 3, 1, 2, 4, 5 |
| /fill-pdf | Change ID to ABC-725, leave OK checked and create a file | The ID remains editable and OK stays checked |
| /flatten-pdf-form | Flatten the same form sample directly | ABC-104 stays visible on the page, with no interactive fields |
| /word-to-pdf | Create a PDF from the example DOCX | The text ABC-104 remains selectable |
| /jpg-to-pdf and /png-to-pdf | Use the two charts and reverse their order | The decreasing chart precedes the increasing chart in one two-page PDF |
| /remove-blank-pdf-pages | Select detected blanks, examine page 4 and confirm | Page 2 is removed. Pages 1, 3 and the faint oval on page 4 remain |
| /resize-pdf-pages | Choose A4 and 8 mm margins | Three A4 pages in source order. The Letter, A4 and landscape A5 captions remain selectable |
| /crop-shipping-label | Try the sideways sample | The previous page, phone viewer, fold and instructions are outside the crop. All three symbols appear on one upright label |
| /crop-shipping-label | Try the screenshot example and inspect the frame | The left panel with two synthetic barcodes is selected. The dark viewer, perforation and right panel stay outside |
| /crop-shipping-label | Verify both frames and choose a paper size matching the roll | Two raster labels with synthetic Code 128 symbols DEMO-01 and DEMO-02. The red receipt should be absent |
| /crop-pdf | Open the three-page sample, select pages and remove white margins | Each selected page gets an editable frame. Blank and unselected pages keep their size. Cropping changes the visible box only |
| /compare-pdf | Open both practice documents and advance to the second change | Amount 120 becomes 145 and the term changes from 3 to 5 days. Check the highlighted lines and both TXT and printable HTML reports. Layout and images need manual review |
| /pdf-to-markdown | Try the mixed scan with OCR, then use the digital example to inspect table cells, change format and export a note | Verify PDF 104 and PDF 205 on the mixed sample. The ChatGPT / Claude option provides sections for manual copying. Obsidian notes link to source page headings. No AI service receives the file |
| /nl/crop-shipping-label#postnl | Follow a carrier link, return to the workspace and crop an existing label | Six guides share one tool per language. The chosen paper and printer stock must match |
| /pdf-to-markdown | Review both source pages and switch off repeated lines | Two headings, two lists and simple tables in an editable UTF-8 Markdown file |
| /all-tools | Search for `join pdf`, then clear the filter | Merge is discoverable by intent. Clearing restores the full directory |

## Document tools

Use `tests/e2e/document-tools.spec.ts` with a production build and Poppler. Practice PDFs are generated at build time. The text examples follow the selected language. Only use synthetic documents in tests, screenshots and reports.

- A blank suggestion requires a white rendered page without text or annotations. Dust or a faint signature can trigger review. Inspect the enlarged detail and the full page. Only the visitor confirms deletion.
- Resize fits by default. Filling paper can clip the edges. Inspect the preview. Interactive annotations can become image content. Keep the signed original.
- Upload a single PDF or a batch of PNG, JPEG or WebP screenshots for labels. The optional paste button reads images only after activation. Review the proposed panel, adjust it or restore the original suggestion. Detection looks for linear bar patterns and QR finder patterns without decoding the contents. If there is no reliable match, draw a frame manually. Separate panels have independent editable frames. Opt in to export all matches from a sheet (up to 40 output labels total). A low resolution notice shows source pixels per inch at the chosen print size. A suggested 300 dpi margin is optional and cannot restore missing detail or guarantee scanning.
- Screenshot batches for page resizing, blank review, cropping, rotation, redaction and OCR are converted to a PDF in the browser. Label exports use the original image pixels. Compare checks selectable text. For Markdown, enable OCR on missing pages or on the whole PDF (up to 20 pages), then check the recognized text against the source.
- Frame one label per source page. Rotate and skip individually. A bulk frame uses relative coordinates. Check each resulting page. Print at actual size on the corresponding stock and scan a physical proof before a batch.
- The text tools read selectable text in PDF content order. Image-only pages are listed. Compare ignores layout and normalizes whitespace. Check column order, table headers, formulas and inferred headings against the source. Keep a copy of the original file.
- Limits per input are 100 MB and 100 pages, or 40 pages for labels. Text extraction is capped at 500,000 characters per document. Comparison is bounded to 60,000 tokens per document and a limited edit distance and runtime.

## What to check with real documents

- OCR in PDF to Text only processes selected pages that have no extractable text. A footer or invisible text layer can cause a page to be treated as digital. Use Scanned PDF to Text to recognize the full image. The OCR limit applies to the source file, including pages outside the selection.
- OCR accuracy varies with fonts, scan quality and layout. Confirm names and numbers against the source. Hindi loads both English and Hindi models for mixed scripts. Models, workers and practice files are fetched on demand from the same origin.
- Page copying can change document-level features such as forms and bookmarks. Keep the source files and review the result. For filled forms, consider flattening a copy before merging.
- An empty selection means all pages, except in custom-range mode. Reversed, repeated and overlapping page numbers are rejected. The same selection functions drive the preview, examples and PDF generation.

## Verification

Run the existing production test suite with Node 22, Chromium and Poppler installed.

```sh
npm ci
npm audit --audit-level=high
npm run typecheck
npm run lint
npm run build
PLAYWRIGHT_PRODUCTION=1 npx playwright test --project=chromium --retries=0
```

With a local production server running, check every sitemap URL without relying on client rendering. The audit fetches local paths and expects production canonicals.

```sh
python3 scripts/verify-public-seo.py --origin http://127.0.0.1:3000 --output /tmp/pdf-seo-audit.json
```

The [search guide](google-search.md) describes the verification steps for a release. The check covers missing and duplicate URLs, canonical targets, reciprocal language links, duplicate titles or descriptions within a language, share images, directory ordering, structured data and links from other tool pages. The Playwright suite also checks the public text references against the English tool catalog.

## Measuring after release

1. Record the deployment date. Compare the next 28 complete Search Console days with the prior 28 complete days. Keep provisional data separate. Compare each language and page independently, especially Brazilian Portuguese PDF to Text and the English page tools. Check indexing and position alongside impressions and clicks.
2. In the existing admin dashboard, compare first-page sessions, successful exports, errors and sample starts. Every observed tab session gets at most one export credit. The first recorded homepage or tool is credited even when a visitor finishes in another tool. Sessions whose first file is a sample are reported separately.
3. The dashboard reads up to 2,000 recent events within the retention window. Server memory can reset. Missing events, blocked storage and partial sessions affect the rates. They describe file creation, not successful saves or a count of individual people. They do not identify traffic from search.
4. For AI discovery, periodically repeat a fixed set of real tasks such as splitting every two pages and recovering text from a mixed scan. Record the date, interface language, cited URL and whether the answer matches the actual output and limits. Treat AI citations, search clicks and file creation as separate observations.

No new tracking provider, database table, account, sitemap submission or deployment step is required.
