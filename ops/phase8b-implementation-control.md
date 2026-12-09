# Phase 8B implementation control

Phase 8A is CLOSED: owner acceptance explicitly granted in the current conversation; all twelve workflows successfully completed on pinned approved commit 7f9db98b10f825909b1678afaf3cd8cfe7f4ebc6. PR #94 remains draft/unmerged as approved design reference. Production main remains e47fee84dceeeddb9212f4cc9d570be0e5a18309. Phase 8B is authorized for preview implementation, NOT production release. Phase 8C explicit owner acceptance and production authorization required before merging/promoting. Phase 9 clinical reconciliation, Phase 10 professional marketing and later monitoring remain separate assignments.

## Verified Phase 8A runs
- Sitewide regression 48377467374
- Group availability 48377467108
- Portrait 48377467180
- Isolated design 48377467259
- Coordinated profiles 48377467186
- Refined editorial 48377467100
- Full-site browser 48377469386
- SEO 48377467013
- Photography-led 48377467376
- Careers 48377466999
- Zoom 48377467271 (attempt 2)
- Integrated acceptance 48377467147 (attempt 2)
All success. No further owner approval needed to implement.

## 33-file implementation inventory
| File | Classification | Current status |
|---|---|---|
| about.html | practice | pending sitewide integration and verification |
| academic-scholarly-review.html | professional | pending sitewide integration and verification |
| adolescent-therapy-illinois.html | specialized | pending sitewide integration and verification |
| adolescent-therapy.html | clinical | pending sitewide integration and verification |
| adult-therapy.html | clinical | pending sitewide integration and verification |
| assessment-report-support.html | professional | pending sitewide integration and verification |
| assessment.html | nonindexed | pending sitewide integration and verification |
| bcbs-therapy-illinois.html | specialized | pending sitewide integration and verification |
| careers.html | practice | pending sitewide integration and verification |
| contact.html | practice | pending sitewide integration and verification |
| couples-therapy.html | clinical | pending sitewide integration and verification |
| external-clinical-supervision.html | professional | pending sitewide integration and verification |
| family-therapy.html | clinical | pending sitewide integration and verification |
| fees-insurance.html | practice | pending sitewide integration and verification |
| fit-safety-check.html | retired | preserve routing and security |
| for-clinicians.html | approved | pending sitewide integration and verification |
| forensic.html | nonindexed | pending sitewide integration and verification |
| group-therapy.html | clinical | pending sitewide integration and verification |
| home-current.html | approved | pending sitewide integration and verification |
| index.html | alternate | pending sitewide integration and verification |
| individual-clinical-consultation.html | professional | pending sitewide integration and verification |
| individual-therapy.html | clinical | pending sitewide integration and verification |
| new-clients.html | practice | pending sitewide integration and verification |
| parent-support.html | clinical | pending sitewide integration and verification |
| portal.html | utility | pending sitewide integration and verification |
| privacy-information.html | practice | pending sitewide integration and verification |
| professional-education-speaking.html | professional | pending sitewide integration and verification |
| psychotherapy.html | redirect | preserve routing and security |
| services.html | clinical | pending sitewide integration and verification |
| team-founder.html | approved | pending sitewide integration and verification |
| team-jasmine-wilson.html | approved | pending sitewide integration and verification |
| team.html | approved | pending sitewide integration and verification |
| trauma-therapy-illinois.html | specialized | pending sitewide integration and verification |

## Checkpoint 1
Preserved source baseline and approved proposal branch. Shared production-intended grouped navigation module, semantic header template and scoped CSS extracted from approved photographic design. Next integrate into root routes with contextual CTA and existing functionality preservation; promote approved compositions without changing metadata, reconcile production substantive details, all 33 files accounted for. Do not treat foundation as completed page implementation. Review at desktop/tablet/mobile and test actual behavior. Avoid editing historical proposal files. No production deployment.

