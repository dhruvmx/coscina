# Independent evidence review, pass 1

Perceived idea: Coscina is a quiet precision instrument that filters the public web into useful structured data, leaving the noise behind.

Reviewed all supplied home, docs and 404 PNGs (including hover, focus, reduced motion and navigation frames), their report.json files, and audit-pass1.txt. No application source, site browsing or design notes used. Scores start at 6; this is an evidence-based jury estimate.

| Criterion | Score | Earned points and limits |
|---|---:|---|
| Design | 7.2 | `home/d-01-hero.png`: confident two-line display type, restrained silver palette, generous negative space and a carefully rendered filter plate make a strong static composition. `home/d-03-scroll.png` carries the typographic hierarchy through the closing statement. `docs/d-01` through `d-03` are comparatively undifferentiated text sections; `404/d-01` is orderly but minimal. `docs/h-01` and `404/h-01` lose craft points for text-color-only hovers. |
| Usability | 7.0 | Hero copy and CTA orient quickly; `home/m-01` has a deliberately stacked composition. All reports show 60 fps, no mobile overflow, skip link first, visible sampled focus and complete reduced-motion content. However, `home/d-02` has the floating command pill obscuring the template row; `home/m-01` places it over the output badge. Home has one serious accessible-name violation; several mobile targets are below 24 px. |
| Creativity | 7.0 | The perforated filtering instrument, `public.web` input and `structured.json` output in `home/d-01` make the extraction metaphor legible; `404/d-01` continues the signal/noise voice. It remains a familiar dark developer-product composition. The supplied frames do not establish a distinctive transformation from actual source content to named output values, so the concept earns 7 rather than 8. |
| Content | 7.5 | `docs/d-01` to `d-03` explain actual schema types, parser precedence, demo limitations, live extraction limits, API statuses and saved recipes; the example is concrete. `home/d-03` makes specific policy commitments. Strong substance, but the documentation reads as dense prose rather than a guided, demonstrated task; no completed extraction result is supplied in this evidence. |

**Weighted overall: 7.13/10** = 0.4(7.2) + 0.3(7.0) + 0.2(7.0) + 0.1(7.5). Credible Honorable Mention territory; not yet an 8-level execution.

| Developer area | Score | Evidence |
|---|---:|---|
| Semantics/SEO | 7 | Audit: 0 FAIL; distinct home/docs/404 titles in reports. Audit warns the server 404 has no H1 while `404.desktop.h1` contains `All noise. No signal.`: the heading appears after JavaScript, a server-rendering/SEO risk. |
| Animations/Transitions | 7 | `d-90-a/b/c` on all pages shows a branded intermediary and progressive destination reveal; sampled scrolling is 60 fps. `home/h-03` rotates the CTA arrow and moves the button. `docs/h-01` and `404/h-01` visibly only recolor text/underline, matching both `hover.colorOnly` entries. Stills cannot establish motion feel. |
| Accessibility | 7 | All `keyboard` reports have skipLinkFirst true, no invisible/no-visible-focus stops, no trap; `k-*` frames visibly outline targets. All `reduced` reports show hiddenText 0 and moving false. `home.a11y.serious: 1`: visible button text is absent from the accessible name on `button[aria-label="Scroll to extraction studio"]`. Contrast flags are review leads, not proven failures. |
| WPO | 8 | Throttled mobile LCP: home 1052 ms, docs 960 ms, 404 2004 ms; CLS 0 throughout; no loaders; 60 fps sampled mobile scroll. Audit heaviest page about 357 KB and JS 291 KB gzipped, within the rubric. Home continuous motion explains unsettled mobile capture; it does not conceal readable content. |
| Responsive | 7 | `m-*` frames are composed, not squashed, with no mobile overflow. Home desktop reports overflow from `div.instrument-orbit.orbit-two`. Mobile smallTargets include home redaction toggle 34x21/policy 94x11, docs links 112x16 and 97x16, and 404 return link 179x21. |
| Markup/Meta-data | 8 | Audit has 0 FAIL across six crawled pages; reports have named controls and distinct titles. No additional metadata defect is established by the supplied audit. |

Ranked fixes, highest likely score gain first:

1. **Stop the command pill covering the interface.** `home/d-02` obscures the template row; `home/m-01` obscures the output badge and `m-02` crosses the result area. Give it reserved toolbar space once the workbench is reached; on phones reserve its bottom inset. Re-capture the same positions to prove all underlying labels stay readable.
2. **Close the interaction/accessibility gaps.** Fix the home CTA name so it includes its visible text (or remove the redundant aria-label). For `docs/h-01` and `404/h-01`, use the existing workbench arrow motion/underline travel rather than only color. Expand every reported small target to at least 24 px, ideally 44 px for isolated phone controls. These are specific blockers to 8s in usability, motion and accessibility.
3. **Make the existing distillation metaphor demonstrate something specific.** In `home/d-01` / `m-01`, let an identifiable source fragment become matching named fields in the output badge/plate, then echo those values in a completed workbench sample. Preserve the current quiet instrument and composition. This would earn originality and content points through the actual extraction subject rather than more decoration.
4. **Give docs clearer reading rhythm.** `docs/d-02` / `m-02` stack similarly weighted paragraphs. Add concise section navigation, turn API statuses into a compact table, and place the request example beside the request-contract section. Keep the existing typography but distinguish procedure, reference and example visually.
5. **Contain the decorative orbit and render the 404 heading on the server.** Resolve `home.desktop.offenders` without clipping the plate or introducing a scrollable canvas. Ensure the raw missing-route HTML includes the visible H1; rerun the audit to remove that warning. Em/en dash warnings alone are not a visual-quality defect.
