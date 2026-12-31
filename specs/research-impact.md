# Research and Innovations

## Requirements

On 17 December 2026 Dr Zhang chose the interactive **Machine Learning in Practice** sphere from the local design review. The [owner's 19 topics](2026-12-13-content-audit.md#machine-learning-sphere-17-december-2026) replace the eight study choices and the paper strip. Keep [R4](requirements.md) and the [acceptance criteria](acceptance-criteria.md) in scope.

On 18 December Dr Zhang replaced the blue degree subtitle with a [three-paragraph professional summary](2026-12-13-content-audit.md#research-profile-revision-18-december-2026). She then approved a centred heading above two equal-height columns. Keep the three paragraphs and dark blue sphere unchanged. Centre the three dated figures below the columns. Google Scholar is the only link in this section. In a later review that day, the owner removed the publication list and its navigation item. Keep the Google Scholar link here and the profile icon in the hero.

On 19 December Dr Zhang moved this section after [Featured Projects](project-tabs.md) and before Get in touch. Lead with the practical work and end with the research that informs it. Preserve the research copy, sphere, statistics, sources and direct links.

On 31 December the owner supplied [501 citations](2026-12-13-content-audit.md#portfolio-and-citation-update-31-december-2026). Show the portfolio update date with the figures and preserve the earlier sources for the other metrics.

## Plan

1. Use [the reviewed topics](../src/sphere-topics.ts) with their original order, grouping, positions, descriptions and three connections each. Each connection suggests how methods can be used together. It carries no score or citation count.
2. Render the list, labels, controls and a readable text alternative in [ResearchMap.tsx](../src/ResearchMap.tsx). Keep the 3D projection and paths in [sphere-geometry.ts](../src/sphere-geometry.ts), interaction in [sphere.ts](../src/sphere.ts) and styles in [sphere.css](../src/sphere.css). Bundle everything locally. A normal build must reproduce the selected view without access to the separate prototype.
3. Keep the opening view still. Display a legible subset of labels at a time and let visitors drag, use arrow keys, browse all 19 topics, follow related topics, reset and enlarge. Preserve vertical scrolling and respect reduced motion. Retain the original card height while browsing.
4. Keep the [dated metrics](2026-12-13-content-audit.md#research-metrics-17-december-2026) independent of the diagram. Record the date and source of each change. When a full profile refresh is available, read citations and h-index from the same all-time column. Confirm the peer-reviewed count with the owner.
5. Use a 48% text column and 52% sphere column after the gap. Keep their top and bottom edges aligned. On phones, retain the sphere after the opening paragraph so it fits on arrival. Place the centred statistics, blue Google Scholar link and source date below the complete overview on all layouts.

## Validation

- When editing the surrounding navigation, compare the research section with the preceding candidate. Verify the heading, full degree, three unchanged paragraphs and absence of the former subtitle in the initial HTML. Check column widths and alignment, centred metrics, blue source link, absence of a Publications menu item and full sphere visibility on arrival.
- Check all 19 labels, descriptions and sets of three related topics. Inspect collisions and overflow on narrow and wide screens. Verify pointer, touch, keyboard, focus return, zoom, reset and the no-script alternative.
- Check both project figure zoom and sphere enlargement on the same page. Open and reload the research section under the project prefix. Verify the full candidate and record desktop and phone evidence in the [acceptance report](acceptance-report.md).