## Checkpoint 2 — first production-route integration
- about.html: grouped header installed; original main and footer verified byte-for-byte, contextual CTA preserved; full editorial implementation and validation still pending.
- contact.html: grouped header installed; original main and footer verified byte-for-byte, contextual CTA preserved; full editorial implementation and validation still pending.
- careers.html: grouped header installed; original main and footer verified byte-for-byte, contextual CTA preserved; full editorial implementation and validation still pending.
- portal.html: grouped header installed; original main and footer verified byte-for-byte, contextual CTA preserved; full editorial implementation and validation still pending.
- new-clients.html: grouped header installed; original main and footer verified byte-for-byte, contextual CTA preserved; full editorial implementation and validation still pending.
- couples-therapy.html: grouped header installed; original main and footer verified byte-for-byte, contextual CTA preserved; full editorial implementation and validation still pending.
- group-therapy.html: grouped header installed; original main and footer verified byte-for-byte, contextual CTA preserved; full editorial implementation and validation still pending.
- assessment-report-support.html: grouped header installed; original main and footer verified byte-for-byte, contextual CTA preserved; full editorial implementation and validation still pending.
Dedicated browser evidence checks four viewport widths, all dropdowns, keyboard Escape/focus return, founder-first links, contextual CTAs and header accessibility. Legacy tests may need architecture-aware selector updates; do not relax content, safety, availability, SEO, or actual keyboard contracts. Existing clinical copy, APIs, consultation form and pricing remain unchanged. No production authorization.

## Checkpoint 3 — regression diagnosis and architecture-aware correction
Initial e31dd120: 9/17 workflows passed; 8 failed. Six fail at shared 13-test source/VM regression (flat menu expectations, exact old script cache, inquiry CTA count now desktop+compact, VM mock selector). Integrated visual acceptance also reports npm failures; Careers browser timed out on obsolete flat menu selector. Added grouped navigation contract preserving all expected routes and founder-first order, both contextual CTAs, exact current cache, actual current-page indicator, cross-engine keyboard and geometry checks; legacy assertions retained for not-yet migrated pages. VM mock selector updated to match production sticky-header selector (behavior untouched). No content, price, or policy changes. New runs required; not yet certified.

## Checkpoint 4 — editorial clinical and information pages
- services.html: grouped navigation and editorial split photographic opening, responsive source preservation, full-page screenshot evidence required.
- adult-therapy.html: grouped navigation and editorial split photographic opening, responsive source preservation, full-page screenshot evidence required.
- adolescent-therapy.html: grouped navigation and editorial split photographic opening, responsive source preservation, full-page screenshot evidence required.
- individual-therapy.html: grouped navigation and editorial split photographic opening, responsive source preservation, full-page screenshot evidence required.
- family-therapy.html: grouped navigation and editorial split photographic opening, responsive source preservation, full-page screenshot evidence required.
- parent-support.html: grouped navigation and editorial split photographic opening, responsive source preservation, full-page screenshot evidence required.
- fees-insurance.html: grouped navigation and editorial split photographic opening, responsive source preservation, full-page screenshot evidence required.
- privacy-information.html: grouped navigation and editorial split photographic opening, responsive source preservation, full-page screenshot evidence required.
- assessment.html: grouped navigation and editorial split photographic opening, responsive source preservation, full-page screenshot evidence required.
- forensic.html: grouped navigation and editorial split photographic opening, responsive source preservation, full-page screenshot evidence required.
Clinical Services now has six approved homepage clinical photographs paired with corresponding service descriptions. Adult and adolescent pages use their respective approved context photographs; Individual Therapy links use the two matching photographs, Family Therapy uses its original family context image alongside focus text. All existing main markup preserved except additional decorative figures; exact original main text, clinical availability, pricing, metadata, canonical routes, footer content and safety statements unchanged. Shared editorial sheet opt-in, no impact on approved Phase 8A proposals. No claim of final visual acceptance until actual rendered QA. Current migration: 18 active routes have grouped navigation, 10 have editorial treatments; remaining representative promotions and other pages outstanding.

