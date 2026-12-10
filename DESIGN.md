# Coscina / Signal aperture

## Context and goals

Complete replacement of the warm green dashboard, requested 10 December 2026. The brief explicitly calls for black/grey, glassmorphism, Dynamic Island interaction and ambitious motion. The visitor should recognise a public-web extraction product immediately, then use its actual working demo. Next.js stays because its server routes, auth and database integration already work.

Assumptions: brand name and functionality stay; no testimonials or metrics are invented. Abstract geometry is original procedural artwork, not a product screenshot. Google OAuth and model credentials retain the earlier documented handoff status. Existing permission to build and deploy this app applies to the redesign.

## Three territories

| Concept            | Anchor / signature / emotion / screenshot                                                                                                                                                                          | Originality | Fit | Feasibility | Portability (low wins) |
| ------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ----------- | --- | ----------- | ---------------------- |
| Signal aperture    | Coscina's sieve etymology. Smoked-glass strata separate source fragments into fields; a status island opens like the aperture. Precise and magnetic. A huge typographic statement beside a suspended silver sieve. | 5           | 5   | 5           | 2                      |
| Source observatory | Public pages as distant sources. An orbital instrument selects a source. Investigative. An orbital map behind the URL field.                                                                                       | 4           | 4   | 4           | 4                      |
| Data score         | Schemas act like a score. Columns resolve into measured text, with an island as conductor. Rhythmic. Giant brackets wrapping live code.                                                                            | 4           | 5   | 4           | 3                      |

Pick Signal aperture: it gives the glass material a reason to exist and connects the hero, execution status, output and footer to extraction.

## Concept card

Idea: The web has layers. Keep the useful ones.
Metaphor: A precision sieve made of smoked optical glass.
Signature: A live Dynamic Island expands from a compact status pill into extraction details; the hero's layered sieve opens with the same settling motion.
Emotion: Quiet confidence, weight and depth in the first three seconds.
Motion verb: Separate, then settle.
Screenshot: Large off-white type at left, floating silver glass layers at right, a black status island above, and the real workbench emerging below.

## Design tokens and foundations

| Role           | Value                         |
| -------------- | ----------------------------- |
| Ground         | #08090B                       |
| Raised surface | #111317                       |
| Glass          | rgba(24,27,32,.64), blur 24px |
| Ink            | #F1F2F4                       |
| Muted          | #A3A6AE                       |
| Line           | rgba(255,255,255,.13)         |
| Accent         | #D5D7DD, monochrome silver    |

Plus Jakarta Sans variable serves display and interface; JetBrains Mono serves code. Display 72–116px on desktop / 56–74px on mobile, negative tracking .07em, leading 1.02. Body 16–18px/1.55; UI 12–14px. No small 7–9px labels. Content width 1320px; desktop gutters 5vw, phone gutters 20px. Baseline spacing 8px. Glass surfaces use 24px corners, controls 12px; the island is a true capsule. Glass is reserved for the instrument, island and workbench, with opaque code and document reading surfaces.

## Composition

Hero, asymmetric poster:

```
brand        [ live status island ]       guide / sign in
Public web extraction
The web.                    source fragments
Distilled.                 [ silver glass sieve ]
one clear explanation           field fragments
[Open workbench] [See the flow]
                      scroll to extract
```

Workbench, single floating instrument:

```
Extraction studio           demo/live • API code
[ template tabs                                      ]
[ URL / prompt / schema | real output / format tabs   ]
[ privacy / attestation | metadata / source checks    ]
```

Policy, wide split statement:

```
Useful data.             three precise rules
A lighter footprint.    public / publisher / personal
```

Footer, typographic finale:

```
Keep the signal.                       [Open workbench]
coscina                               docs / legal
```

Phone: header has brand and account, island sits below the header and sticks near the top. The closed island steps aside when scrolling down and returns on scrolling up or extraction activity. Hero becomes a composed type / instrument stack; workbench tabs are a native horizontal strip and input/output stack with touch-sized controls. No interaction requires hover.

## Component-level rules

- Island: button at rest, expandable region with current source/mode/result metadata and workspace actions. Closed, expanded, busy, success and error states share one morphology. Escape closes it. Focus-visible ring remains visible; it does not trap focus like a modal. Status text is real request state, never fabricated percentages.
- Buttons: silver primary fill, ink-dark secondary, text shifts and arrow travels 3px on hover; active settles by 1px; disabled is visibly muted. Loading preserves dimensions. Errors remain next to the extraction controls.
- Glass panel: 1px luminous edge, restrained inset highlight, dark opaque fallback under no backdrop-filter support. Blur never supplies text contrast on its own.
- Code: opaque #0C0E11 surface, selectable monospace text, horizontal scrolling contained inside output. Long URLs and labels wrap or ellipsise without causing document overflow.
- Forms: visible labels, 44px primary touch controls, clear focus, required attestation, keyboard shortcuts preserved. Real parsers, export, saved recipes, snippets and auth remain wired.

## Motion and continuity

