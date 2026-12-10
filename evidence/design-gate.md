# Design skill report

GATE: OPEN 43 (rounds used up). No waivers used.

This checker assumes a full-screen marketing site. The requested deliverable is an application workbench. Its grid, headers, repeated schema inputs, compact footer and useful simultaneous panels intentionally depart from that recipe. These are not hidden or counted as a passing gate. Two contrast findings in this snapshot were subsequently corrected and independently checked with axe.

## 1440px

- **FAIL hero-fill** — main#main > div.demo-banner: the next section shows on the first screen: it starts at 230px on a 900px screen (the hero ends at 201px)
- **FAIL flush** — main#main > div.heading-row > div > p.subtitle: its last line sits 2px above the rule on top of div.demo-banner
- **FAIL flush** — div.work-grid > section.config-panel > div.config-body > p.run-note: its last line sits -772px above the rule on top of section.output-panel
- **FAIL scroll-reveal** — main#main > div.workbench-note > a: starts "color" (0.2 s) the moment it is scrolled into view (an IntersectionObserver)
- **FAIL scroll-reveal** — div.main-shell > footer.footer > nav > a:nth-of-type(1): starts "color" (0.2 s) the moment it is scrolled into view (an IntersectionObserver)
- **FAIL scroll-reveal** — div.main-shell > footer.footer > nav > a:nth-of-type(2): starts "color" (0.2 s) the moment it is scrolled into view (an IntersectionObserver)
- **FAIL scroll-reveal** — div.main-shell > footer.footer > nav > a:nth-of-type(3): starts "color" (0.2 s) the moment it is scrolled into view (an IntersectionObserver)
- **FAIL button-styles** — main#main > section.template-strip > div.template-options > button:nth-of-type(4): one button style (soft, fill #fcfdfb, outline #d8ded4) in 2 heights: 35, 70px ("04 Documentation Clean, readable Markdow" 70px, "Get API code" 35px)
- **FAIL copy-headings** — section.output-panel > div.code-surface.empty > div.output-empty > h2: "A place for the useful parts." names no product, part, place or section (2 headings like it; at most one brand line per page) (and 1 more like it: "A useful starting point.")
- **FAIL off-grid** — main#main > div.workbench-note > span: left edge at 287px, 22px off the page margin at 265px (9 elements, like p)
- **FAIL contrast** — aside.sidebar > div.sidebar-bottom > div.safety-card > p: body text over a effect reads at 4.5:1 at its worst tenth (needs 4.5:1)
- **FAIL text-contrast** — main#main > div.demo-banner > div:nth-of-type(2) > span: a caption, label or muted line in #63745a on #edf3e8 reads 4.45:1 (needs 4.5:1)
- **FAIL text-contrast** — section.output-panel > div.code-surface.empty > div.output-empty > p: a caption, label or muted line in #54654b on #1a2320 reads 2.56:1 (needs 4.5:1)
- **FAIL field-label** — div.schema-fields:nth-of-type(6) > div.schema-row:nth-of-type(2) > div.schema-field-name > input: a input[type=text] without a label you can see: only an aria-label names it
- **FAIL field-label** — div.config-body:nth-of-type(2) > div.schema-fields:nth-of-type(6) > div.schema-row:nth-of-type(2) > select: a select[type=select-one] without a label you can see: only an aria-label names it
- **FAIL field-label** — div.schema-fields:nth-of-type(6) > div.schema-row:nth-of-type(3) > div.schema-field-name > input: a input[type=text] without a label you can see: only an aria-label names it
- **FAIL field-label** — div.config-body:nth-of-type(2) > div.schema-fields:nth-of-type(6) > div.schema-row:nth-of-type(3) > select: a select[type=select-one] without a label you can see: only an aria-label names it
- **FAIL field-label** — div.schema-fields:nth-of-type(6) > div.schema-row:nth-of-type(4) > div.schema-field-name > input: a input[type=text] without a label you can see: only an aria-label names it
- **FAIL field-label** — div.config-body:nth-of-type(2) > div.schema-fields:nth-of-type(6) > div.schema-row:nth-of-type(4) > select: a select[type=select-one] without a label you can see: only an aria-label names it
- **WARN flush** — main#main > div.demo-banner > div:nth-of-type(2) > strong: its first line sits 15px under the top edge of div.demo-banner, where the ground changes
- **WARN flush** — main#main > div.demo-banner > div.demo-banner-icon: its last line sits 16px above the lower edge of div.demo-banner, where the ground changes to section.config-panel
- **WARN flush** — div.work-grid > section.config-panel > div.panel-heading > span:nth-of-type(1): its first line sits 19px under the top edge of section.config-panel, where the ground changes
- **WARN flush** — div.work-grid > section.output-panel > div.output-bottom > span: its last line sits 17px above the lower edge of section.output-panel, where the ground changes to section.template-strip
- **WARN copy-buttons** — div.app-shell > aside.sidebar > button.workspace: "P Personal workspace Demo workspace" does not start with a verb (book, buy, try, start, get, see...) (and 1 more like it: "04 Documentation Clean, ")
- **WARN copy-actions** — (the page): the main action "Run demo extraction" does not read word for word the same in the nav or hero and the closing section
- **WARN centre-axis** — div.schema-fields > div.schema-row:nth-of-type(2) > div.schema-field-name > span: centred text 169px left of the middle of its column (303px against 472px)
- **WARN centre-axis** — div.schema-fields > div.schema-row:nth-of-type(3) > div.schema-field-name > span: centred text 169px left of the middle of its column (303px against 472px)
- **WARN centre-axis** — div.schema-fields > div.schema-row:nth-of-type(4) > div.schema-field-name > span: centred text 169px left of the middle of its column (303px against 472px)
- **WARN centre-axis** — div.schema-fields > div.schema-row:nth-of-type(5) > div.schema-field-name > span: centred text 169px left of the middle of its column (303px against 472px)
- **WARN section-gaps** — main#main > div.work-grid > section.config-panel / main#main > div.work-grid > section.output-panel: the sections overlap by 753px
- **WARN nav-family** — div.app-shell > aside.sidebar: the nav's links and actions use 2 type families (Inter, IBM Plex Mono)
- **WARN stranded-action** — main#main > div.heading-row > button.secondary.api-button: stands 618px across from the nearest text of its block ("Web data, with structure.") (and 1 more like it: "04 Documentation Clean, ")
- **WARN one-screen** — main#main > div.work-grid > section.config-panel: 2 sections are shorter than the screen, so the next one's heading or picture shows with them: "Configure extraction 01 — INPUT Source U" is 789px of the 900px under the nav, and "A place for the useful parts." shows below it ("A place for the usef")
- **WARN moment-none** — (the page): a software page (--type) deals no moment: every kind carries one, two on a long page (moments.md)
- **WARN share-meta** — head: the head lacks theme-color: a shared link shows no picture or title of its own
- **FAIL hero-screen** — main#main > div.heading-row: the hero ends at 201px on a 900px screen, 699px above the fold: it ends at the fold, 1px either way (SR-1)
- **FAIL hero-screen** — main#main > div.demo-banner: 670px of the next section shows on the first screen (from 230px on a 900px screen): nothing below the hero shows at load (SR-1)
- **FAIL section-height** — main#main > div.workbench-note: the section is 15px tall (0 screens), 885px short of one screen (900px): every section after the hero is one screen or two, 2px either way (SR-2)
- **FAIL section-height** — div.app-shell > div.main-shell > footer.footer: the section is 53px tall (0.1 screens), 847px short of one screen (900px): every section after the hero is one screen or two, 2px either way (SR-2)
- **FAIL section-height** — main#main > div.demo-banner: the section is 62px tall (0.1 screens), 839px short of one screen (900px): every section after the hero is one screen or two, 2px either way (and 2 more like it: "LESS SETUP. MORE SIGNAL.", "Configure extraction01 —") (SR-2)
- **FAIL section-height** — div.app-shell > div.main-shell > footer.footer: the section starts at 1291px, 391px below the screen grid (1 x 900px): sections start on whole screens (SR-2)
- **FAIL section-height** — main#main > div.workbench-note: the section starts at 1251px, 351px below the screen grid (1 x 900px): sections start on whole screens (SR-2)
- **FAIL section-height** — main#main > div.work-grid: the section starts at 314px, 314px below the screen grid (0 x 900px): sections start on whole screens (and 3 more like it: "LESS SETUP. MORE SIGNAL.", "A real workbench. A read", "THE EXTRACTION WORKBENCH") (SR-2)
- **FAIL section-height** — main#main > section.template-strip: the section's content does not fit it: its lowest content ends 95px below its top, past 23px (the section less 72px of bottom padding) (SR-2)
- **FAIL section-height** — main#main > div.workbench-note: the section's content does not fit it: its lowest content ends 14px below its top, past -57px (the section less 72px of bottom padding) (and 3 more like it: "Configure extraction01 —", "A real workbench. A read", "Considered extraction.Te") (SR-2)
- **FAIL section-air** — main#main > section.template-strip / main#main > div.workbench-note: 24px of air between the content of these two sections: 128-480px (64-600px WARN) (every gap out of the band at 1440px, top to bottom: 58px after "A real workbench. A ", 69px after "Configure extraction", 24px after "LESS SETUP. MORE SIG") (SR-3)
- **FAIL section-air** — main#main > div.demo-banner / main#main > div.work-grid: 58px of air between the content of these two sections: 128-480px (64-600px WARN) (SR-3)
- **WARN section-air** — main#main > div.work-grid / main#main > section.template-strip: 69px of air between the content of these two sections: 128-480px (64-600px WARN) (SR-3)
- **WARN section-air** — main#main > div.demo-banner: the content fills 50.8% of the section's height (31 of 62px): 55% or more (40% WARN) (SR-3)
- **FAIL one-section** — main#main > div.heading-row > div > h1: the screen at scroll 0px (stride 0) shows 95px of section 1 and the heading of section 1 whole and the content of 3 sections, over 24px each beside section 3: a screen shows one section (another may peek 8px, 24px WARN) (SR-4)
- **FAIL one-section** — main#main > div.heading-row > div > h1: the screen at scroll 106px (the top of section 1) shows 95px of section 1 and the heading of section 1 whole and the content of 3 sections, over 24px each beside section 3: a screen shows one section (another may peek 8px, 24px WARN) (SR-4)
- **FAIL one-section** — h2#template-heading: the screen at scroll 314px (the top of section 3) shows 81px of section 4 and the heading of section 4 whole and the content of 2 sections, over 24px each beside section 3: a screen shows one section (another may peek 8px, 24px WARN) (and 1 more like it: scroll 230px) (SR-4)
- **FAIL one-section** — main#main > div.heading-row: a <div> sits directly in <main>: every part of <main> is a <section> (SR-4)
- **FAIL one-section** — main#main > div.demo-banner: a <div> sits directly in <main>: every part of <main> is a <section> (SR-4)
- **FAIL one-section** — main#main > div.work-grid: a <div> sits directly in <main>: every part of <main> is a <section> (and 1 more like it: "Built for the public web") (SR-4)
- **FAIL one-heading** — h2#template-heading: headings of two sections show whole on one screen at 3 of 9 scroll positions (33.3%; at scroll 300, 350, 400px), here with "A place for the useful parts.": at most 3% on a desktop (SR-5)
- **FAIL container-edges** — main#main > div.demo-banner: the content of section 2 runs 324px from the left and 54px from the right (read from its outermost blocks: no .wrap): the page's container starts at 265px; 324 and 54px are not one margin; the margin is 64-120px at 1440px (one container, equal margins, 2px either way) (SR-6)
- **FAIL container-edges** — div.app-shell > div.main-shell > header.topbar: the nav's content runs 298px from the left and 37px from the right (read from its outermost blocks: no .wrap): the page's container starts at 265px; 298 and 37px are not one margin; the margin is 64-120px at 1440px (one container, equal margins, 2px either way) (and 5 more like it: "THE EXTRACTION WORKBENCH", "Configure extraction01 —", "LESS SETUP. MORE SIGNAL.") (SR-6)
- **FAIL container-edges** — a.skip: a <a> at the top of the page, outside header.nav, main, footer.closing and nav.actionbar (SR-6)
- **FAIL container-edges** — div.app-shell: a <div> at the top of the page, outside header.nav, main, footer.closing and nav.actionbar (and 6 more like it: "THE EXTRACTION WORKBENCH", "A real workbench. A read", "Configure extraction01 —") (SR-6)
- **FAIL container-edges** — main#main > div.demo-banner > div.demo-banner-icon: a box runs 282-312px, outside the container lines of section 2 at 324-1386px: full width is for background layers and grounds only (SR-6)
- **FAIL container-edges** — section.output-panel > div.code-surface.empty > div.output-empty > h2: the h2 starts 740px right of the container's left: every h1 and h2 starts on it, 2px either way (SR-6)
- **FAIL container-edges** — div.work-grid > section.output-panel > div.checks > p: 1 text block starts on a left line at x 842, 577px from the container's left: text starts on the container's left, or on one split line (x 749, 846, 943) (and 1 more like it: x 287) (SR-6)
- **FAIL container-edges** — main#main > div.work-grid > section.output-panel: a box over half the container wide runs 824-1403px, not on the container's lines at 265-1403px (SR-6)
- **FAIL row-lines** — main#main > div.work-grid > section.output-panel > div.metadata: a row of 4 items: its first item starts at 840px, the container's left line at 265px; its last item ends at 1387px, the container's right line at 1403px (2px either way) (SR-7)
## 390px