## Checkpoint 5 — remaining verified navigation regression findings
3377cb08: shared npm regression 150/150 passed and SEO passed; report support and direct-email browser harnesses timed out on old header selector after source tests passed. Updated both to verify desktop and compact mail CTA destinations and true aria-current location for professional subpages, without relaxing pricing, scope, visible manual email, keyboard, accessibility or no-JS safeguards. Updated integrated keyboard pathway and deterministic redirect readiness for new header, retain exact prior baseline checks. Actual Firefox 200% text-only zoom reported 1280px viewport overflow on New Clients (1342px) and Portal (1344px); Chromium full zoom passed all 33 tests. Header now has shrinkable tracks and wrapped nav controls for enlarged text; diagnostic captures actual overflow offenders and screenshots for any mandatory text-only failure. Await new proof, not declared fixed until tested.

## Checkpoint 6 — practice, group, and dedicated professional pages
Grouped navigation now integrated across 22 active production routes, all with editorial opt-in. First eight pages now coordinated, plus the four remaining dedicated professional services. Dedicated professional detail pages use existing approved photos as editorial context alongside scope ledgers; original primary room photograph and every substantive original statement, fee, inquiry, form, and safeguard retained. Group Lobby original program content and all program imagery intact. New Clients retains its appointment-first mobile order and crisis advisory; no screening reactivation. The three campaign pages and five approved representative designs plus alternate homepage are still to be integrated; 2 redirects are intentionally unchanged. Comprehensive new screenshot and test evidence required before final acceptance.

## Checkpoint 7 — campaign coordination and professional regression repair
f69304e0 verified report-support browser, shared regression, SEO and actual browser zoom/reflow passed. The four newly migrated professional detail pages exposed literal attribute-order source assertions and stale single-CTA browser selectors. Restore expected href adjacency (no destination or text change); check both contextual CTAs and parent-section aria-current location in the four browser suites. All substantive fee, scope, privacy, email and safety checks remain.
Three acquisition campaigns receive the coordinated cream/navy split photographic treatment while retaining deliberately minimal conversion headers, exact copy, links, attribution, metadata and form behavior. Campaign header exception is intentional to protect prior conversion requirements. 25 active files now have editorial coordination, six representative root files (five approved designs plus alternate home) remain. Two legacy redirects remain untouched. Fresh validation and actual screenshot inspection required.

## Checkpoint 8 — representative production-route promotion
Promote approved homepage (both identical root files), team, founder, Jasmine and professional hub to their canonical production-intended paths. Keep production metadata, canonical, structured data and indexing rules; normalize proposal-relative links and preserve grouped navigation with founder and professional-specific CTA destinations. Preserve original homepage recognition content through a disclosure, original Stonebridge perspective quotation, original request guidance; team deliberate-growth statement, clinician consent qualification and authentic portraits. Preserve all professional manual email subjects in visible service context and the original fee values, monthly timing and professional boundaries. Existing official seal retained where statically present. Existing script entrypoint continues sticky patient routing and core loading; explicit approved-route guard prevents obsolete legacy styles and content rewrites from overriding approved composition. Shared navigation browser suite now covers 28 grouped routes; 3 conversion-only campaign routes remain minimal; 2 redirects untouched. All 31 active HTML files now have implementation changes, not final acceptance. Legacy regression selectors and exact-copy contracts require fresh audit; preserve substantive restrictions. Full browser, accessibility, zoom, route and metadata verification pending.

## Representative content audit corrections
Restore explicit clinician status data markers, founder and Jasmine scope/referral qualifications, exact group interest wording, exact peer schedule and professional confidentiality language. Restore original service-specific professional CTA labels, detailed scope qualifications and visible manual subjects inside readable service copy, and in-page service navigation. Preserve footer route spellings and professional labels. Current root promotion exposed legacy markup-bound tests; all remain mandatory and must be reconciled against new approved composition and browser evidence before completion.

