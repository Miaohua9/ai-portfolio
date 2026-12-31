# Professional AI Portfolio — Project Introduction

**Owner:** Lena Zhang, PhD (Miaohua Zhang)  
**Version:** V1.0 project brief  
**Status** · Original planning brief, retained for context. The [current requirements](specs/requirements.md) incorporate later decisions on identity, project selection and navigation. The [acceptance report](specs/acceptance-report.md) records the implemented scope.

## 1. Project overview

Build an independent, public-facing professional portfolio that presents Lena as an Applied AI Scientist with a strong research foundation and practical AI engineering capabilities. The website should communicate her progression from computer vision and applied machine learning to generative AI, RAG and agentic systems, without implying that her earlier research expertise has been abandoned.

The website is primarily a career-facing showcase for recruiters, hiring managers, technical interviewers and potential collaborators. It should be suitable for linking from a CV, LinkedIn and GitHub. It is not a commercial application, a full-stack engineering demonstration or a replacement for the existing academic portfolio during development.

The first release must be a complete, polished static website that can be used immediately for job applications. An interactive AI portfolio assistant is a future enhancement, not a V1 dependency.

## 2. Motivation and professional positioning

The existing portfolio is research-oriented. Its project pages, publications and visual results are valuable evidence of scientific expertise, but the new website should make the connection between research and practical AI delivery more explicit.

The intended positioning is **Applied AI Scientist | Generative AI, Agentic Systems & Computer Vision**. This is a proposed professional headline, not a claim of a current employment title. The central narrative is research-to-practice: understanding a real problem, selecting an appropriate AI approach, designing and implementing a solution, evaluating its reliability, and communicating outcomes and limitations.

The website should support applications for Data Scientist, Senior Data Scientist, Applied AI Scientist and AI Solutions roles, including finance, healthcare and other applied AI domains. It must distinguish actual industry experience, applied research, volunteer work and independent prototypes.

## 3. Reference websites

### 3.1 External design and positioning reference

- Live website: https://ruizeng.dev/#hero
- Public repository: https://github.com/ruizengalways/portfolio-website

Dr. Rui Zeng's portfolio is the primary reference for an industry-facing professional identity, single-page navigation, technical expertise presentation, project discovery and the integration of research with engineering experience. Its repository documents a React/TypeScript/Vite frontend, Cloudflare Pages hosting and a separate Workers backend. It is intentionally a full-stack engineering showcase.

Borrow the principles of clear professional positioning, coherent navigation, evidence of engineering competence, and accessible project links. Do not copy his personal branding, text, visual assets or source code without appropriate permission. Do not reproduce the backend merely because the reference uses one.

**Inspection note:** The public repository README was accessible on 12 December 2026, but the live homepage did not return readable page content in the research tool. Visual observations in this brief are based on the owner's prior review and discussion, not a fresh pixel-level audit. Before implementation, inspect the live site in a normal browser and document useful patterns.

### 3.2 Existing personal portfolio and project websites

- Existing portfolio URL discussed previously: https://miaohua9.github.io/projects/
- GitHub profile: https://github.com/Miaohua9

The existing portfolio and its independent GitHub project pages are the primary content source. Reuse approved project descriptions, figures, diagrams, experimental results, publication links and project URLs wherever appropriate. Rewrite research-heavy summaries into concise, industry-facing descriptions while preserving scientific accuracy.

The old portfolio URL could not be retrieved during preparation of this brief. The exact repository, page inventory, current CV and individual project URLs must be verified before migration. Do not guess links or claim that migration has already occurred. Obtain the current repository or local content from the owner if needed.

### 3.3 Deliberate improvements over the reference

| Aspect | New portfolio direction |
|---|---|
| Professional identity | Applied AI Scientist, not a broad full-stack/data-platform persona |
| Information density | Short summaries, generous spacing, progressive disclosure |
| Primary evidence | Real project screenshots, architecture diagrams, visual results and measured outcomes |
| Project layout | Consistent left-image/right-text rows on desktop; stacked on mobile |
| Engineering capabilities | Explain what the owner can deliver and link to supporting projects |
| Research | Retain scientific depth, but connect methods to practical problems |
| Technology labels | Select relevant skills rather than displaying exhaustive badge collections |
| Architecture | Static, maintainable website; no unnecessary backend |

## 4. Audience and success criteria

