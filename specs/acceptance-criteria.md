# V1 acceptance criteria

This specification defines the evidence for the [V1 requirements](requirements.md). The [local Goal](../GOAL.md) ends at **Ready for owner review**. The owner evaluates the candidate before a separate public release.

**Owner revision, 31 December 2026.** For L02, L06, L07 and L09, verify the approved two-column About Me summary and the stacked phone layout. Keep the first line visible on the opening screen. Confirm that Read full bio opens all four original paragraphs, that Hide full bio closes them, and that keyboard and pointer input work even without JavaScript.

**Owner revision, 31 December 2026.** For L10, verify that the [licence scope](../README.md#license) separates code from portfolio content and third-party assets. Compare the build licence with the [repository licence](../LICENSE). Check the 2026 Miaohua Zhang credit in both the README and footer.

**Owner revision, 31 December 2026.** Add [AI-Assisted Development](ai-assisted-development.md) as the third tab. Follow the new skill link to the independent portfolio and check its four views. Verify the owner’s citation update to 501. All previous projects, links and quality thresholds still apply.

**Owner revision, 19 December 2026.** The owner added Digital Health and Efficient Model for Navigation to Machine Learning, then requested Multi-Agent Smart Travel Planner after Smart Menu. L04 then covered the [nine projects](project-tabs.md) in the agreed order, four AI applications and five Machine Learning projects. Keep all six working detail destinations. Preserve the figure, description and keyboard checks for every card. The three additions have no verified standalone detail link. All quality thresholds are unchanged.

**Owner revision, 19 December 2026.** Present the work before the research background. The page, navigation, static HTML and keyboard sequence follow Home, About, Expertise, Projects, Research and Get in touch. Apply this order to L02, L05, L06, L07 and L09, keeping both project categories, every fragment and all quality thresholds intact.

**Owner decision, 18 December 2026.** Remove Experience, Selected Publications and the CV placeholder, superseding the 13 December placeholder decision. Keep both Google Scholar entry points and the evidence links in the projects. The revised scope applies to L02, L05 and H02. All other thresholds remain unchanged.

**Owner review, 13 December 2026.** Use Dr Miaohua Zhang, the full PhD wording and four professional focus areas. Use the approved introduction about backend architecture, scalable data platforms and machine learning. Check About Me directly below the hero and the expanded expertise examples. The portrait must be absent from the page, sharing metadata and distribution. Existing quality thresholds still apply.

## Decision rules

| Decision | Required evidence |
| --- | --- |
| Ready for owner review | Every check from L01 through L10 passes on the same local candidate. The owner can open the preview, inspect screenshots and reproduce the results. |
| Accepted by owner | The owner records H01 and H02 for that candidate. Reconfirm any affected decision after material changes. |
| Released | The owner authorises publication and P01 and P02 pass on the deployed version. |

Use **Pending**, **Pass**, **Fail** or **Blocked** for each check. Pending means untested. Pass requires direct evidence for every condition in the row. Fail describes an observed mismatch. Blocked identifies an essential missing input or inaccessible dependency after reasonable alternatives have been tried. Only Pass counts towards a decision. A missing check, skipped test or unsupported claim keeps the decision open.

## Local acceptance

Test the built files under the configured GitHub Pages project path, initially `/ai-portfolio/`. Use a static server that returns a real 404 for missing files. The proposed baseline covers **360 × 800**, **390 × 844**, **768 × 1024** and **1440 × 900** CSS pixels. Record the actual browser and viewport for each run.

| ID | Requirement | Pass condition | Evidence to retain |
| --- | --- | --- | --- |
| L01 | R1, R3, R7 | The source audit records the reference-site inspection, academic-site baseline or documented access failure, and rationale for the selected projects. Review desktop and phone layouts for the hero, navigation and one project before expanding the build. | Dated audit summary, two viewport previews and design observations. |
| L02 | R1 | At phone and desktop sizes, the first viewport shows Dr Miaohua Zhang, PhD in Artificial Intelligence, all four professional roles led by Applied AI Scientist, a concise statement connecting AI methods to delivery and a usable Projects route. Desktop and mobile navigation match the six approved destinations. No CV label, placeholder or tab stop remains. The positioning reads as professional focus. | First-viewport screenshots, About Me, observed Projects destination, navigation order and absence of CV and portrait. |
| L03 | R2 | All four expertise areas have a specific capability and a working link to a named project or publication that supports it. | Five skill links across the four areas, including the portfolio as evidence for Spec-Driven Development. |
| L04 | R3 | The ten projects cover AI applications, applied machine learning and AI-assisted software development. Every row explains the problem, personal contribution, project maturity and one supported outcome or implementation detail. Each has an authentic, legible visual, meaningful alternative text and a working enlargement control. The six projects with established detail destinations retain them. Smart Travel, Digital Health and Efficient Model for Navigation include no project link, placeholder or extra tab stop. The portfolio has three screenshots and a labelled workflow diagram, with no circular detail link. | Per-project sources, visual provenance, link results and screenshots of the project section on desktop and phone. |
| L05 | R4, R7 | Displayed roles, dates, research figures and project references match reliable sources. Featured Projects immediately follows How I Apply AI. Research and Innovations follows all three project groups and leads straight to contact. Verify that Experience and Selected Publications sections, their links and any CV file or URL are absent. Open the contact route, GitHub, LinkedIn, Scholar and every rendered project or paper link. Check the intended document, identity or content at the destination. | Dated link inventory with final destinations, section and link checks, and source references. Inspect email targets without sending mail. |
| L06 | R3, R5 | At every test size, document scroll width fits the viewport, text and figures remain readable and controls are unobstructed. Desktop project images sit left of the copy, roughly 40–48% of row width. Phone images precede the copy. Each in-page navigation link reveals its heading clear of the sticky bar. | Width measurements, anchor results and visual inspection at all four sizes, including the open mobile menu when present. |
| L07 | R5 | Keyboard navigation reaches every visible control in logical order with visible focus and no traps. Any collapsible menu opens and closes by keyboard. Reduced motion preserves all content. Check heading order and image alternatives. Require contrast of at least 4.5:1 for normal text and 3:1 for large text. Resolve all serious or critical automated accessibility findings. | Keyboard walkthrough, reduced-motion observations, scan tool and version, findings and measured ratios using the [WCAG text contrast guidance](https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html). |
| L08 | R6 | A clean install from the lockfile, type check, production build and automated verification succeed. Directly open and refresh the homepage, a project fragment and each local detail page. Local assets load under the project prefix with zero broken references or uncaught page errors. | Runtime versions, exact commands, exit codes, tested paths and browser error log. |
| L09 | R6 | The initial HTML contains the identity, project titles and research content with JavaScript disabled. The title, description, canonical URL, social metadata, sitemap and indexing directives agree with the intended public location. | HTML inspection and resolved metadata URLs from the built candidate. |
| L10 | R1, R3, R4, R7 | Review visible copy, alternative text, metadata, repository files, available history and the build output. Every factual claim has support. Remove placeholders, invented metrics, private data and restricted assets. Label simulations, research and prototypes accurately. Keep the academic site read-only. | Sanitised scope and provenance summary, candidate identifier, outstanding owner decisions and the review package below. |

### Verification procedure

1. Implement a single reproducible verification command during development. It must build the candidate and run repeatable checks for content structure, destinations within the site, rendered navigation, viewport overflow, accessibility and static metadata. Report failed checks with a nonzero exit status. Document the actual command and prerequisites once tested.
2. Review the screenshots and source evidence directly. Check outgoing links in a browser when a request is rejected or redirected. A successful HTTP response alone cannot establish the intended destination. A sign-in wall, soft 404 or unrelated redirect needs remediation or a documented blocker.
3. Fix reproducible failures and rerun the affected checks. Complete independent work while investigating missing inputs. After the final change, run the full suite and repeat any visual or content review affected by the change. Reopen any result supported only by stale evidence.
4. Keep criteria fixed during the run. For each failure, retain the original observation and its retest result. Apply any owner-requested changes to scope or thresholds explicitly in the specifications.

### Review package

During execution, create `specs/acceptance-report.md` in English. Record the date, candidate revision or build digest, preview address, restart instructions, runtime and browser versions, actual commands and exit codes. Include one result per ID with the observed outcome and an evidence reference. Keep private audit material and local screenshots outside the public artifact.

Attach desktop and phone first-screen and project views, mobile navigation and tablet evidence. Include a brief list of changes after failed checks and decisions for the owner. With unresolved local checks, label the package **Incomplete** and identify the smallest missing input. For example, an unverified profile destination keeps L05 open.

## Owner acceptance

| ID | Requirement | Review task | Evidence |
| --- | --- | --- | --- |
| H01 | R1, R2, R3, R5 | Show the first viewport to a reader. Ask what Dr Zhang does after 10–15 seconds, then ask them to find a relevant project and open its evidence within about one minute. Review typography, colours, navigation and project order on desktop and phone. | Record actual observations against the time targets and the owner's design decision. |
| H02 | R1, R3, R4, R7 | Review professional positioning, personal contributions, project status, titles, dates, evidence, visual permissions, shortened navigation, Scholar access and public contact details. | Record the owner's approval for the specific content and assets or the requested corrections. |

## Public release

Local preparation for P01 covers workflow validation, the expected project URL, a matching build digest and the contents of the deployment package. For P02, check both the original project URL and the named URL with direct loads and refreshes. Confirm that both pages point to the named URL in their metadata.

| ID | Requirement | Pass condition | Evidence |
| --- | --- | --- | --- |
| P01 | R6, R7 | Following publication authorisation, GitHub Actions deploys the reviewed revision to the independent project site. Confirm the public repository and Pages artifact contain only approved material. | Revision, successful workflow run, published HTTPS URL and artifact review. |
| P02 | R1, R3, R4, R5, R6, R7 | A signed-out browser can load and refresh the public site and its direct destinations. Recheck navigation, projects, media, profiles and metadata under the final path. Verify that the academic site remains available and its deployment is intact. | Dated live checks, desktop and phone screenshots, and academic-site comparison with the audit baseline. |

Changes to external career links belong to stage 07 and require the owner's explicit instruction.
