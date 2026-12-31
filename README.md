# AI Scientist and Engineer Portfolio Page

[View the live portfolio](https://miaohua9.github.io/ai-portfolio/miaohua-zhang/) · [Release checks](specs/acceptance-report.md#public-release)

I designed and built this interactive portfolio to provide an engaging way to explore my professional experience, technical expertise and project work. Visitors can explore the technologies behind each project, see how my skills translate into practical applications, and discover my research through interactive visualisations.

I adopted a Spec-Driven Development approach, starting with clearly defined requirements and a development roadmap, breaking features down into actionable tasks, and mapping each requirement to its implementation and acceptance criteria. This helped maintain consistency and control the quality of AI-generated code throughout development.

Working with OpenAI Codex, I managed the end-to-end development process, from UI/UX design and implementation to iterative refinement, automated testing and preparation for deployment on GitHub Pages.

**Tech stack** · React · TypeScript · Vite · Tailwind CSS · Playwright · axe-core

## Spec-Driven Development with OpenAI Codex

The [roadmap](specs/roadmap.md) breaks the work into stages. [AGENTS.md](AGENTS.md#development-workflow) tells Codex how to investigate failed checks, and [GOAL.md](GOAL.md) defines when the site is ready for review.

### How a skill link opens the right project

| Step | Example from this portfolio |
| --- | --- |
| Specify | Selecting **Spec-Driven Development** under **How I Apply AI** must open the [portfolio project](specs/ai-assisted-development.md) even when another tab is active. |
| Implement | The [skill data](src/content.ts#L122-L126) points to `#personal-portfolio`. The [navigation code](src/client.ts#L69-L92) selects **AI-Assisted Development** before the browser follows the link. |
| Test | [Playwright](scripts/verify.mjs#L1276-L1284) checks the active tab and verifies that pressing Tab reaches the first project control. A [reload test](scripts/verify.mjs#L1295-L1317) checks that the heading stays visible below the menu. |
| Inspect | The [phone screenshot](docs/evidence/screenshots/skill-personal-portfolio-390.png) shows the selected tab and keyboard focus on the **Desktop** button. |

The [Requirements Traceability Matrix](specs/traceability-matrix.md) links [requirements](specs/requirements.md#product-requirements) to [acceptance criteria](specs/acceptance-criteria.md#local-acceptance), code, tests and [recorded results](docs/evidence/validation-summary.md). In [mobile navigation tests](docs/evidence/validation-summary.md#mobile-regression), the menu obscured a heading in 6 of 24 trials. After I [preloaded the font](index.html#L9), the heading stayed visible in all 24.

## Architecture

- **Content** · Project descriptions, skills and technical highlights live in a TypeScript file separate from the page layout.
- **Static build** · [Vite](vite.config.ts) renders [React components](src/Portfolio.tsx) to HTML, bundles [Tailwind CSS](src/style.css) and writes the files to `dist/` for [GitHub Pages](specs/tech-stack.md#build-and-hosting). All ten projects remain readable without JavaScript.
- **Browser interactions** · [Client scripts](src/client.ts) add tabs, keyboard navigation, [screenshot galleries](src/bankassist-gallery.ts) and an [interactive 3D map](src/sphere.ts). The site needs no backend or AI service at runtime.

## Run locally

With Node.js 22.18 or later and npm installed, run these commands from the repository root.

```sh
npm ci
npm run dev
```

Open the local URL that Vite prints in your terminal.

### Customise your copy

- Replace the profile, footer credit, skills, projects and links in [src/content.ts](src/content.ts) with your own information.
- Add your images to `public/images/` and update the filenames and alternative text in the project data.
- Set your Pages base URL and name in [site.mjs](site.mjs), then run `npm run build` and `npm run preview` to preview the production build.

Run `npm run verify` with Google Chrome Stable installed to check navigation, layout and accessibility. Some [tests](scripts/verify.mjs) expect specific project titles and links. Update those expectations when you change the content.

## GitHub Pages

The [deployment workflow](.github/workflows/pages.yml) runs on pushes to `main` and can also be started manually from `main`. Select **GitHub Actions** under **Settings → Pages** in the project repository. The workflow checks the Pages address against [site.mjs](site.mjs) and the built files against the [reviewed evidence](docs/evidence/validation-summary.md#reproduce-the-measurements). Only `dist/` is deployed.

## License

**Code** · The [MIT License](LICENSE) applies only to the original website code, including styles, build scripts and automated tests. You may use, modify and redistribute the code. Keep the copyright and permission notices in copies or substantial portions of the software.

**Portfolio content** · Personal information, biographical text, project descriptions, research materials, screenshots, diagrams and other media are excluded from the MIT License. This includes content embedded in [project data](src/content.ts) and [topic descriptions](src/sphere-topics.ts). Use your own content or obtain permission from the respective rights holders where required.

**Third-party materials** · Dependencies, fonts, icons and other third-party assets retain their original licences. See the [asset credits and notices](public/credits.txt).

Copyright © 2026 Miaohua Zhang.
