# Portfolio validation evidence

**1 January 2027 · Local Chrome run**

All 10 [local acceptance checks](../../specs/acceptance-report.md#local-decision) passed. The [traceability matrix](../../specs/traceability-matrix.md) links each requirement to its implementation and tests. The [release report](../../specs/acceptance-report.md#public-release) records deployment and signed-out browser checks.

| What was checked | Recorded result |
| --- | --- |
| Navigation | 20 destinations opened and reloaded at each of four viewport sizes with no browser errors. |
| Layout | 31 distinct widths from 320 to 1920 CSS pixels, plus four short viewports. |
| Static content | Ten projects and 19 research topic definitions remained readable with JavaScript disabled. |
| Asset delivery | All 28 files matched the build byte for byte. Three deliberately missing paths returned 404. |
| Public URLs | The [named URL](https://miaohua9.github.io/ai-portfolio/miaohua-zhang/) and the [original URL](https://miaohua9.github.io/ai-portfolio/) serve identical HTML. Both identify the named URL as canonical. |

[Recorded measurements in JSON](results.json) · [Build digest and environment](../../specs/acceptance-report.md#candidate-and-reproduction)

## About Me

**R1 and R5** · The [desktop summary](screenshots/about-1440.png) places the introduction beside three strengths. The [expanded phone view](screenshots/about-open-390.png) shows the original four paragraphs below the summary. The [disclosure test](../../scripts/verify.mjs#L575-L606) opened and closed the biography with the keyboard and pointer, checked the text and verified that keyboard focus stayed on the control. It also passed with scripting disabled.

## Project navigation

**R2, R3 and R5** · A skill link must reveal its project even when another tab is selected. The [test](../../scripts/verify.mjs#L1276-L1284) follows the link, verifies the active group and moves focus into the project. In the phone capture, the outline around the figure shows where the next Tab keystroke landed.

| Default project group on a tablet | Machine Learning after following the skill link on a phone |
| --- | --- |
| [![Featured Projects opens on the Generative AI tab with MediTalk first](screenshots/projects-768.png)](screenshots/projects-768.png) | [![The robotics project is visible with keyboard focus on its figure](screenshots/skill-marine-390.png)](screenshots/skill-marine-390.png) |

The [direct navigation test](../../scripts/verify.mjs#L1295-L1317) also opens `#marine` from a blank page and reloads it. A successful HTTP response alone would miss a heading hidden by the sticky header. The test checks that the entire heading fits below the header and inside the viewport.

| Viewport | Header height | Heading top on open | Heading top on reload |
| --- | ---: | ---: | ---: |
| 360 × 800 | 66 | 220.89 | 220.89 |
| 390 × 844 | 66 | 220.73 | 220.73 |
| 768 × 1024 | 66 | 221.33 | 221.33 |
| 1440 × 900 | 78 | 244.77 | 244.77 |

Distances are in CSS pixels from the top of the viewport, rounded to two decimal places.

## AI-Assisted Development

**R2 and R3** · The [feature spec](../../specs/ai-assisted-development.md) links the existing Spec-Driven Development skill to a new independent project. The [tab checks](../../scripts/verify.mjs#L1112-L1153) visit all three categories, exercise keyboard selection and use browser history to restore the third tab. The [gallery checks](../../scripts/verify.mjs#L1076-L1110) compare the selected image, dimensions, caption and enlarged view, then verify focus returns to the same link.

[![The third tab shows the portfolio, its desktop screenshot and four groups of technical highlights](screenshots/ai-assisted-development-1440.png)](screenshots/ai-assisted-development-1440.png)

[Phone arrival from the skill link](screenshots/skill-personal-portfolio-390.png) · [Workflow diagram in the card](screenshots/portfolio-workflow-1440.png) · [Source of the earlier 24 trials](#mobile-regression)

**R4 and R5** · The [owner's update to 501 citations](../../specs/2026-12-13-content-audit.md#portfolio-and-citation-update-31-december-2026) added a longer date label. At 320 px the source and date wrapped onto separate lines. Reducing the spacing around the divider kept them together in the [narrowest view](screenshots/research-320.png).

## BankAssist AI

**R3** · The project card offers View project and View source code. The second link opens the public BankAssist AI repository in a new tab. A visitor comparing the two interfaces should stay on the same banking example. The [gallery](../../src/bankassist-gallery.ts#L42-L66) keeps the selected example when the device changes. The [browser check](../../scripts/verify-bankassist.mjs#L57-L110) verifies the active image, caption, selected controls, dimensions and focus return.

| Mobile selected | Desktop selected |
| --- | --- |
| [![Mobile view of two synthetic payments flagged for review](screenshots/bankassist-ai-mobile-duplicate-payment-1440.png)](screenshots/bankassist-ai-mobile-duplicate-payment-1440.png) | [![Desktop view of the same synthetic example with the second indicator selected](screenshots/bankassist-ai-desktop-duplicate-payment-1440.png)](screenshots/bankassist-ai-desktop-duplicate-payment-1440.png) |

Both captures show the **Possible duplicate** example at a 1440 px browser width. The banking data is synthetic. These checks assess the portfolio gallery. They make no claim about the accuracy of a banking model.

The [static test](../../scripts/verify-bankassist.mjs#L21-L38) also requires six groups of five visible points, six distinct icons and no disclosure controls. All four main sizes showed 30 points and six matching icons.

## Mobile regression

**R5 and R6** · During development, reloading `#research` on a 360 px phone left the heading behind a 66 px header. The font finished loading after the browser positioned the section. [Preloading the same local font](../../index.html#L9) changed when the browser could measure the text.

| Focused trials | Before preload | After preload |
| --- | ---: | ---: |
| 360 px, heading visible on reload | 0 of 6 | 6 of 6 |
| 360 px, heading top on reload | 1.42 px | 120.42 px |
| Both phone widths, visible on open or reload | 18 of 24 | 24 of 24 |

These are earlier diagnostic trials, with six opens and six reloads at each of 360 and 390 px. The final candidate passed the same clearance check with the heading at 97.19 px on reload at 360 px. The suite checks [font preload](../../scripts/verify.mjs#L121-L125) and [heading visibility](../../scripts/verify.mjs#L1305-L1314) independently.

[Research on a phone](screenshots/research-arrival-360.png) · [Desktop research map](screenshots/research-1440.png)

## Accessibility

**R5** · The [axe-core checks](../../scripts/verify.mjs#L533-L546) reported zero violations across 63 page scans. Of those scans, 39 flagged colour contrast for manual review. The lowest [measured text contrast](../../scripts/verify.mjs#L56-L86) was 5.43 to 1. A [separate card scan](../../scripts/verify-bankassist.mjs#L145-L159) found no serious or critical issues.

Keyboard checks included the menu, all three project groups, enlarged figures and the research map. The run covered selected interface states in Chrome. It does not establish full accessibility conformance or cover every orientation of the map.

[Desktop introduction](screenshots/hero-1440.png) · [Phone introduction](screenshots/hero-390.png) · [Open phone menu with visible focus](screenshots/menu-390.png)

## Reproduce the measurements

Follow the [local setup](../../README.md#run-locally). After `npm run verify` succeeds, run `node scripts/summarise-evidence.mjs` from the repository root. It prints a [selection of measurements](../../scripts/summarise-evidence.mjs) from the run. Compare the build digest, viewport coverage and observed behaviour with [results.json](results.json). Timestamps, browser versions and pixel positions can vary.

Run `npm run check:evidence` on a fresh build to compare the output with the recorded digest and inventory. To refresh the evidence after an accepted change, save the summariser's output as `docs/evidence/results.json` and copy the selected PNG files from the same run into `docs/evidence/screenshots/`. Update the digest and inventory in the [acceptance report](../../specs/acceptance-report.md#candidate-and-reproduction), then run `npm run check:evidence -- --captures` and `npm run check:docs`. The capture check requires the original run, including its timestamp.

The screenshots are unedited captures from the recorded run. The historical regression trials and manual review decisions are separate from the generated JSON. Raw logs, earlier prototypes and private review files stay outside the repository.