A recruiter should understand the owner's professional positioning within roughly 10–15 seconds. A hiring manager should be able to locate relevant projects within about a minute. A technical interviewer should be able to follow links to deeper evidence without searching through a long CV.

These are design targets rather than measured results. Validate them through practical review of the deployed site.

## 5. Website structure and navigation

V1 uses one continuous, vertically scrolling homepage as the central hub. Existing independent project websites provide deeper detail. An optional All Projects page can be added if the project collection becomes too large; it is not required for first release.

Suggested navigation: Home | Expertise | Projects | Experience | Research | CV. A persistent, unobtrusive navigation bar should support anchor links and smooth scrolling. Contact links may appear in the introduction and footer. Mobile navigation must remain usable.

### 5.1 Introduction / Hero

Introduce the owner by name, professional headline and a short statement of value. Include a concise background summary covering the AI PhD, applied research experience and current GenAI/agentic work. Provide links to selected projects, CV, GitHub and LinkedIn.

Suggested headline: **Applied AI Scientist**. Suggested supporting line: *Building reliable AI solutions across generative AI, agentic systems and computer vision.* Use a verified professional photograph or a restrained composition of real project visuals if available; a decorative hero image is not mandatory. Avoid a hero dominated by a single computer vision project, oversized slogans or long biographies.

### 5.2 Areas of Expertise

Present four concise capability areas, with selected skills and links to evidence:

- Generative AI & Agentic Systems: LLM applications, RAG, GraphRAG, multi-agent orchestration and tool calling.
- Applied Machine Learning & Computer Vision: classical ML, deep learning, segmentation, diffusion, vision-language models and robust learning.
- AI Engineering & Deployment: Python, APIs, application integration, model optimisation, ONNX, edge deployment and version control.
- AI Evaluation & Reliability: quantitative evaluation, validation, regression testing, guardrails and human review.

Only include verified skills. Distinguish hands-on project experience from familiarity or study. Use compact headings and text rather than a wall of icons or logos.

### 5.3 Featured Projects — primary section

Use a sequence of spacious horizontal project rows. On desktop, the left side shows a real image (approximately 40–48% of the content width), and the right side contains a project title, short problem/solution summary, one verified outcome or engineering highlight, and relevant links. On mobile, the image appears above the text. Keep image proportions consistent where possible, while preserving legibility of diagrams.

Candidate projects for V1, subject to owner approval and evidence availability:

| Project | Narrative and evidence to prepare |
|---|---|
| MediTalk | Clinical speech-to-note assistant; bilingual structured documentation, speech post-processing, multi-agent workflow and clinician review. Use anonymised or synthetic screenshots and verified internal evaluation. |
| CCM-HealthInsight | Multi-agent clinical case analysis; decomposition, synthesis and quality review. Clarify scope, validation and actual usage. |
| BankAssist AI | Independent banking assistant prototype; authorised read-only tools, domain agents, coordinator and regression evaluation. Clearly identify synthetic data and simulated/model-test limitations. |
| Smart Menu | Recipe knowledge retrieval using vector search and graph-enhanced retrieval; explain query routing and demonstrate real retrieval examples. |
| Robust Marine Perception | Diffusion-based augmentation for challenging marine obstacle segmentation; show real qualitative comparisons and verified evaluation results. |
| Efficient Atmospheric Correction | Knowledge distillation, compression, quantisation and edge deployment; show verified model-size and device results with appropriate publication references. |

Other projects, such as diabetic wound segmentation, plant disease recognition, seagrass segmentation and off-road perception, may be included in an extended project collection or linked through the existing academic portfolio. Prioritise readiness and quality over quantity. Four to six strong projects are sufficient for V1.

Each row should link to an existing project website if available. Additional links may include Source Code, Publication, Demo or Architecture. Only render links that are verified and publicly accessible. If no external detail page exists, a lightweight internal case study may be created when necessary. Avoid duplicating full existing project pages.

Suggested case-study structure: problem and context → personal contribution → architecture/method → evaluation → outcome → limitations → references.

### 5.4 Engineering Capabilities

Show capabilities as deliverable-oriented statements, not simply a technology inventory. Examples include AI system design, retrieval pipeline implementation, agent orchestration, API integration, model development and optimisation, evaluation and reliability controls, and edge deployment. Tie each statement to a named project or verified evidence. This section can be combined with Areas of Expertise if separation creates repetition.

Avoid suggesting experience with enterprise-scale production systems or regulated banking deployments unless independently supported. Project status and ownership should be explicit.

