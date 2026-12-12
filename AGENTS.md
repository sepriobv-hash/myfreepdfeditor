# MyFreePDFEditor

A visitor should be able to pick the right task in their language, try it without a private document and export a usable file. The editor and the purpose-built tools process document contents in the browser.

## Find the relevant context

- For search, localization, copy or discovery changes, start with [the search and release guide](docs/google-search.md). It maps intent to routes, files and checks. [Research notes](docs/seo-agent-research.md) explain the tradeoffs and cite external examples.
- For file processing, see [reproducible examples](docs/pdf-workflows-and-discovery.md). Follow the route into `src/components/tools/ToolWorkspace.tsx` and the matching implementation in `src/lib/pdf/toolkit/` or `src/components/editor/`. Check the implementation before changing a product claim.
- `src/lib/routeRegistry.ts` controls publication. Use `src/lib/localePaths.ts` in client components. Importing the complete catalog or translation dictionaries into a client file increases every visitor’s download.

## Protect the workflow

- Keep personal files, extracted text, filenames, form data, full URLs and exact edits out of logs, analytics and reports. Use synthetic fixtures. Keep private performance data and credentials out of this public repository, PRs and screenshots.
- Use `src/lib/editor/uploadHandoff.ts` for one-time, local handoffs. Preserve locale and clear temporary URL parameters. Count a practice session separately from a user document. Never put document bytes in URLs.
- Render useful HTML and a real file input in the initial response. A delayed script must not lose a selection or open the file twice. Load processing engines, fonts for export, examples and OCR models only when needed. Generate examples in `scripts/prepare-example-assets.mjs`.
- Check the downloaded result with an independent reader. Visual text replacement, cropping and drawing over a page leave original content accessible. Only describe verified redaction behavior as removal.

## Verify the change

Use Node 22, npm, Playwright and Poppler (`pdftotext`). The build prepares local assets. Install dependencies with `npm ci` in a fresh checkout. For a release, run the same checks as CI plus lint and the relevant browser projects.

```sh
npm audit --audit-level=high
npm run typecheck
npm run lint
npm run build
npx playwright install chromium
PLAYWRIGHT_PRODUCTION=1 npx playwright test --project=chromium --retries=0
```

Playwright starts the app on port 3100. Stop any previous server there first. For SEO changes run the [full URL audit](docs/google-search.md#check-a-production-build) against that build. For file selection, layout or rendering changes also test Firefox, WebKit and the mobile Safari profile. State what ran, what failed or was skipped, and which commit was verified. Distinguish a passing build, a deployed change, a Google crawl and a measured search result.
