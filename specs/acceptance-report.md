# V1 acceptance report

**First published on GitHub Pages · 31 December 2026**

**BankAssist AI update · 1 January 2027**

The BankAssist AI card now offers separate links to the [case study](https://miaohua9.github.io/BankAssist-AI/) and the [source code](https://github.com/Miaohua9/BankAssist-AI-Assistant). The measurements below cover the updated build. The public release history records the original deployment.

All ten local checks passed on the same build. The [live portfolio](https://miaohua9.github.io/ai-portfolio/miaohua-zhang/) serves the reviewed files. The [owner and release decisions](#owner-and-release-decisions) distinguish publication from the remaining review tasks.

[Acceptance criteria](acceptance-criteria.md) · [Requirements traceability matrix](traceability-matrix.md) · [Screenshots and measurements](../docs/evidence/validation-summary.md) · [Recorded results](../docs/evidence/results.json)

## Candidate and reproduction

The production build contains **28 files** totalling **7,867,585 bytes**. The [verification script](../scripts/verify.mjs#L88-L103) computes SHA-256 over the sorted file paths, including the `dist/` prefix. For each path it reads the path, a zero byte, the file contents and a second zero byte. A second build reproduced this digest.

```text
0a18f0c46107ba3c396c40cbf640b505a76d68129b1f1cdcac794fc9d9f4bb8c
```

The recorded run used macOS, Node.js 26.13.1, npm 11.20.0, TypeScript 5.9.3, Vite 8.4.2, React 19.3.1, Tailwind CSS 4.3.5, Playwright Core 1.66.0, Chrome 159.0.8154.113 and axe-core 4.14.1.

| Command in the project root | Recorded outcome |
| --- | --- |
| `npm ci --offline --no-audit --no-fund` | Exit 0 on 1 January in a clean copy with a populated cache. The lockfile stayed unchanged. Omit `--offline` for a fresh installation. |
| `npm run verify` | Exit 0 on 1 January. The command type-checked and built the site, verified both static entry points and ran the full browser checks under `/ai-portfolio/miaohua-zhang/`. |
| `npm run build` | Exit 0. The repeat build matched the digest above. |
| `npm run preview` | Served the built site at `http://127.0.0.1:4173/ai-portfolio/`. Stop with Ctrl+C and run the same command to restart. |

The [local workflow](tech-stack.md#local-workflow) keeps full browser records and screenshots in `review/candidate/`. The repository includes selected evidence under `docs/evidence/`. Both directories stay outside the site build.

## Repository review

The documentation check covers tracked and untracked files eligible for Git. It excludes the local review archive. The following checks supplement the recorded browser run.

- `npm run check:docs` exited 0. It checked 83 paths and 50 text files, including 18 Markdown files. All 379 relative links resolved. The matrix matched seven requirements and 14 acceptance criteria.
- The text scan found no Chinese characters in filenames, source, comments, documentation or configuration. A separate visual review found English labels and no Chinese text in the 18 raster assets and 15 selected screenshots. The two SVG files were checked as text.
- The 15 evidence images matched the browser captures byte for byte. Running `node scripts/summarise-evidence.mjs` reproduced the JSON from the complete run. The summariser rejects failed runs.
- `npm run build` exited 0 and reproduced all 28 site files byte for byte.

## Local decision

The results below combine browser measurements, visual inspection and dated source review. Automated checks cover the portfolio's presentation and interactions. The linked studies and applications have their own evaluations.

### L01

**Pass · Scope and sources.** The [13 December audit](2026-12-13-content-audit.md#validation) records the academic site baseline, project selection and reference review. The [prototype review](design-guidelines.md#prototype-review-13-december-2026) covered desktop and phone navigation, the opening screen and a project before the full build. The owner then removed the portrait.

### L02

**Pass · Introduction.** The four main viewports showed Dr Miaohua Zhang, the AI PhD, four professional roles and a working View projects link. The [About Me summary](../docs/evidence/validation-summary.md#about-me) followed immediately. The first line remained visible on the four main screens and four shorter screens. Read full bio revealed the four original paragraphs in order. The navigation had six destinations and no CV control. Compare the [desktop](../docs/evidence/screenshots/hero-1440.png) and [phone](../docs/evidence/screenshots/hero-390.png) views.

### L03

**Pass · Expertise.** With scripts off, the page contained two introductions, nine topic headings and 59 points. The five [skill links](expertise-layout.md#plan) opened the intended projects. Keyboard focus reached the first project control at all four sizes. See the [navigation measurements](../docs/evidence/validation-summary.md#project-navigation).

### L04

**Pass · Project evidence.** Four AI applications, five ML projects and the independent portfolio appeared in their assigned groups. Six had detail links. BankAssist AI also had a separate View source code link. Smart Travel, Digital Health and Efficient Model for Navigation retained figure controls without placeholder actions. The viewer opened eight individual figures, four [portfolio views](../docs/evidence/validation-summary.md#ai-assisted-development) and six [BankAssist AI screenshots](../docs/evidence/validation-summary.md#bankassist-ai). The [content audit](2026-12-13-content-audit.md) records contributions, project status and figure sources.

### L05

**Pass · Order, destinations and attribution.** All three groups led from expertise to projects, research and contact. The [destination check](../scripts/verify.mjs#L269-L285) counted six project URLs, one additional source repository and three profiles. The [13 December review](2026-12-13-content-audit.md#identity-and-dates) covered the original links and profiles. Later reviews covered [Reef Intelligence](2026-12-13-content-audit.md#reef-intelligence-19-december-2026) and [BankAssist AI](2026-12-13-content-audit.md#bankassist-ai-31-december-2026). Signed-out visitors may encounter LinkedIn sign-in or Scholar verification prompts. Dr Zhang supplied the [501 citations](2026-12-13-content-audit.md#portfolio-and-citation-update-31-december-2026) displayed on 31 December. The h-index remains 12 from the 17 December profile reading. The biography supplies the peer-reviewed count.

### L06

**Pass · Responsive layout.** All 12 keyboard destinations cleared the header at the four main sizes. Layout checks covered 31 widths and four additional short viewports. Figures retained their proportions. The [tablet view](../docs/evidence/screenshots/projects-768.png) places the figure beside the text. The [phone view](../docs/evidence/screenshots/skill-marine-390.png) puts it first.

### L07

**Pass · Accessibility.** Keyboard checks covered visible focus, menu dismissal, tab order, figure zoom, focus return, the topic browser and reduced motion. The 63 portfolio axe scans reported zero violations. A separate BankAssist AI check found no serious or critical issues. The lowest measured text contrast was 5.43 to 1. The [accessibility notes](../docs/evidence/validation-summary.md#accessibility) explain the limits of these measurements.

### L08

**Pass · Build and routing.** All 28 served files matched their local bytes. The original and named addresses served identical HTML on direct loads and reloads with JavaScript disabled. Three missing paths returned HTTP 404. The suite recorded zero browser or request errors. Each of the 20 destinations opened and reloaded at four sizes. See the [file checks](../scripts/verify.mjs#L88-L112) and [recorded measurements](../docs/evidence/results.json).

### L09

**Pass · Static output.** In [Chrome with scripting disabled](../scripts/verify.mjs#L114-L137), the identity, biography, expertise, all ten projects, 19 topic definitions, dated figures and contact details remained readable. The title, description, canonical URL, social metadata, robots directive and sitemap agreed with the [configured site URL](../site.mjs). This checks the intended path locally.

### L10

**Pass · Local content review.** The review covered the source tree, notices, image alternatives, metadata, available history and build. The initial review preceded the first commit. The output excluded private review material, personal photographs, CV files, credentials and patient records. BankAssist AI uses [synthetic examples](2026-12-13-content-audit.md#bankassist-ai-31-december-2026). The [README](../README.md#license) limits the MIT License to original code. The build included a byte-for-byte copy of the [licence](../LICENSE). The README and footer credited Miaohua Zhang for 2026. All four viewport checks confirmed the footer text. The [asset notices](../public/credits.txt) retain the original licence text. H02 includes confirmation of redistribution rights for the [Digital Health figure](2026-12-13-content-audit.md#digital-health-19-december-2026).

## Corrections and retests

| Earlier observation | Change and observed retest |
| --- | --- |
| Refreshing the desktop and mobile gallery images changed the build without updating the public evidence. | The new verification step rejected the previous digest. The report, results and selected screenshots now refer to the same browser run. |
| Updating the citation date split the source line at 320 px. | The [narrow layout](../docs/evidence/screenshots/research-320.png) now uses tighter spacing around the separator. The unchanged centring check passed. |
| One figure URL lost the project prefix. | Image paths now use the configured base. The inventory and no-script image checks passed. |
| A font load hid the Research heading on a 360 px phone. | Preloading the local font restored the heading in [24 focused trials](../docs/evidence/validation-summary.md#mobile-regression). The full suite still checks header clearance. |
| A tall tablet showed Get in touch as active after a reader chose Research. | [Section tracking](../src/client.ts#L115-L130) respects the selected link when both sections fit. The retest selected Research, Get in touch and Research at the same scroll offset. |
| The first BankAssist AI phone image had zero size with scripting off. | The phone now takes its size from the grid area. The static image and all six [gallery views](../scripts/verify-bankassist.mjs#L77-L105) passed. |

## Deployment preparation

The [Pages workflow](../.github/workflows/pages.yml) separates the build from deployment. The [evidence check](../scripts/check-evidence.mjs) verifies the destination, file count, byte count and build digest before upload. Only `dist/` is included. The build job has read access and the deployment job uses the `github-pages` environment.

On 31 December 2026, actionlint 1.7.12 passed. A clean local build reproduced all 28 files, including both HTML entry points. The release check accepted the configured project URL and rejected both the academic root URL and the stale digest in separate tests. The build contained no linked or special files.

## Public release

The first deployment used the [project root](https://miaohua9.github.io/ai-portfolio/). The [named address](https://miaohua9.github.io/ai-portfolio/miaohua-zhang/) adds one HTML entry point and uses the same assets. The local results above cover the named build. The initial release evidence below is tied to the first revision. [Pages workflow history](https://github.com/Miaohua9/ai-portfolio/actions/workflows/pages.yml) records subsequent deployments.

### P01

**Pass · Deployment and artifact review.** On 31 December 2026, the owner authorised publication to [Miaohua9/ai-portfolio](https://github.com/Miaohua9/ai-portfolio). The initial [revision 14cdb33](https://github.com/Miaohua9/ai-portfolio/commit/14cdb337a4104eae9acebbc6e10003f0f700640e) matched the 83 reviewed repository files. [GitHub Actions run 52916442854](https://github.com/Miaohua9/ai-portfolio/actions/runs/52916442854) built and deployed the site over HTTPS. The downloaded Pages artifact contained exactly 27 regular files. Both the artifact and the files served at the public URL matched the local build byte for byte.

### P02

**Pass · Live site.** On 31 December 2026, fresh signed-out Chrome sessions at 1440 × 900 and 390 × 844 opened and reloaded the homepage and all 20 direct destinations. The [desktop](../docs/evidence/screenshots/hero-1440.png) and [mobile](../docs/evidence/screenshots/hero-390.png) homepage captures matched the live screenshots byte for byte. Navigation, biography expansion, all three project tabs, all four portfolio views, image enlargement and canonical and social URLs passed. The site recorded no browser errors.

At the initial release, all six project links, GitHub and Google Scholar returned HTTP 200. LinkedIn returned HTTP 999 to the automated browser. The profile URL matched the configured destination, but the public profile could not be verified in this session.

The [academic homepage](https://miaohua9.github.io/) and [projects index](https://miaohua9.github.io/projects/) returned HTTP 200 and identical HTML before and after publication. The academic repository stayed at `6c9e03a` with the same successful Pages build, HTTPS settings and publishing source (`master`, root directory).

## Owner and release decisions

| ID | Status | Evidence or remaining review |
| --- | --- | --- |
| H01 | Pending | Observe a reader describing the professional focus after 10–15 seconds and finding relevant work within about a minute. Record the owner's design decision. |
| H02 | Pending | Review identity, roles, claims, contributions, metrics, profile access, permissions for reused figures and the selected evidence. |
| P01 | Pass | [Hosted deployment and artifact comparison](#p01) |
| P02 | Pass | [Live browser checks, external access limits and academic site comparison](#p02) |

The [local goal](../GOAL.md#stopping-conditions) ends at owner review. Changes to external career links require a separate decision.
