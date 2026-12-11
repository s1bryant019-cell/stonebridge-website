import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";

const read = path => readFileSync(new URL("../" + path, import.meta.url), "utf8");
const portal = "https://www.therapyportal.com/p/stonebridge60634/appointments/availability/";
const consultation = "Prefer to speak first? Request a free consultation.";

test("every HTML page loads the current sticky-visibility script with targeted current cache versions", () => {
  const paths = readdirSync(new URL("../", import.meta.url)).filter(p => p.endsWith(".html") && /src="script\.js\?v=/.test(read(p)));
  assert.ok(paths.length >= 24);
  for (const path of paths) {
    const found = read(path).match(/src="script\.js\?v=([^"]+)"/g) ?? [];
    const version = path === "fees-insurance.html" ? "20261210fees101" : read(path).includes('data-sb8-navigation="true"') ? "20261209phase8b1" : path === "professional-education-speaking.html" ? "20261208navphase2-educationphase5e" : path === "academic-scholarly-review.html" ? "20261208navphase2-scholarlyphase5d" : path === "individual-clinical-consultation.html" ? "20261208navphase2-consultationphase5c" : path === "external-clinical-supervision.html" ? "20261208navphase2-supervisionphase5b" : path === "assessment-report-support.html" ? "20261208navphase2-reportphase5a" : path === "for-clinicians.html" ? "20261208navphase2-hubphase3" : ["couples-therapy.html","family-therapy.html","parent-support.html"].includes(path) ? "20261208navphase2-availabilityphase4" : "20261208navphase2";
    assert.deepEqual(found, ['src="script.js?v=' + version + '"'], path);
    assert.ok(read(path).includes('<main'), path + " main present");
  }
});

