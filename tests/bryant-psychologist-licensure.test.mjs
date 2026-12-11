import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const file = name => readFileSync(new URL("../" + name, import.meta.url), "utf8");
const name = "Dr. Stephen W. Bryant, PsyD, LCPC, CCTP-I";
const portal = "https://www.therapyportal.com/p/stonebridge60634/appointments/availability/";

test("homepage keeps the approved founder card and updates only professional identity", () => {
  const home = file("index.html");
  assert.match(home, /<h2[^>]*>Dr\. Stephen W\. Bryant<\/h2>/);assert.match(home,/PsyD, LCPC, CCTP-I/);
  assert.match(home, /Founder &amp; Clinical Director/);
  assert.match(home, /Founder &amp; Clinical Director/);assert.match(home,/Clinical &amp; Forensic/);
  assert.match(home, /founder-environmental\.png/);
  assert.match(home, /Meet Dr\. Bryant/);
  assert.ok(home.includes(portal));
  assert.match(home, /<h2>Jasmine Wilson, LPC<\/h2>/);
});

test("team and paid patient entry pages use psychologist credential without adding a forensic service", () => {
  const team = file("team.html");
  assert.match(team, /<h2[^>]*>Dr\. Stephen W\. Bryant<\/h2>/);assert.match(team,/PsyD, LCPC, CCTP-I/);
  assert.match(team, /Founder &amp; Clinical Director/);assert.match(team,/Licensed Clinical Psychologist/);
  assert.match(team, /Clinical &amp; Forensic Psychologist/);
  assert.doesNotMatch(team, /Clinical &amp; Forensic Psychology</);
  assert.doesNotMatch(team, /Clinical Psychology · Forensic Psychology · Forensic Assessment/);
  for (const page of ["adolescent-therapy-illinois.html", "trauma-therapy-illinois.html", "bcbs-therapy-illinois.html"]) {
    const html = file(page);
    assert.doesNotMatch(html.match(/<main\b[\s\S]*?<\/main>/)[0], /<h3>Dr\. Stephen W\. Bryant, PsyD, LCPC, CCTP-I<\/h3>|Psychotherapy caseload currently full/i, page);
    assert.match(html, /href="\/team\.html#clinicians">See clinicians and current availability\.<\/a>/, page);
    assert.ok(html.includes(portal), page);
  }
});

test("founder profile retains education, adds licensure above LCPC, and preserves limited service scope", () => {
  const founder = file("team-founder.html");
  assert.match(founder, /<h1 id="study-name">Dr\. Stephen W\.<br>Bryant<\/h1>/);
  assert.match(founder, /PsyD, LCPC, CCTP-I<br>Clinical &amp; Forensic Psychologist/);assert.match(founder,/Founder &amp; Clinical Director/);
  assert.match(founder, /licensed Illinois clinical psychologist/);
  assert.match(founder, /Clinical &amp; Forensic Psychologist/);
  const list = founder.slice(founder.indexOf('class="founder-credential-list"'));
  assert.ok(list.indexOf("<h3>Licensed Clinical Psychologist</h3>") < list.indexOf("<h3>Licensed Clinical Professional Counselor (LCPC)</h3>"));
  for (const education of ["PsyD, Clinical Psychology", "MA, Clinical Psychology", "MA, Forensic Psychology"]) assert.ok(list.includes(education));
  assert.match(founder, /Stonebridge does not provide emergency or crisis services, psychological testing, or independent forensic psychological evaluations\./);
  assert.match(founder, /forensic records review, attorney and guardian ad litem consultation, forensic case consultation, and expert witness services/);
  assert.match(founder, /<title>Dr\. Stephen W\. Bryant \| Clinical &amp; Forensic Psychologist \| Stonebridge<\/title>/);
  assert.match(founder, /<meta property="og:title" content="Dr\. Stephen W\. Bryant \| Clinical &amp; Forensic Psychologist \| Stonebridge">/);
  assert.ok(!founder.includes(portal));
  assert.ok(founder.includes('href="/portal.html" class="text-link">Client Portal'));
  assert.ok(founder.includes('Psychotherapy Caseload Currently Full'));
});

test("supervision disclosure remains about Dr. Bryant; contact form excludes closed caseload", () => {
  const jasmine = file("team-jasmine-wilson.html");
  assert.match(jasmine, /Jasmine provides services under the clinical supervision of Dr\. Stephen W\. Bryant, PsyD, LCPC, CCTP-I, a licensed clinical psychologist\./);
  assert.match(jasmine, /Jasmine Wilson, LPC/);
  const contact = file("contact.html");
  assert.doesNotMatch(contact, /<option value="Dr\. Stephen W\. Bryant/);
  assert.match(contact, /<option value="Jasmine Wilson, LPC">/);
  assert.match(contact, /id="consultation-request-form"/);
  assert.match(file("script.js"), /forceImage\(img, headshotSrc, 'Dr\. Stephen W\. Bryant, PsyD, LCPC, CCTP-I'\)/);
  assert.match(file("consultation-request.js"), /fetch\("\/api\/consultation-request"/);
});

test("therapy portal and existing assessment/group restrictions are not expanded", () => {
  for (const path of ["services.html", "assessment.html", "forensic.html", "group-therapy.html"]) {
    assert.doesNotMatch(file(path), /appointment to request forensic (?:assessments|evaluations)/i);
  }
  assert.match(file("group-therapy.html"), /contact\.html\?service=teen-group#inquiry-form/);
});
