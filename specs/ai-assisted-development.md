# AI-Assisted Development

## Requirements

On 31 December 2026 Dr Zhang requested a third [Featured Projects tab](project-tabs.md) for her independent portfolio, with a short introduction, screenshots and Technical Highlights. Explain how she used OpenAI Codex within Spec-Driven Development. Preserve the other nine projects, their order and the default selection. Keep the change local.

- **R2 and R3** · Make the existing Spec-Driven Development skill lead to the portfolio. Distinguish the owner's decisions from Codex's implementation and testing work. Use one documented outcome.
- **R4** · Update citations to the owner-supplied 501. Retain 30+ papers and an h-index of 12. Use the date of the portfolio update and document the source of each figure.
- **R5 and R6** · Maintain keyboard access, shareable fragments, image enlargement and a readable static page under the project prefix.

## Plan

1. Add `#ai-assisted-development` after Machine Learning and `#personal-portfolio` as its only project. Reuse the shared card, viewer and highlight groups. Omit a link back to the same page.
2. Offer desktop, phone and expanded research screenshots from the local browser run. Label the fourth view as a workflow diagram. Connect the mobile heading requirement to the font preload and [recorded retest](../docs/evidence/validation-summary.md#mobile-regression).
3. Keep the introduction, first screenshot and technical points in the initial HTML. Enable the screenshot controls with JavaScript. Keep the same figure size during selection.

## Validation

Run `npm run verify` and `npm run check:docs`. Check tab order, selection, visibility, history, both new fragments and the skill link. Confirm that all four labelled views open their own source, retain proportions and return keyboard focus. Check narrow widths, no-script reading order, the 501 metric and all previous projects. Inspect the rendered desktop and mobile captures. Record the results under [L04](acceptance-report.md#l04) and [public evidence](../docs/evidence/validation-summary.md).
