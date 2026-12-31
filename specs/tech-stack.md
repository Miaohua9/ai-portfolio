# Technical plan

## Implementation

The [V1 portfolio](../PROJECT_INTRODUCTION.md) uses React, TypeScript, Vite and Tailwind CSS. The [Vite HTML transform](../vite.config.ts) runs React at build time. The browser receives static markup, local assets and a small script for interaction. Vite's multi-page mode preserves real 404 responses. The shared URL in [site.mjs](../site.mjs) controls the site path and production metadata.

## Content and rendering

Edit the profile, biography, expertise, research figures, projects and measured retrieval results in [content.ts](../src/content.ts). Each project has a stable ID, title, category, summary, contribution, maturity, evidence, an accessible visual and optional verified links. Omit both `link` and `linkLabel` on cards without a project page. Render the detail action only when both are present. The separate figure link always points to the local image. The site has no CV field, experience timeline or publication list. Keep the [sharing card](../public/images/portfolio-card.png) consistent with the display name and headline. Keep personal photos and private verification records outside the public files.

Each [expertise section](expertise-layout.md) has an ID, introduction and ordered topics. The IDs `generative-systems` and `applied-ml` support direct navigation independently of the project tabs. A topic may specify a summary and a phrase in its list that links to project evidence. CSS subgrid aligns six short skills per generative AI topic and the headings and summaries above the longer ML lists. Keep [style.css](../src/style.css) and the [verification checks](../scripts/verify.mjs) in sync with this structure.

The [research overview](research-impact.md) uses a dated snapshot in `researchImpact`. About Me renders `aboutSummary` above a native `details` element. Its `summary` toggles the four original paragraphs in `about` without JavaScript. The short profile uses the same publication count as the research overview. The [sphere](../src/ResearchMap.tsx) renders 19 terms and their definitions as static HTML. The local client enhances this with a canvas, interactive text labels, a topic list and an enlarged view. The [topic data](../src/sphere-topics.ts) supplies the opening orientation and connections. Rendering stops after movement settles. The main site is self-contained and requires no preview server for the sphere, hosted widget or live Scholar request. The header switches to compact navigation at 960 CSS pixels. The research columns stack at 700 CSS pixels.

[MediTalk](meditalk-highlights.md) uses a `subtitle`, a `summary` paragraph and an `implementation` paragraph. The other projects retain text findings. Each [project](project-tabs.md) uses the `technology` field for a labelled stack and four groups of points, with six groups for BankAssist AI. All ten use the same full-width summary, heading icons and static lists. The layout changes from one to two columns above 700 CSS pixels. BankAssist AI uses three columns above 1024 pixels. The other projects use four columns above 1150 pixels. The category stands alone when no status label is present. Smart Menu uses a local [SVG illustration](../public/images/smart-menu-workflow.svg) and the shared figure viewer. At 701–960 px its result and repository link span the two columns. Smart Travel uses the [original PNG architecture diagram](../public/images/smart-travel.png) and the same viewer. Its card has no detail link. The final paragraph spans both columns at 701–960 px. Between 701 and 1100 pixels all five Machine Learning projects place the finding and any project link below the figure and the first two paragraphs, spanning both columns. The introduction, headings and lists are available in the initial HTML.

The [portfolio gallery](ai-assisted-development.md) uses a `views` list with the local source, dimensions, caption and alternative text for each screenshot or diagram. Render the first image as a link and enable view selection with JavaScript. Update the link, image and caption together. Use the shared zoom dialog. At tablet widths the method and result span both columns.

The [BankAssist AI gallery](../src/BankAssist.tsx) renders three pairs of approved lossless WebP screenshots. The [shared project component](../src/Portfolio.tsx) renders the introduction, external project link and all 30 points in the initial HTML. The first phone image, technical points and link work without JavaScript. The [gallery](../src/bankassist-gallery.ts) adds format selection, playback, swipe, keyboard controls and switching within the shared figure viewer. The [banking checks](../scripts/verify-bankassist.mjs) run with the portfolio suite.

[Portfolio.tsx](../src/Portfolio.tsx) renders the main text, figures and metadata in the initial HTML. The single page uses fragment links and sends readers to existing evidence for details. [client.ts](../src/client.ts) adds the mobile menu, section highlighting, [project tabs](project-tabs.md) and figure viewer. Each project's `group` matches an ID in `projectGroups`. Both category and individual project links work under the configured prefix. The static wave is decorative. The typeface, icons and images are served locally. Preload the same DM Sans file referenced by the stylesheet so the page uses the correct text measurements when restoring a section link on phones. See the [asset notices](../public/credits.txt).

## Local workflow

Use Node.js 22.18 or later with native TypeScript stripping, npm and a local installation of Google Chrome on its standard channel. The verified versions and outcomes are in the [acceptance report](acceptance-report.md). Run these commands from the project root.

| Command | Purpose |
| --- | --- |
| `npm ci --no-audit --no-fund` | Install from [package-lock.json](../package-lock.json). Add `--offline` with a populated npm cache. |
| `npm run dev` | Run Vite for local editing. Restart after editing build-time data or components if the preview is stale. |
| `npm run build` | Run TypeScript checks and produce static files under `dist/`. |
| `npm run verify` | Rebuild, serve on a temporary loopback port, run [browser checks](../scripts/verify.mjs) and refresh local screenshots and `review/candidate/checks.json`. A failed required check exits nonzero. |
| `npm run preview` | Serve the last build at `http://127.0.0.1:4173/ai-portfolio/`. Stop the server with Ctrl+C. |
| `npm run check:evidence` | Compare the built files against the public results and report. Add `-- --captures` after local verification to check all selected images and the summary against the same successful run. |
| `npm run check:docs` | Check repository filenames and text for Chinese characters, validate local Markdown links and compare the [traceability matrix](traceability-matrix.md) with the acceptance criteria. Requires Git. Review text in images separately. |

The automated checks use a clean browser context. Review the sources, rendered screenshots and external destinations separately. The [criteria](acceptance-criteria.md) specify which evidence needs human judgement. Recheck the build digest in the report after any change to the published files.

## Build and hosting

- Include the [code licence](../LICENSE) in the static build as `license.txt` alongside the [third-party notices](../public/credits.txt). Check that the copy matches the source and that the footer shows © 2026 Miaohua Zhang at desktop and phone widths.
- The independent [ai-portfolio repository](https://github.com/Miaohua9/ai-portfolio) publishes the [portfolio](https://miaohua9.github.io/ai-portfolio/miaohua-zhang/) through GitHub Actions.
- Keep the Pages base and shared assets under `/ai-portfolio/`. Emit identical static HTML there and under `miaohua-zhang/` so existing links and section fragments still work without redirects. Use the full name in the canonical URL, social URL and sitemap. Verify both addresses with ordinary static file lookup.
- The [Pages workflow](../.github/workflows/pages.yml) runs on pushes to `main` or a manual run on `main`. The build job checks documentation, compiles the site and compares the generated files with the [recorded build](../docs/evidence/results.json). It checks the Pages URL against `site.mjs` before uploading only `dist/`. Only the `deploy` job has write permissions and uses the `github-pages` environment.
- Select GitHub Actions as the Pages source in the independent repository during the authorised release. Verify the deployed revision, workflow outcome, public URL and academic site separately. [GitHub Pages publishing documentation](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site)