- **FAIL hero-fill** — main#main > div.demo-banner: the next section shows on the first screen: it starts at 304px on a 844px screen (the hero ends at 281px)
- **FAIL flush** — main#main > div.heading-row > div > p.subtitle: its last line sits 2px above the rule on top of div.demo-banner
- **FAIL no-visual** — main#main > div.work-grid > section.config-panel: no picture, effect or mock in this section; a feature section needs a visual
- **FAIL no-visual** — main#main > div.work-grid > section.output-panel: no picture, effect or mock in this section; a feature section needs a visual
- **FAIL text-only** — main#main > section.template-strip: the closing section is only text: no picture, icon, mock or effect in it
- **FAIL button-styles** — main#main > section.template-strip > div.template-options > button:nth-of-type(4): one button style (soft, fill #fcfdfb, outline #d8ded4) in 2 heights: 36, 83px ("04 Documentation Clean, readable Markdow" 83px, "Get API code" 36px)
- **FAIL off-grid** — div.main-shell > header.topbar > div.breadcrumb > span.slash:nth-of-type(1): left edge at 44px, 24px off the page margin at 20px (11 elements, like div.eyebrow)
- **FAIL off-grid** — main#main > div.workbench-note > span: left edge at 44px, 24px off the page margin at 20px (11 elements, like span:nth-of-type(1))
- **FAIL text-contrast** — main#main > div.demo-banner > div:nth-of-type(2) > span: a caption, label or muted line in #63745a on #edf3e8 reads 4.45:1 (needs 4.5:1)
- **FAIL text-contrast** — section.output-panel > div.code-surface.empty > div.output-empty > p: a caption, label or muted line in #54654b on #1a2320 reads 2.56:1 (needs 4.5:1)
- **WARN flush** — main#main > div.demo-banner > div:nth-of-type(2) > strong: its first line sits 14px under the top edge of div.demo-banner, where the ground changes
- **WARN flush** — main#main > div.demo-banner > div:nth-of-type(2) > span: its last line sits 15px above the lower edge of div.demo-banner, where the ground changes to section.config-panel
- **WARN flush** — div.work-grid > section.config-panel > div.panel-heading > span:nth-of-type(1): its first line sits 19px under the top edge of section.config-panel, where the ground changes
- **WARN flush** — div.work-grid > section.output-panel > div.panel-heading > span:nth-of-type(1): its first line sits 19px under the top edge of section.output-panel, where the ground changes
- **WARN tap-size** — div.app-shell > aside.sidebar > a.brand: a 119x26px tap target: under the 44px a phone needs
- **WARN tap-size** — main#main > div.heading-row > button.secondary.api-button: a 44x36px tap target: under the 44px a phone needs
- **WARN tap-size** — input#target-url: a 231x39px tap target: under the 44px a phone needs
- **WARN tap-size** — section.config-panel > div.config-body > div.schema-fields > button.add-field: a 314x35px tap target: under the 44px a phone needs
- **WARN tap-size** — section.config-panel > div.config-body > div.option-row > button.switch.on: a 32x19px tap target: under the 44px a phone needs
- **WARN tap-size** — section.config-panel > div.config-body > label.attestation > input: a 316x31px tap target: under the 44px a phone needs
- **WARN section-gaps** — main#main > div.heading-row / main#main > div.demo-banner: 39px between these sections, -33% against the median 58px of gaps at a change of ground
- **WARN button-contrast** — div.config-body > div.schema-heading > div.schema-switch > button.chosen: the button "Visual" (#ffffff) stands only 1.04:1 off the ground around it: it reads as part of the ground, or as switched off
