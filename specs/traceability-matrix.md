# Requirements Traceability Matrix

[Portfolio overview](../README.md) · [V1 requirements](requirements.md#product-requirements) · [Acceptance criteria](acceptance-criteria.md#local-acceptance) · [Evidence and screenshots](../docs/evidence/validation-summary.md)

Each row connects a reader's need to the implementation and the check that could catch a regression. Select a local check ID to see its recorded result. The same check can cover several requirements. The [roadmap](roadmap.md) separates local verification from owner acceptance and publication.

## Implementation and verification

| Requirement and plan | Implementation | How it is checked | Local results |
| --- | --- | --- | --- |
| R1 · [Identity and route to projects](design-guidelines.md#information-hierarchy) | [Hero and About](../src/Portfolio.tsx#L71-L158) render the [profile, original biography and summary](../src/content.ts#L1-L56). | [Static page assertions](../scripts/verify.mjs#L141-L172) check the four roles, section order and exclusions. [Layout checks](../scripts/verify.mjs#L608-L645) measure the opening view. [Disclosure tests](../scripts/verify.mjs#L575-L606) check both labels and the original paragraphs with and without JavaScript. | [L01](acceptance-report.md#l01), [L02](acceptance-report.md#l02), [L10](acceptance-report.md#l10) |
| R2 · [Link five skills to examples](expertise-layout.md#plan) | [Skill links](../src/Portfolio.tsx#L162-L201) use the [topic data](../src/content.ts#L58-L187). | [Expected destinations](../scripts/verify.mjs#L486-L496) and [keyboard navigation](../scripts/verify.mjs#L1276-L1284) check the project and the first focusable control. | [L03](acceptance-report.md#l03) |
| R3 · [Ten projects in three groups](project-tabs.md#plan) | [Project cards](../src/Portfolio.tsx#L314-L373), [tab selection](../src/client.ts#L35-L92), [BankAssist controls](../src/bankassist-gallery.ts#L42-L90) and [portfolio views](../src/client.ts#L138-L156) keep content and interaction separate. | [Tab tests](../scripts/verify.mjs#L1112-L1153) exercise history, focus and group order. [Gallery tests](../scripts/verify-bankassist.mjs#L77-L140) verify the displayed case and its highlights. The [portfolio check](../scripts/verify.mjs#L1076-L1110) compares each [view](ai-assisted-development.md) with its caption and enlarged image. Review figures against the [source audit](2026-12-13-content-audit.md). | [L01](acceptance-report.md#l01), [L04](acceptance-report.md#l04), [L06](acceptance-report.md#l06), [L10](acceptance-report.md#l10) |
| R4 · [Research, attribution and contact](research-impact.md#plan) | [Topic list](../src/ResearchMap.tsx), [rotatable map](../src/sphere.ts#L16) and [contact footer](../src/Portfolio.tsx#L388-L406) | [Metric sources](2026-12-13-content-audit.md#portfolio-and-citation-update-31-december-2026), [static definitions](../scripts/verify.mjs#L173-L216), [map interactions](../scripts/verify-sphere.mjs#L62-L161) and [destination inventory](../scripts/verify.mjs#L269-L283). A reviewer checks profile identities and source dates. | [L05](acceptance-report.md#l05), [L10](acceptance-report.md#l10) |
| R5 · [Responsive and accessible navigation](design-guidelines.md#visual-and-interaction-review) | [Menu and focus](../src/client.ts#L1-L29), [font preload](../index.html#L9) and [responsive styles](../src/style.css) | [Layout checks](../scripts/verify.mjs#L827-L888), [keyboard and axe checks](../scripts/verify.mjs#L533-L573), [fragment reloads](../scripts/verify.mjs#L1295-L1317) and visual review. | [L06](acceptance-report.md#l06), [L07](acceptance-report.md#l07) |
| R6 · [Static HTML and project path](tech-stack.md#build-and-hosting) | [Vite build](../vite.config.ts), [public URLs](../site.mjs), [metadata](../src/Portfolio.tsx#L19-L40) and [Pages workflow](../.github/workflows/pages.yml) | [Entry point checks](../scripts/verify.mjs#L1378-L1400) open and refresh both addresses without JavaScript. [File and metadata checks](../scripts/verify.mjs#L88-L139) compare served bytes and probe missing paths. The [release check](../scripts/check-evidence.mjs) compares both paths and the build digest with the reviewed candidate. | [L08](acceptance-report.md#l08), [L09](acceptance-report.md#l09) |
| R7 · [Provenance and publication rights](2026-12-13-content-audit.md#validation) | [Code licence and scope](../README.md#license), [asset notices](../public/credits.txt), [review exclusions](../.gitignore) and [synthetic example labels](../src/BankAssist.tsx) | [Footer credit](../scripts/verify.mjs#L1269-L1272), [licence copy](../scripts/verify.mjs#L1353), [output inventory](../scripts/verify.mjs#L88-L108) and [synthetic label check](../scripts/verify-bankassist.mjs#L10-L20) support manual review of attribution, files and permissions. | [L01](acceptance-report.md#l01), [L05](acceptance-report.md#l05), [L10](acceptance-report.md#l10) |

## Decisions outside the automated suite

| ID | Requirements | Evidence or remaining review | Status |
| --- | --- | --- | --- |
| H01 | R1, R2, R3, R5 | [Reader observation and design review](acceptance-criteria.md#owner-acceptance) | Pending |
| H02 | R1, R3, R4, R7 | [Owner review of claims and rights](acceptance-criteria.md#owner-acceptance) | Pending |
| P01 | R6, R7 | [Authorised deployment and artifact review](acceptance-report.md#p01) following [local workflow checks](acceptance-report.md#deployment-preparation) | Pass |
| P02 | R1, R3, R4, R5, R6, R7 | [Signed-out checks on the live site and academic site comparison](acceptance-report.md#p02) | Pass |

## Maintaining the matrix

When a requirement changes, update the relevant [feature plan](project-tabs.md#plan) and its validation steps. Keep the failing example, make the change and rerun the affected check. Run `npm run verify` on the complete candidate before refreshing the [report](acceptance-report.md). Update the links here and run `npm run check:docs` to compare the coverage with the acceptance criteria.