## Checkpoint 9 — actual rendered sitewide audit and regression classification
b1ac4ca full-site artifact 16328844877 (SHA256 3a5b7c2b694c1be162841219f8b3f8aa76314c7b5dcce4bbe6c6ac771a85a574) contains 32 HTML source captures at 1440, 768 and 390 including the legacy psychotherapy alias. Desktop overview inspection identified real narrow professional inquiry buttons, oversized clinical focus imagery and unbalanced vertical rhythm. Corrected action-grid architecture and clinical photo positioning in production-only styles. Grouped-navigation browser proof reported five genuine WCAG label-content-name mismatches on the professional hub at all tested widths; remove outdated aria-label overrides so the visible service-specific action names are the accessible names. Remaining source and browser defects were legacy attribute-order, duplicate schedule, sticky rail and menu/hero selectors; replaced with tests of actual destinations, exact labels, single approved schedules, group-practice containment, keyboard navigation and photographic composition. Updated browser tests retain current-page semantics and actual link traversal. Phase 8A proposal files remain untouched. Do not declare passing until new workflows and screenshots confirm. Tablet/mobile visual audit and remaining professional image variety still outstanding.

Full-site artifact contained nine accessibility-violating viewport cases (five hub button names, and cream-background campaign consultation links on two campaigns). Corrected campaign ink to navy and upgraded full-site gate to fail on every recorded axe violation, broken local link, missing image, browser error, or missing capture. Approved-home hero contrast now measured from actual rendered surface with required non-null data, keyboard/focus proof and WCAG 2.2 AA tags. Prior workflow success was not acceptance evidence. No campaign action or copy changed.

## Checkpoint 10 — exact test failures and responsive refinement
At ad924584, hardened full-site visual/accessibility and grouped navigation workflows passed; source and home hierarchy passed. Five professional detail browser cases still targeted obsolete relative hrefs, while actual approved root-relative routes are correct. Founder browser link test now verifies exact destination and visible text with focus rather than a name affected by generated decorative arrow. Real Phase 6 hit-area failure at 390px Hub addressed without reducing its 44px contract; diagnostics now identify failing target. Six genuine Firefox 200% overflow cases (Jasmine 640 and 320; Home, Portal, Founder and Hub 320) addressed by shrinkable grid tracks, wrapping text, mobile degree layout and actual hero bounds, without clipping or font reduction. Review of all route captures at 1440/768/390 found Lobby image blank on narrower layouts, orphaned Services half-width rows and repeated professional-detail hero photography. Correct image geometry, remove silent image failure removal, give parent/group full-row editorial compositions, and alternate existing same-page scholarly, consultation and education imagery into their hero while retaining the original consultation photograph as secondary context. No new assets, clinical claims or pricing changes. Revalidate all mandatory workflows and inspect resulting screenshot set; no final acceptance claimed.


## Formal Phase 8 closure and administrative reconciliation — 2026-12-09

**CLOSED / ACCEPTED.** This dated entry supersedes earlier prospective checkpoint, preview-only and draft/unmerged status language; retain those entries as historical evidence. Owner continuation brief confirms independent oversight acceptance, 21/21 pre-release validation, post-merge regression passed and 84/84 live production browser cases passed. GitHub independently confirms [production smoke run 48429358681](https://github.com/s1bryant019-cell/stonebridge-website/actions/runs/48429358681) completed successfully, including browser validation and artifact upload. The case count is owner-reported; no fresh browser run was performed.

- Approved Phase 8A reference: 7f9db98b10f825909b1678afaf3cd8cfe7f4ebc6. PR #94 is now administratively merged/closed following PR #95 integration, with unchanged reference head SHA and merge SHA. Do not modify the reference.
- Accepted candidate: c29750f1cec621060ad3ca8d35ad6e33412ed2c9.
- Production merge: d1f95ae0b296c0e65cd209639df34f9fecd3d758; PR #95 merged/closed. GitHub comparison returned zero changed files versus accepted candidate.
- Production deployment: dpl_D8dEvNLrkXhQCs9ug82bVaqQT5WQ; prior rollback dpl_2Bnn4m5P7TGpTMGiVJfthHpSHHRi retained per release record. No redeploy or rollback performed.
- [Formal closure in PR #95](https://github.com/s1bryant019-cell/stonebridge-website/pull/95#issuecomment-7569854023).
- Roadmap: 8/11 completed (72.7%). Phase 9 active, Phase 10/11 pending. No creative reopening.

This administrative documentation update is isolated from production. Phase 9 inventory: ops/phase9-clinical-reconciliation-inventory.md.
