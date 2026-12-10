# Final external-audit implementation disposition

Controlling baseline: 726aebe9911b4db23960baeb967d8b2a9f8c0c89 (Vercel production dpl_CaYF1i4XAMdTvgEeusbBVSbLYhBq, READY). Audit source was older d1f95ae. Phase 9 remains closed; no clinical policy changes authorized. Phase 10 account reconciliation is documented separately.

The following are source-level implementation dispositions, not a declaration of browser or production acceptance. Exact-head evidence is retained by the release-candidate workflows. Do not merge unless mandatory checks and actual rendered acceptance are satisfied.

| ID | Source disposition |
|---|---|
| SB-01 | services.html and group-therapy.html: preserve inline padding ownership, reconcile width. |
| SB-02 | contact.html: retain accepted 84px mobile offset; tablet and desktop offsets 93/103px; larger disclosure target. |
| SB-03 | phase8b-approved-routes.css: viewport-aware centered hero rail; decouple sizing from navigation breakpoint. |
| SB-04 | team.html: founder-first concise availability overview at #clinicians, retain full profiles. |
| SB-05 | team-jasmine-wilson.html: correct punctuation spacing. |
| SB-06 | home mirrors and approved-routes CSS: narrow supporting media rows, preserve lead stories. |
| SB-07 | Original authentic photographs preserved; responsive encoded derivatives and lazy below-fold portraits. See phase11-image-encoding-evidence.csv. |
| SB-08 | Adult and adolescent therapy use existing approved service-specific landscape images, individual therapy retains the approved sofa image. |
| SB-09 | Both profiles: name, availability, appropriate action, portrait, introduction on mobile; preserve desktop canvas. |
| SB-10 | Six service teasers, six semantic links, whole teaser pointer targets. |
| SB-11 | fees-insurance.html: semantic compact mobile table; fees unchanged. |
| SB-12 | Both home mirrors: factual trust-strip information; appointment primary, optional consultation retained. |
| SB-13 | new-clients.html: concise opening and prioritized choices before imagery on narrow screens. |
| SB-14 | Interior and campaign footers: consistent Care / Practice / Connect groups, existing destinations and notices retained. |
| SB-15 | Owner-directed retention of homepage quotation and existing Fees/About bridge imagery. No removal or transfer. |
| SB-16 | Responsive split-hero hints; original asset fallbacks retained. |
| Group layout stability | script.js: recognize existing static utility strip and avoid moving Lobby section above it; measured CLS acceptance remains required. |

The one-time image job generated 24 derivatives from five source photographs; its workflow was removed in the generation commit. No runtime dependency introduced. The new targeted acceptance script produces local baseline/candidate evidence, breakpoint sweep, overflow checks and comparable mobile performance samples. External clinical destinations are never activated; external requests other than fonts are blocked in this targeted diagnostic. Lab metrics are not field CWV. Candidate is not yet deployed.

The initial optimized candidate passed 150/150 source regression tests. Two legacy browser checks required an exact original Jasmine PNG currentSrc; those expectations were updated narrowly to require the unchanged original PNG fallback plus a known approved original/derivative selected source. All existing geometry, visibility, image load and non-overlap checks remain in force. This is an expected acceptance-contract adjustment for authorized responsive encoding, not an exemption from portrait testing.

## Navigation lifecycle correction
Run 48454580162 failed at the sitewide sweep immediately after the first document's load. Both fit-safety-check.html and psychotherapy.html are intentional client-side redirect shells, also explicitly redirected by Vercel. The diagnostic now visits every original route, requires its exact documented terminal URL and stable real-page layout, and records main-frame navigation chains. Individual failed observations are retained as explicit failures with atomic partial evidence; the suite cannot pass with missing observations. No website redirect, source layout, acceptance threshold or required route is changed by this harness correction.

Rendered review of the prior integrated artifact identified a mobile New Clients overlay escaping a display:contents container, with pale text on a cream background. This genuine candidate defect is corrected by disabling the legacy overlay only on mobile, using the approved navy/cream text treatment and reserving the real image box after the decisions. Added direct checks for overlay containment, decision order, responsive portraits, fee preservation, service imagery, footer groups and other audit dispositions. Desktop remains on the existing photographic treatment. Final rendered validation is mandatory.

## Final two diagnostic corrections
Exact candidate dfdb5df7 completed 490 checks with 16 failures, all in SB-07 campaign portrait delivery and SB-16 Contact sizing. The three acquisition pages now use the existing approved Jasmine WebP candidates with their original lazy PNG fallback, unchanged intrinsic dimensions, and sizes matching their measured 84/96px mobile, 120px tablet and 145px desktop portrait tracks. The original 2,821,059-byte PNG remains untouched; the 320px WebP is 14,824 bytes. Fresh contexts record selected candidate dimensions, actual encoded/transfer bytes and absence of duplicate PNG requests. Contact measurements were 390px at 390, 389.6875px at 768, 519.578125px at 1024 and 730.640625px at 1440: full width through 700px, then 1.03/(1+1.03) of the full-bleed grid, not a capped reading rail. The sizes hint now uses 50.74vw desktop and the actual 700px breakpoint. Contact SB-16 validates measured slot accuracy, appropriate physical-pixel coverage, candidate selection and original fallback; all prior anchor checks remain, with fresh DPR 1/2 checks added at 390/768/1024/1440/1920. No clinical or form content changed. The preceding run demonstrated substantial acquisition LCP and homepage transfer improvements, and Group Therapy CLS of 0.0212 versus 0.1314; repeat all mandatory gates on this exact correction before release.