### 5.5 Professional Experience

Use a restrained chronological timeline or simple text blocks. Cover the CSIRO applied AI research role, Griffith research appointments and current professional/volunteer applied AI activities using verified titles and dates. Emphasise contributions, collaboration, technical decisions and outcomes rather than repeating the CV verbatim. Keep this section short and provide the CV for full details.

### 5.6 Research & Publications

Maintain the owner's scientific identity. Show selected publications or research themes with links to papers, Google Scholar and the academic portfolio. Connect selected research to application domains and technical contributions. Do not invent citation counts, publication status or affiliations. A full bibliography can remain on the existing portfolio or Scholar profile.

### 5.7 Contact and footer

Provide approved public contact information, LinkedIn, GitHub, Google Scholar, CV and optionally the academic portfolio. No contact form, account registration or visitor login is required. Verify the public CV is appropriate for worldwide access and does not expose private contact details.

## 6. Visual and interaction direction

The design should resemble a modern scientist's professional website: calm, rigorous, technically credible and uncluttered. It should not resemble a fashion/editorial magazine, a flashy agency website or a generic AI-generated landing page.

- Use a white or off-white background, dark navy/slate typography and restrained blue accents as an initial palette; final colours and fonts require visual approval.
- Use ample whitespace, a readable maximum content width and consistent section spacing. Avoid dense dashboards, nested cards, decorative dividers, excessive shadows, gradients, icon grids and oversized badge collections.
- Allow continuous natural vertical scrolling; do not force full-screen scroll snapping, horizontal scrolling or parallax effects.
- The first screen should primarily introduce the owner. Expertise and projects become visible as the visitor scrolls. Do not compress the full website into one viewport.
- Use real visual evidence as the principal visual element: software screenshots, workflow diagrams, model outputs, comparison figures or graphs. Do not publish generated mockups as actual project results.
- Use restrained CSS hover/focus effects and optional subtle entry animations; respect reduced-motion preferences and ensure content is accessible without animations.
- Preserve readability, accessible contrast, keyboard navigation, descriptive alternative text and visible focus states. Ensure layouts work on phone, tablet and desktop.

Conceptual scroll rhythm:

```text
[Sticky navigation]

[Introduction / identity / CV and project links]
                 ↓
[Areas of expertise — concise]
                 ↓
[Featured Projects]
  [Real image]     [Title + problem + outcome + links]
  [Real image]     [Title + problem + outcome + links]
  [Real image]     [Title + problem + outcome + links]
  ...
                 ↓
[Engineering capabilities — evidence linked]
                 ↓
[Professional experience]
                 ↓
[Selected research and publications]
                 ↓
[Contact / CV / academic portfolio]
```

The exact ordering of expertise and projects may be refined through design review, but project evidence must remain prominent. Earlier generated mockups are inspiration only; their compressed layouts and unverified text must not be treated as final specifications.

## 7. Content migration and verification

1. Inventory the current portfolio, public repositories, independent project websites, current CV, approved publications and visual assets.
2. Record each source URL, ownership, permission status, publication date, project maturity, personal contribution, measured outcomes and any confidentiality restrictions.
3. Select content for reuse, rewriting or linking. Preserve original scientific figures when permission allows; improve captions and accessibility rather than changing their meaning.
4. Rewrite summaries around problem, contribution, solution and evidence. Distinguish achieved results from goals, and research prototypes from operational systems.
5. Check every link and confirm every factual claim with owner-approved material. Remove placeholders, inaccessible links and unsupported metrics before publication.
6. Keep the existing website and repositories intact. Do not overwrite, delete, redirect or change their deployment settings during V1 development.

Never publish patient information, confidential CSIRO materials, private employer documents, credentials, unpublished restricted work or proprietary code. The public repository must contain only content approved for public release.

## 8. Proposed technical architecture

V1 is a static content-driven website. The proposed stack is React, TypeScript, Vite and Tailwind CSS, with Markdown or structured content files and static images. CSS is sufficient for most animations; add a motion library only if justified. Use reusable components for navigation, project rows, expertise, experience and research.

Use a separate GitHub repository (suggested name `ai-portfolio`) under the existing account. Deploy via GitHub Actions to GitHub Pages, using the repository-specific base path and correct asset URLs. A possible address is `https://miaohua9.github.io/ai-portfolio/`; this is illustrative and not yet provisioned. No custom domain purchase is required. The free hosting target assumes an eligible public repository and platform limits.

