# Featured project tabs

## Requirements

The owner requested separate views for recent AI applications and earlier machine learning work on 14 December 2026. Keep every existing project and its evidence. The [portfolio requirements](requirements.md) and [local acceptance criteria](acceptance-criteria.md) still apply.

| Tab | URL fragment | Projects |
| --- | --- | --- |
| Generative AI & Agentic AI | `#generative-ai` | MediTalk, BankAssist AI, Smart Menu and Multi-Agent Smart Travel Planner |
| Machine Learning | `#machine-learning` | Generative AI: Deep Scene Understanding for Robotics Navigation, Reef Intelligence Project: Point-Supervised Seagrass Segmentation, AI for Mission: Efficient Atmospheric Correction for Onboard Processing, Digital Health: Diabetic Foot Ulcer Segmentation and Efficient Model for Navigation |
| AI-Assisted Development | `#ai-assisted-development` | [Interactive AI Research & Engineering Portfolio](ai-assisted-development.md) |

Append a fragment to the [local preview address](tech-stack.md#local-workflow) or inspect the [recorded tab behaviour](../docs/evidence/validation-summary.md#project-navigation).

Group by the main task. The marine project uses diffusion for training data augmentation and evaluates segmentation, so it appears once under Machine Learning. The default group highlights the owner's current focus on AI applications.

On 19 December 2026 the owner requested Digital Health as the fourth Machine Learning project. Keep the [owner’s figure](../public/images/health.png), Medical Imaging and CSIRO Project labels, model development contribution and highlights. Identify the photographs as public dataset examples.

The owner then requested Efficient Model for Navigation in fifth position. Use the [supplied diagram](../public/images/efficient-model.png), the existing description of the outdoor robotics work and four groups of technical points. Preserve the distinction between Dr Zhang's work on the models and export workflow and the team's work on integration. The [source notes](2026-12-13-content-audit.md#efficient-model-for-navigation-19-december-2026) distinguish this project from obstacle detection.

Neither Digital Health nor Efficient Model for Navigation has a standalone project page. Remove the link to the academic listing from Digital Health. Do not render a detail action on either card. Preserve the figure links for enlargement, direct fragments and all six earlier project destinations.

On 19 December 2026 the owner requested Reef Intelligence second in Machine Learning. Use Foundation Models and CSIRO Project as its labels. Place the [original diagram](../public/images/point-seagrass.png) to the left of three short paragraphs. Explain the need to monitor seagrass, the cost of tracing irregular shapes, and how sparse point labels help adapt SAM. Separate the 2D segmentation step from 3D habitat mapping. Link directly to the [project page](https://miaohua9.github.io/Point-Supervised-Seagrass-Segmentation/). Keep the Generative AI group unchanged.

On 31 December 2026 Dr Zhang approved BankAssist AI as the replacement for LedgerSail in the second position. Use the subtitle **A Multi-Agent Conversational Assistant for Everyday Banking**, the three approved paragraphs and the Financial AI and Independent Project labels. Keep the eight technologies. The owner’s follow-up replaces the expandable summaries with six headings and five visible points per heading. Use the same blue line icons as the other projects. Pair each heading with a workflow, chat bubbles, pie chart, database, checked shield or activity trace, respectively. In reading order they cover Agent workflows, Conversational AI, Financial analytics, Backend & data engineering, Security & responsible AI and Evaluation & observability. Omit comparison scores. Direct [View project](https://miaohua9.github.io/BankAssist-AI/) to the published project page.

Use the approved screenshots of spending by category, a possible duplicate and the Chemist Warehouse enquiry. Show Mobile first at every width. Preserve the current case when switching to Desktop or back, both in the card and in the enlarged view. Label the data as synthetic. Preserve the eight other cards, expertise links and category controls.

On 18 December the owner supplied a replacement [navigation diagram](../public/images/navigation.png) and introduction for the first Machine Learning project. Keep the stable `#marine` link and use Multimodal Learning and CSIRO Project as its labels. Keep View project as the only external action in that row. Preserve the image viewer.

The owner requested clearer boundaries between projects and balanced figures and introductions. Give every project a full-width Technical Highlights section. Preserve [MediTalk's existing highlights](meditalk-highlights.md) and the existing Machine Learning cards.

For Smart Menu, use RAG as the only category label. The owner requested a short explanation of the cooking problem, implementation and result. Replace the comparison chart with a zoomable illustration of [a recorded recipe query](2026-12-13-content-audit.md#smart-menu-workflow-18-december-2026). The diagram should show how retrieval informs a suggestion without implying a deployed chat interface. Preserve the repository link.

On 19 December 2026 Dr Zhang requested Multi-Agent Smart Travel Planner as the fourth AI application. Use the [supplied architecture diagram](../public/images/smart-travel.png) and [verified description](2026-12-13-content-audit.md#multi-agent-smart-travel-planner-19-december-2026). Keep the overview beside the figure on desktop, with a short explanation of the planning problem, coordinator, four specialist agents and mapped itinerary. Show the full stack and four groups of technical points below. Keep the figure viewer as the only action because the source listing provides no separate project destination.

For the atmospheric correction revision, use the owner's full AI for Mission title and the labels Edge AI and CSIRO Project. Replace the coastal comparison with the [owner's six-stage workflow](../public/images/atmospheric-correction-workflow.png). Use the owner’s [approved three-paragraph introduction](2026-12-13-content-audit.md#atmospheric-correction-introduction-18-december-2026) in the supplied order. Keep the project link, technical groups and `#atmosphere` entry point.

## Plan

Place Featured Projects directly after How I Apply AI. All three tab panels precede Research and Innovations in the document. Centre Featured Projects on its own line. Place the category controls below it, aligned with the left edge of the first project card in all three groups. Keep them side by side across the content width on phones.

1. Define three categories and assign each project to one category in [content.ts](../src/content.ts). Keep the project IDs stable.
2. Render all three groups in static HTML. With scripting enabled, show three tabs and one panel. When scripting is unavailable, show all three groups under their own labels and hide the controls.
3. Keep tabs in place during selection. Set the selected category in the URL. Reveal a linked project before navigating from How I Apply AI.
4. Use a separate white surface for each project, with a visible gap on the pale blue section background. Group the heading, overview, optional link and highlights within that surface. Place each ML heading above its figure and introduction. Preserve the complete, undistorted figure and use a single reading column on phones.
5. Reuse the full-width technical summary with four groups per project, except for the six BankAssist AI groups. Place these in three columns above 1024 px, two on tablets and one at 700 px or below. For Smart Menu, cover vector search, entity extraction and graph construction, GraphRAG routing and retrieval evaluation. At tablet widths of 701–960 px, put the finding and repository link below both columns. Describe conditional diffusion, data augmentation, sampling and obstacle detection for robotics. Cover sparse supervision, foundation model fine-tuning, 2D masks and 3D mapping for seagrass. Describe reflectance estimation, distillation, quantisation and edge testing for atmospheric correction. Keep these points in the static HTML.

## Validation

Run `npm run verify` at the four review sizes and inspect [the screenshots and results](acceptance-report.md). Confirm the following behaviours.

- The heading text is centred in the section independently of the category controls. The controls occupy a separate row between the heading and the first card. In all three categories, confirm that the left edges of the controls and the card align within one CSS pixel. At 700 px and below, the controls span the full card width.
- The general Projects link opens the first group. Each tab displays only its assigned projects with a visible selection and controls at least 44 CSS pixels high.
- Pointer clicks, arrow keys, Home and End select the expected tab. Tab enters the selected panel's links and skips hidden links. Image enlargement and focus return work in all three groups.
- Browser Back and Forward restore the category. Opening or reloading each group and each project fragment reveals the correct content below the sticky header.
- Each expertise link opens the correct group. The next Tab reaches the linked project's first control. All ten projects are readable without JavaScript.
- Verify all [portfolio views](ai-assisted-development.md#validation), their captions and the link from Spec-Driven Development. Check the desktop screenshot and technical summary without scripts.
- Verify the six BankAssist AI screenshots, captions and alternatives. Confirm Mobile is the default, a format change preserves the selected case, and enlargement, keyboard navigation, swipe, pause, automatic advance, stable height and reduced motion work. Verify six ordered headings, six distinct decorative icons, five visible bullets per group and no disclosure controls. Confirm the default screenshot, all 30 points and project link remain available with JavaScript disabled. Follow the external link and check the destination.
- The navigation figure opens at its original 1910 × 1002 resolution. Its caption identifies synthetic examples. The marine introduction covers the objective, method and outcome, and the project URL is unchanged.
- Check the seagrass title, category and position. Verify 12 technical points, the direct detail link, an accessible diagram at 1100 × 489, zoom and focus return. Confirm that no quantitative benchmark for a different dataset is reported as a seagrass result.
- Check the Smart Menu question, retrieval paths and suggested dish against the recorded test. Show the FAISS baseline separately from the Milvus and Neo4j workflow. Verify the diagram link, accessible description, zoom, focus return and all 12 technical points. Check the recipe count, number of categories and context F1 values in the static page.
- Check that Smart Travel follows Smart Menu only in the first tab. Verify the 3800 × 2720 diagram, caption, accessible alternative, enlargement, keyboard zoom and focus return. Check all 12 highlights, direct navigation and reload, and the absence of a detail placeholder.
- The atmospheric correction figure opens at 850 × 421. Show all six stages with the original proportions. Its caption and image alternative describe the workflow. Keep the previous comparison out of the distribution. Verify the size change from 1.7 MB to 233 KB and the sixfold speed increase on the Raspberry Pi 4. At 701–1100 px, all five Machine Learning cards put the third paragraph below both columns. Only the first three include View project.
- Verify the fourth card, the original 1642 × 698 wound figure, its provenance, alternative text, enlargement and keyboard focus return. Check binary and multi-class segmentation, class imbalance and ambiguous boundaries. Do not infer model scores, diagnoses, deployment or improvements in patient outcomes.
- Check the fifth card's original 3579 × 2259 diagram, caption, alternative text, zoom and keyboard focus return. Verify the three model families, PyTorch export, ONNX, TensorRT, Triton Inference Server, ROS 2 integration and 12 points. Confirm neither of the final two cards contains a detail action or placeholder in any tab state or in the initial HTML.
- Check the gap between consecutive cards, desktop alignment, image proportions, the phone reading order and the complete lists in each tab. Check the four, two and one column layouts and preserve all 17 MediTalk points.
