# Phase 8A — consolidated final owner review

PR #94 remains draft/unmerged. Phase 7 production baseline e47fee84dceeeddb9212f4cc9d570be0e5a18309. Phase 8B requires separate explicit owner acceptance. No changes to production root pages, assets, scripts or deployment settings.

## Controlling visual proposals
- `phase8a-photographic/index.html` — review gallery
- `phase8a-photographic/homepage.html` — owner-approved Alternative A promoted exactly; accepted language only elsewhere on homepage
- `phase8a-photographic/professional-hub.html` — existing hub with discreet imagery clarification
- `phase8a-photographic/team.html` — directory with approved telehealth language and discreet imagery clarification
- `phase8a-photographic/founder.html`, `jasmine.html`, `profile-comparison.html` — coordinated substantive profiles and comparison

## Evidence
The photographic workflow captures full page and viewport comparisons against production at 1440, 768, 390 px, section details and paired profiles; checks all five pages at 1440, 1280, 768, 390 and 320 px. Added actual adjacent section capture and full Jasmine section capture, exact Alternative A markup/founder checks, rendered aspect ratio/focal point checks and copy checks. Review the artifact tied to the final candidate commit; no claim of success until the run completes.

## Controlling records
- `stonebridge-owner-design-requirements.md`
- `phase8a-content-preservation.md`
- `phase8a-photography-inventory.md`
- `phase8a-design-system.md`, `phase8a-sitewide-audit.md`

## Approval boundary
Alternative A and the discreet imagery language are approved. Other overall design acceptance remains pending. Earlier portrait studies and earlier design folders remain historical evidence only. No new alternatives, broad redesign, scheduling reconciliation or marketing. All Phase 8B/8C content, accessibility, SEO and production validation gates remain.

## Historical portrait regression baseline correction
The historical A/B comparison uses the byte-for-byte homepage fixture from commit 0dfac6aab636efdff2df74f816e85da8026de058 (Git blob b7c5a5a355b64da7435a1b795ab7fc59376da84e), served only through Playwright interception. Its unrelated markup, founder geometry, portrait ratio, original image dimensions, compact section height, overflow, image, browser error and axe assertions are unchanged. The controlling homepage must equal archived Alternative A with exactly the three owner-approved copy substitutions (hero introduction, removed inline note, footer clarification). No approved design files are modified by this correction. The separate photographic workflow remains the controlling five-page visual validation.

## Five-page visual composition audit (December 9, 2026)
Reference: completed photographic evidence at b509c905, desktop/tablet/mobile captures. Homepage closing: disconnected columns and stacked actions; center headline and actions, organize existing supporting information and disclosure below. Directory: same excessive intrinsic portrait height previously fixed on home; constrain to 4:5, align copy and original botanical context, adjust inquiry grid. Hub: uneven visual-to-ledger relationship and inquiry columns; align photographic groups, tighten captions and inquiry spacing; retain rates and all safeguards. Founder: excessive left-rail gaps in continuing-care and training content, broad scope strip and closing; constrain editorial grids, stack at narrower tablet, align closing. Jasmine: comparable rail gaps and disconnected closing; same profile grid and responsive rules, no biography compression. CSS scoped to controlling pages only; accepted homepage Alternative A, founder band, profile hierarchy, original assets and navigation untouched. New photographic workflow captures affected sections and validates action alignment, disclosure and directory aspect ratio. Compare baseline and candidate actual browser evidence; technical success is not aesthetic acceptance.

## Final content and usability refinement
Same profile architecture with four restrained disclosure groups; essential clinical content and decision pathways initially visible, original images and detailed substantive content available. Directory and Hub only narrowly condensed; homepage unchanged. Evidence workflow adds before/after actual browser captures, expanded profile captures and reading-comparison.json (default page heights and main word counts, expanded total words and additional words). Before fixtures originate at a1da9521446678f29350cbe28f59387a2e679c84. Final aesthetic acceptance remains owner-controlled; no Phase 8B authorization.

## Structural consolidation review
Six founder sections and five Jasmine sections, shared clinical/practical/background compositions, visible book presentation, original photography and compact closing. No independent clinical methods band or scope strip. The browser workflow includes the preceding candidate as exact fixtures, captures actual full-page comparisons at 1440/768/390, and writes structure-comparison.json with default/expanded heights, visible/expandable words, major sections, and viewport equivalents (900px test viewport). Final owner acceptance remains pending. PR #94 draft/unmerged.

## Clinician editorial comparison
Refined internal hierarchy without changing accepted structure, hero, book/closing layouts or other proposals. Evidence includes editorial-before and editorial-expanded captures, section-level expanded captures, and editorial-comparison.json; compare at 1440, 768, 390 and test 1280/320. Prior reference c38bf316a71ad902ba29c78cf22cb4ba6618a669. Owner review remains pending; PR #94 draft/unmerged.

## Editorial validation — targeted tablet correction
Workflow 48343051730 at 7dba6000 failed for Jasmine at 768px: default 3721px vs 3618px pre-consolidation (48930374) and 3589px preceding editorial baseline (c38bf316). Both fixtures exactly match their pinned commits. This is a measured scrolling regression (+103px / +132px), not an outdated assertion. Tablet background was stacking text and the natural-proportion image; constrain only Jasmine's background composition at 740–850px to a balanced two-column grid. No markup, body font, content, portrait, disclosure, book, closing or other page change. Preserve the existing strict height assertion at all widths; add an explicit Jasmine 768px check against the preceding baseline and two-column geometry. Final evidence must be measured by the new photographic run; no Phase 8B or merge authorized.

The first tablet correction at f4c071fa measured Jasmine at 3383px at 768px (vs 3618/3589), satisfying both strict thresholds. The same run (48373151461) then reached the 390px case and identified another true regression: 5182px vs pre-consolidation 5103px and preceding editorial baseline 4888px. Apply a narrowly scoped Jasmine mobile rhythm correction (max-width 700px): tighten redundant padding/margins, omit only the two nonessential practical category eyebrows where the immediately adjacent headings already carry the hierarchy. All body text sizes, focus and section titles, status, disclosure hit areas, image assets and dimensions, actions, substantive content and original markup remain. No other profiles or pages altered. Do not relax the existing structural height or preservation assertions. Verify all widths including 320px.

## Final coordinated clinician profiles
The founder creative study is now controlling; Jasmine companion uses the same editorial family. Owner-approved creative direction supersedes old internal profile layout contracts, not information or safety requirements. The historical photographic workflow continues testing archived pre-creative profiles with its original assertions; its scope note distinguishes historical profile screenshots from the three unchanged controlling pages. The dedicated coordinated profile workflow captures both current controlling profiles and archived references at 1440, 768 and 390px, checks 320px too, collapsed and expanded, and captures side-by-side comparison. Current page heights are reported independently of the old architectural height targets. No production changes, no Phase 8B, final owner acceptance pending.
