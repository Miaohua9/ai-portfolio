# Design guidelines

The initial direction is a calm, readable scientific portfolio. Use continuous vertical scrolling, restrained typography and visible evidence of real work. Review the palette, type, hero imagery and project order in rendered layouts.

## Information hierarchy

- Use Home, About, Expertise, Projects and Research followed by the Get in touch button in the primary navigation. Preserve the reading order on mobile.
- Centre Dr Miaohua Zhang, her degree and four roles on a quiet background. Keep the professional focus visible without rotation. Place the introduction, project action and verified profile links beneath it. Omit personal photos, including in link previews.
- Size the opening section to its content. At the four review sizes, show the About Me heading and the start of the biography on the first screen. Keep the mobile wave clear of the project button and profile links.
- Follow the hero with a centred About Me heading. Place the experience statement and introduction on the left and three illustrated rows on the right, separated by fine rules. Stack the introduction above the rows on phones. Emphasise the years in blue and the publication count in bold. Centre Read full bio below the summary. Expand the four original paragraphs in a readable column and change the label to Hide full bio. In [How I Apply AI](expertise-layout.md), stack Generative AI & Agentic Systems above Applied Machine Learning. Use three columns on desktop and one on phones. On tablets, pair the six short topics and place each longer ML summary beside its list. End both cards with the numbered topics. Underline five phrases linking to the detailed projects below. Place Spec-Driven Development within topic 06 and let the second card lead directly into Featured Projects.
- Keep the pale blue background behind the expertise and project cards. Use a single section gap between them. Return to white for the research section after the projects. Centre the [Research and Innovations](research-impact.md) heading above two equal-height columns of text and a dark blue 3D topic sphere. Keep labels upright and let readers browse all 19 topics with a list, rotate the view or open a related topic. Centre the three figures and blue Google Scholar link below both columns. Direct readers to Google Scholar for the full publication list.
- Centre Featured Projects on its own line, aligned with How I Apply AI and Research and Innovations. Align the tab row below the heading with the left edge of the project cards. Use the full card width on phones. Show MediTalk, BankAssist AI, Smart Menu and Multi-Agent Smart Travel Planner by default. Start BankAssist AI in Mobile mode at every viewport width. Keep the selected example when switching to Desktop or back, and keep the gallery height stable as examples advance. Label the data as synthetic. Provide controls for pause, selection and enlargement. Show robotics navigation, seagrass segmentation, atmospheric correction, Digital Health and Efficient Model for Navigation in that order under Machine Learning. Show the [portfolio](ai-assisted-development.md) in the third tab, AI-Assisted Development. Keep its screenshot and workflow controls separate from the category tabs. Show each project once.
- Use one white card per project on a pale blue background. Leave a clear gap between cards. Keep the figure, introduction and technical summary together. The lightly tinted summary spans both columns inside the card.
- In each desktop project row, place the complete visual on the left at roughly 40–48% of the card width and the introduction and any project link on the right. Keep the application headings with their introductions. Place the Machine Learning headings above both columns so the long navigation title has room. When a Machine Learning detail link is absent, align the final paragraph with the bottom of the figure on desktop. Keep the figure enlargement control and omit the link row. Give the third paragraph and any project link the full width on tablets. On phones, place the image above the introduction. Preserve important labels and comparisons.
- For [MediTalk](meditalk-highlights.md), follow the project name with a descriptive subtitle, two short paragraphs and the project link. Give its technology list and four groups of technical points the full width below the overview. Keep them visible without expanding a panel. Use four columns on wide screens, two on tablets and one on phones.
- Follow Research and Innovations immediately with the Get in touch footer. Keep career history on LinkedIn and omit the CV slot.

## Visual and interaction review

Start with a white or warm-white background, dark navy or slate text and a restrained blue accent. Use a readable line length, consistent spacing and clear heading levels. Keep the hero focused on the owner. Let visitors reach the rest of the page by scrolling naturally.

Give keyboard focus a visible treatment. Account for the sticky header when navigating to anchors. Provide descriptive alternatives for informative images. Honour reduced-motion preferences and keep content readable without animation.

Before building the full page, inspect separate desktop and phone previews of the first viewport, a representative project row and mobile navigation. Record what changed after inspection. Recheck the resulting site using the [acceptance criteria](acceptance-criteria.md).

## Prototype review, 13 December 2026

The initial scope was the header, hero and one MediTalk row. Chrome 158 captured 1440 × 900 and 390 × 844 views with a real portrait, project diagram and mobile menu. The local evidence is in `review/prototype/`. The main call to action and profiles were visible at both sizes. The 45% desktop figure stacked above the copy on the phone. Escape closed the mobile menu.

The first pass crowded the letters in the name and let the dotted surface run under the mobile location. Loosen display tracking, fade the pattern before the copy and retain a still background. The architecture diagram needs an enlargement control with keyboard access. Keep DM Sans, navy headings, a blue action and a pale background behind the portrait for the full candidate.

## Owner revision, 13 December 2026

The owner requested a text-only introduction. The original prototype records the starting point. The current page uses a centred name, a separate degree line, a static list of roles, an MZ monogram and a matching share card. The first phone layout aligned the role separators but left the two lines visually off-centre. Let each pair centre independently. The one-line tablet and desktop lists and two-line phone lists now fit their viewports. See the [new review screenshots](acceptance-report.md).
