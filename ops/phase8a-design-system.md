# Phase 8A — Proposed unified design system (owner approval required)
Identity retained: existing Stonebridge wordmark and actual photography, navy/ivory/sand, EB Garamond and Inter. No rebrand or new logo. Values below are proposed design tokens, not a claim of current uniformity.

| System | Proposed controlling rule |
|---|---|
| Header | 76px desktop, 68px tablet, 64px mobile. Existing horizontal wordmark 225px desktop, 215px tablet, 178px mobile/155px at <=350; intrinsic ratio 310:62, no stretch. Single sticky header, no secondary sticky overlay in prototype. Desktop grouped Care, Clinicians, Professionals, Practice + Client Portal + contextual CTA. Compact native menu at <=1160 with same destinations and contextual CTA. No runtime replacement; native details + Escape/outside close, visible focus; all links accessible without JS. Phase 8B test zoom, focus obscuring and existing sticky CTA requirements before changing any live behavior. |
| Typography | EB Garamond 600 headlines: H1 42–66px, H2 32–45px, H3 22–30px; Inter 16–17px body, line height 1.65; eyebrow 12px only for auxiliary labels, never shrink main content. Semantic H1 once; meaningful H2/H3. |
| Palette | Navy #0F2A45, secondary navy #173B58; ivory #FAF5EF, paper #FFFAF4, sand #EEE5D8; ink #25282B, muted #475665, warm accent #78613F, line #D6C9B8. Test every foreground/background/state for AA. |
| Width and spacing | Max content 1160px, header 1320px; desktop margins 40px, compact 24px, mobile 20px, <=350 16px. Body line length <=70ch, hero <=56ch. Sections 64px desktop/42px mobile; 8/12/16/24/32/48/64 spacing scale. Hairline separators over decorative cards. |
| Hero | Consistent kicker, succinct title/description, visible action/facts, genuine existing photograph reserved aspect ratio. Navy and warm ivory, no text over busy image. Desktop split; mobile stack with compact crop, portrait full 4:5. Avoid invented status. |
| Buttons and links | 48px main, 44px header; solid navy primary, outlined secondary, underlined textual detail link. Inverse on dark surfaces. Focus ring 3px. No identical CTA wording requirement. |
| Fee presentation | Fee aligned right desktop and directly below title mobile; explicit hour/event unit, no duplicated table where same facts already shown; individually scoped terms retained. Forensic and patient schedules separate, all rates preserved. |
| Profiles | Founder first, approved portraits and credentials, concise status and practical next step. Same portrait framing; do not imply availability from founder working hours. Jasmine supervision, individual scope and exact current hours visible. Additional methods, credentials and writing in accessible disclosure as appropriate. |
| Footer | Existing wordmark, stable care/practice/contact columns; compact two-column mobile link groups; preserve all source contact, social links, official verification seal, privacy and copyright. Prototype uses representative footer without executing external verification script; actual seal and source links must remain at implementation. |
| Responsive | Desktop >=1161; compact <=1160; single-column content <=700; verify 1440,1280,1024,768,390,320 and actual zoom. No clipped text or horizontal overflow. Reserve images and header footprint; investigate font swap and dynamic insertion. |
| Accessibility | Semantic landmarks, skip link, native details, keyboard/Escape and focus restoration, visible focus, reduced motion, meaningful alt or decorative alt empty, no focus obscuring, no hidden active controls, target >=44px for primary interactions, contrast AA. Retain existing functional forms unchanged in implementation until separately verified. |
 
## Contextual CTA matrix (baseline controls)
- General patient pages where approved: Request an Appointment, exact TherapyPortal availability route, and existing free consultation alternative.
- Couples/family/parent: Inquire About Availability, contact.html#inquiry-form, no booking and exact availability/fit disclaimer.
- Group: existing Request a Group Consultation with service context, interest only, no enrollment.
- Founder: Explore Care at Stonebridge to team.html#clinicians; separate professional and forensic inquiry; client portal; no routine psychotherapy booking.
- Jasmine: exact approved appointment and optional consultation; no new hours/status.
- Hub: Professional Services Inquiry / Request a Professional Engagement, existing mailto subject.
- Five dedicated pages: exact approved service-specific subject and CTA; preserve manual recipient/subject. Align no-JS/static and runtime labels (documented 5A/5B mismatch).
- Forensic: separate forensic email CTA and fees; assessment: separate scope and availability inquiry; portal: client portal; careers: existing application path/labels. No invented appointment eligibility.
- Campaign pages: preserve existing approved conversion destinations; proposal is grouped header pattern; owner must decide whether reduced campaign navigation remains deliberate. No marketing initiated.

## Representative proposals
Gallery at ops/phase8a-proposals/index.html. Professional Hub first, report support second, homepage, clinical services, adult therapy, clinician directory, founder, Jasmine, new clients, and separate consultation illustration. Existing design links point to untouched baseline routes. All proposals responsive; no prototype form, backend, storage, tracking or data collection. The consultation illustration contains static fields only. The production form and all patient infrastructure are untouched. Native menu and disclosures work without JS; small enhancement handles Escape/outside close. Proposal design-copy is not production approval. Do not merge this design branch.