GSAP owns every animation clock. Lenis uses its ticker. One slow phase drives sieve float, separation and source/field particles. Pointer influence is small and additive. The phase pauses off-screen, when the document is hidden, under reduced motion, or when the visitor pauses ambient motion. No unrelated decorative wobble.

Intro: typography settles through masks, the glass strata separate, controls enter within 1.2 seconds. No fake loading screen. Island uses transform-only FLIP-style geometry between actual layouts, and content enters inside it. Routes close/open a smoked-glass aperture curtain in under .8 seconds. Primary hovers and press feedback are consistent. Reduced-motion mode is complete, static and immediately visible, with native scrolling.

Successful extraction continues the sieve idea inside the real workbench: returned field names resolve into a compact structure strip, and, when both ends are in view, field labels travel from their actual schema positions to the returned output positions. This is driven by the successful response, never a fabricated progress sequence. Mobile retains the readable field strip and actual island record counts. Documentation and 404 intentionally have no ambient motion, keeping reading and recovery calm.

The phone island reserves space when opened above the hero. Its successful-result expansion settles after 4.5 seconds; mobile extraction brings the actual output below the expanded status panel. Navigation uses a miniature perforated sieve with three resolving strata and a source-to-structure caption. The docs pair a genuine JSON-LD demo record with an explicit schema and the returned null for a missing rating.

## Accessibility acceptance criteria

Zero serious/critical axe violations; normal text ≥4.5:1 and large text ≥3:1 in every scene state. Skip link first, visible focus, modal focus trap/restore, island keyboard access and Escape, no horizontal overflow from 320px up. Reduced motion disables idle motion, smooth scroll and theatrical transitions. The ambient pause control is keyboard/touch accessible.

## Content standards

Concise, specific and honest. Explain actual structured/model modes and local fixtures. No invented clients, metrics or implied model capabilities. No repeated eyebrow pattern, decorative section numbers or fake terminal activity.

## Anti-patterns and migration

Remove the old sidebar, green palette, tiny metadata, compact flat cards, tilted logo and entire previous composition. Do not simply recolour the old UI. Do not blur every card, add purple glows, hide the cursor, block scroll or fake request progress. Existing API and compliance boundaries stay intact while the frontend hierarchy changes.

## QA checklist

Two production-build visual passes with fresh external critics. Inspect desktop, mobile, reduced-motion, focus, hover and transition frames. Run typecheck/lint/build, parser tests, browser flows and axe. Verify source/field flow, island states, pause control, metadata, auth/legal pages, 404, responsive overflow and export. Record performance and critic evidence under .shots. Remove the weakest accessory before final review.

## Reference and licence decisions

GSAP and Lenis documentation/current package licences were inspected; GSAP uses its Standard License (commercial web use, not an MIT claim), Lenis is MIT. The explicit request for monochrome and glass overrides the glass skill's blue default tokens and the Awwwards skill's generic-glass avoidance. React Bits supplied interaction inspiration only; no code copied. Paper Shaders and Awesome Design MD were considered, but this instrument is built from original SVG/CSS geometry without a shader dependency, avoiding unnecessary GPU cost. No new image or stock asset is required.

404 metadata follows the documented [Next.js global-not-found convention](https://nextjs.org/docs/app/api-reference/file-conventions/not-found); it reuses the designed recovery page and shared motion engine. The weakest accessory, the third decorative orbit, was removed in the final pass.

## Verification record

Four complete production-build visual passes covered home, documentation and 404 on desktop, throttled phone, reduced motion, keyboard focus, hover and route transitions. Every pass received a fresh independent evidence-only critic. Later compact-result and utility-type refinements received targeted interaction verification and new screenshots. All captured frames were inspected.

Final complete-pass results: no console/request errors, overflow, small targets, hidden reduced-motion content, serious/critical axe findings, invisible focus or missed/text-only primary hover treatments. Throttled phone LCP: home 1.220s, docs 1.112s, 404 .852s; CLS 0 / 0 / .004; scrolling 59–60fps. The current metadata audit is 0 FAIL / 0 WARN across six routes, about 360KB total with 292KB gzipped JS. Home's continuous ambient illustration explains its unsettled-frame measurement; there is no blocking loader.

47 parser/security tests and 10 desktop/mobile Playwright flows pass. Targeted checks verify the real 404, readable CTA hover, policy target size, scrolling island, reserved phone headline space and result auto-collapse. A timed transition filmstrip plus 113 transform samples document source, sieve curtain and destination continuity. Saved reports, independent critiques, screenshots and timing evidence live in `evidence/redesign/`.

The final fresh critic estimated **7.72/10** (Design 7.8, Usability 7.8, Creativity 7.4, Content 7.8). This is an independent model estimate, not an Awwwards award or prediction. The subjective 8/10 target was not reached. Its remaining recommendations are larger utility typography, less dense phone documentation, and a more distinctive source-to-output interaction beyond the hero. Technical checks pass; the remaining score reflects design judgment. The complete review is `evidence/redesign/critic-finish.md`.