test("available individual therapy and about pages retain the optional consultation link beside booking", () => {
  for (const [path, section] of [
    ["about.html", "about-cta"],
    ["individual-therapy.html", "individual-cta"]
  ]) {
    const html = read(path);
    const start = html.indexOf('<section class="' + section + '">');
    const stop = html.indexOf("</section>", start);
    assert.ok(start >= 0 && stop > start, path + ": final section");
    const final = html.slice(start, stop);
    assert.equal(final.split('href="' + portal + '"').length - 1, 1, path);
    assert.equal(final.split(path === "individual-therapy.html" ? "Request a Free Consultation" : consultation).length - 1, 1, path);
    assert.match(final, /class="profile-consultation-link" href="contact\.html#inquiry-form"/);
    assert.equal(html.split(path === "individual-therapy.html" ? "Request a Free Consultation" : consultation).length - 1, 1, path);
  }
  assert.doesNotMatch(read("group-therapy.html"), /Prefer to speak first\? Request a free consultation\./);
  assert.match(read("group-therapy.html"), /contact\.html\?service=teen-group#inquiry-form/);
});

test("fees introduction preserves plan eligibility and six practice-level confirmed networks", () => {
  const fees = read("fees-insurance.html");
  assert.match(fees, /Coverage depends on your specific plan and the service you receive\. Stonebridge verifies eligibility before billing\. Verification does not guarantee payment\./);
  assert.doesNotMatch(fees, /Jasmine Wilson|Stephen W\. Bryant|team-founder\.html|team-jasmine-wilson\.html|1052502/i);
  assert.match(fees, /<b>Accepted plans:<\/b> Blue Choice, Blue High Performance, Medicare Advantage, and PPO\./);
  assert.match(fees, /<b>Out of network:<\/b> Blue Cross Community Health Plans \(BCCHP\)\./);
  assert.match(fees, /href="tel:\+17734171688"><span>Call about my plan<\/span><span class="insurance-call-number">\(773\) 417-1688<\/span>/);
  assert.match(fees, /href="\/contact\.html#inquiry-form">Request a free consultation<\/a>/);
  assert.match(fees, /href="#pending-insurance-networks">View pending networks<\/a>/);
  assert.match(fees, /<th scope="col">Standard fee<\/th>/);
  assert.match(fees, /If you use insurance, your out-of-pocket cost depends on your plan and benefits\./);
  assert.match(fees, /\/assets\/insurance\/optum-horizontal\.svg/);
  assert.equal((fees.match(/<li data-insurer=/g)||[]).length,6);
  assert.match(fees, /Out-of-network reimbursement depends on your plan\./);
  assert.match(fees, /href="#payment-options">See accepted insurance<\/a>/);
  assert.doesNotMatch(fees, /<span class="sb-utility-strip__item">Aetna \+ BCBSIL<\/span>/);
  for(const name of ["Aetna", "Blue Cross Blue Shield of Illinois", "Blue Choice", "Blue High Performance", "Medicare Advantage", "PPO", "UnitedHealthcare", "Optum", "Illinois Medicaid", "Fee-for-service (FFS)", "Guidehealth", "Behavioral Health Network", "Advocate Medical Group West (Site 099)"]) {
    const active = fees.slice(fees.indexOf('<h2 id="insurance-title">Insurance we accept</h2>'), fees.indexOf('<section class="fees-section paper fees-pricing-section"'));
    assert.ok(active.includes(name), name);
  }
  assert.match(fees, /Not currently active or billable as in-network/);
  assert.match(fees, /\$275/);
});

test("consultation and appointment systems retain the original safe workflow", () => {
  const script = read("script.js");
  assert.match(script, /syncMobileConsultationCTAVisibility\(cta\)/);
  assert.match(script, /href = 'https:\/\/www\.therapyportal\.com\/p\/stonebridge60634\/appointments\/availability\/'/);
  const contact = read("contact.html");
  assert.match(contact, /id="consultation-request-form"/);
  assert.match(contact, /<h1 id="contact-page-title">Request a free consultation<\/h1>/);
  assert.match(read("consultation-request.js"), /receipt\.submitted!==true/);
  assert.match(read("api/consultation-request.mjs"), /https:\/\/api\.resend\.com\/emails/);
});


test("BCBS coverage details include Medicare Advantage consistently", () => {
  const page = read("bcbs-therapy-illinois.html");
  for (const line of page.split("\n").filter(line => /Blue High Performance/.test(line))) {
    assert.match(line, /Medicare Advantage/);
  }
  assert.match(page, /Medicare Advantage/);
  assert.doesNotMatch(page, /BCBS(?:IL| Illinois) commercial plans/i);
});

test("owner-approved three inquiry-only pages have exact availability copy and no booking bypass",()=>{
  for(const [path,service] of [["couples-therapy.html","couples therapy"],["family-therapy.html","family therapy"],["parent-support.html","parent support"]]){
    const h=read(path);
    assert.doesNotMatch(h,/Accepting new clients|Request an Appointment/i);
    assert.ok(!h.includes(portal),path);
    const links=[...h.matchAll(/<a\b[^>]*href="contact\.html#inquiry-form"[^>]*>Inquire About Availability<\/a>/g)];
    assert.equal(links.length,h.includes('data-sb8-navigation="true"')?4:3,path);
    if(h.includes('data-sb8-navigation="true"')){const header=h.match(/<header\b[\s\S]*?<\/header>/)[0];assert.equal([...header.matchAll(/<a\b[^>]*href="contact\.html#inquiry-form"[^>]*>Inquire About Availability<\/a>/g)].length,2,path+' both header CTAs');}
    assert.ok(h.includes('<span class="sb-utility-strip__item">Inquire About Availability</span>'));
    assert.ok(h.includes('Contact Stonebridge to ask about '+service+'. We’ll confirm whether the service is available and appropriate for '));
    assert.match(h,/before scheduling\./);
    assert.doesNotMatch(h.match(/<main\b[\s\S]*?<\/main>/)[0],/routine psychotherapy caseload is closed/i);
    assert.ok(h.includes('Request a free 10–15 minute consultation to discuss availability, clinical fit, and possible next steps.'));
    assert.ok(h.includes('href="fees-insurance.html"'));
    assert.doesNotMatch(h,/href="contact.html\?service=/);
  }
});


test("patient-first fee schedule preserves ten approved rates and accurate inquiry pathways",()=>{
  const fees=read("fees-insurance.html");
  const section=fees.slice(fees.indexOf('<section class="fees-section paper fees-pricing-section"'),fees.indexOf('id="pending-insurance-networks"'));
  assert.equal((section.match(/<table class="fee-table">/g)||[]).length,1);
  assert.deepEqual([...section.matchAll(/scope="rowgroup" id="fee-group-[^"]+">([^<]+)/g)].map(m=>m[1]),["Getting started","Therapy sessions","Additional charges"]);
  assert.deepEqual([...section.matchAll(/data-fee-row="([^"]+)"[^>]*>[\s\S]*?class="fee-amount">([^<]+)</g)].map(m=>[m[1],m[2]]),[["intro","$0"],["90791","$275"],["90832","$150"],["90834","$200"],["90837","$240"],["90846","$225"],["90847","$240"],["90853","$90"],["90785","$60"],["admin","$60"]]);
  assert.match(section,/Optional introductory consultation/);assert.match(section,/First clinical appointment/);
  assert.match(section,/href="tel:\+17734171688">Call about couples therapy fees or coverage<\/a>/);
  assert.match(section,/href="\/group-therapy\.html#groups-forming">View current group availability/);
  assert.match(fees,/href="\/for-clinicians\.html#services">Professional service fees/);
  assert.match(fees,/id="billing-contact"[\s\S]*?href="tel:\+17734171688">Call \(773\) 417-1688<\/a>/);
  assert.doesNotMatch(fees,/href="(?:\/)?contact\.html#inquiry-form">(?:Ask|Request the written)/);
});

 test("Forensic-style patient pricing preserves durations and attaches units once",()=>{const h=read("fees-insurance.html");const t=h.match(/<table class="fee-table">[\s\S]*?<\/table>/)[0];assert.match(t,/<thead><tr><th scope="col">Service<\/th><th scope="col">Standard fee<\/th><\/tr><\/thead>/);const rows=[...t.matchAll(/<tr data-fee-row="([^"]+)">([\s\S]*?)<\/tr>/g)];assert.equal(rows.length,10);for(const [i,m] of rows.entries()){assert.equal((m[2].match(/<td /g)||[]).length,2);if(i<7)assert.match(m[2],new RegExp('class="fee-duration"> · '+['10–15','60','30','45','60','60','60'][i]+' minutes'));assert.doesNotMatch(m[2],/<a /);}for(const [id,unit] of [['90853','per session'],['90785','when clinically applicable'],['admin','per 15 minutes']])assert.ok(rows.find(m=>m[1]===id)[2].includes('class="fee-unit">'+unit+'</span>'));assert.match(h,/<h2 id="fee-schedule">Standard therapy fees<\/h2>/);assert.ok(h.indexOf('</table>')<h.indexOf('id="fees-cost-explainer-title"'));assert.match(h,/href="\/forensic\.html#forensic-fees">Forensic service fees/);});