Prefer build-time generation or prerendering of meaningful content and metadata for discoverability. Provide appropriate page titles, descriptions, canonical URLs, social-sharing metadata, sitemap and robots directives. Search indexing is not guaranteed. Avoid routing patterns that break when a GitHub Pages URL is opened directly or refreshed; use anchor navigation for the V1 homepage and verified static paths for any additional pages.

Suggested structure (illustrative, to be refined in system architecture):

```text
ai-portfolio/
  docs/
    PROJECT_INTRODUCTION.md
    PROJECT_REQUIREMENTS.md
    DESIGN_GUIDELINES.md
    SYSTEM_ARCHITECTURE.md
    DEVELOPMENT_ROADMAP.md
  content/
    profile.md
    expertise.yaml
    experience.yaml
    projects/
    publications.yaml
  public/
    images/
    resume/
  src/
    components/
    layouts/
    pages/
  tests/
  .github/workflows/
  README.md
```

Separate content from presentation. Each project should have a stable ID, title, short summary, category, public image and alternative text, evidence/status fields, source references and optional validated links. This supports future updates without editing layout code and enables later reuse for a public knowledge assistant. Private evidence inventories must remain outside the public repository.

## 9. Development approach and release plan

Use specification-driven development with Codex and, where appropriate, vetted frontend design skills. Skills are development aids, not runtime dependencies. Do not install unnecessary tools or copy third-party designs blindly.

| Stage | Deliverable |
|---|---|
| 00 | Audit both reference sites and existing content; confirm scope and source inventory |
| 01 | Produce visual direction and separate desktop/mobile viewport mockups showing scroll rhythm |
| 02 | Establish independent repository, static architecture and reusable components |
| 03 | Implement responsive homepage and anchor navigation |
| 04 | Migrate approved content, prepare visuals and connect existing project pages |
| 05 | Test accessibility, links, responsive layout, asset loading, SEO and build/deployment |
| 06 | Publish V1 to GitHub Pages and review the public URL |
| 07 | After owner approval, update CV and LinkedIn links; retain the academic portfolio |

Use local preview and browser screenshots to review actual rendered pages, not only generated design images. Keep changes version-controlled and maintain a reproducible build. No release should modify the old portfolio.

## 10. V1 acceptance criteria

- Public HTTPS URL opens without an account or login and can be linked from CV and LinkedIn.
- Desktop and mobile layouts are readable, visually calm and free from clipping or horizontal overflow.
- Natural scrolling and navigation anchors work; the first viewport is not overloaded.
- Featured project rows have authentic visual evidence, concise summaries and working links.
- Skills and engineering capabilities are supported by approved evidence; no invented credentials, metrics or deployment claims appear.
- CV and contact links function; confidential and personal information is excluded.
- Build, automated checks and deployment succeed; direct public URL and refresh are tested.
- Basic SEO metadata is present and public content is crawlable.
- Old portfolio remains accessible and unmodified.
- No backend, LLM API, database or paid domain is required for V1.
- Owner approves the design and professional content before changing external career links.

## 11. Future roadmap — explicitly outside V1

V2 may introduce an evidence-grounded AI Portfolio Assistant that answers questions about public skills, experience, projects and research. Compare full-context prompting and lightweight RAG before selecting an architecture. Provide source links and abstain when evidence is insufficient.

V3 may add job-description matching, tool calling, evaluation, prompt-injection safeguards, privacy controls and cost limits. A public model API would require secure server-side credentials and budget enforcement; GitHub Pages alone cannot host that backend. These features must not block V1 or add speculative infrastructure now. Reuse only approved public content as the knowledge source.

## 12. Open decisions and next deliverables

The final palette, typography, hero image, project order, verified URLs, CV version and exact content inventory remain subject to owner review. The stack and repository name are proposed implementation defaults, not irreversible choices. The source websites have not both been fully inspected; complete the content audit before finalising factual copy.

Use this brief to derive `PROJECT_REQUIREMENTS.md`, `DESIGN_GUIDELINES.md`, `SYSTEM_ARCHITECTURE.md` and `DEVELOPMENT_ROADMAP.md`. Do not begin broad feature implementation before agreeing on V1 scope and reviewing the visual direction. The goal is a professional, project-driven, research-backed portfolio that is simple to publish and maintain, not a complex website for its own sake.
