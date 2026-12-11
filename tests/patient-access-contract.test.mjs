import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const read = (name) => readFileSync(new URL("../" + name, import.meta.url), "utf8");
const ROOT = "https://stonebridgepsychgroup.com";
const PORTAL = "https://www.therapyportal.com/p/stonebridge60634/";

function headTags(html, tag) {
  const head = html.slice(0, html.indexOf("</head>"));
  return [...head.matchAll(new RegExp("<" + tag + "\\b[^>]*>", "gi"))].map(m => m[0]);
}

function attribute(tag, name) {
  return tag.match(new RegExp("\\b" + name + '=["\\x27]([^"\\x27]+)["\\x27]', "i"))?.[1];
}

function metadata(page) {
  const html = read(page);
  const metas = headTags(html, "meta").filter(t => attribute(t, "name") === "description");
  const canonicals = headTags(html, "link").filter(t => attribute(t, "rel") === "canonical");
  return { html, metas, canonicals };
}

test("indexable service and clinician pages have one description and one correct canonical regardless of attribute order", () => {
  const pages = [
    "team-founder.html", "services.html", "individual-therapy.html", "adult-therapy.html", "adolescent-therapy.html",
    "couples-therapy.html", "family-therapy.html", "parent-support.html",
    "group-therapy.html"
  ];
  for (const page of pages) {
    const { metas, canonicals } = metadata(page);
    assert.equal(metas.length, 1, `description missing or duplicated: ${page}`);
    assert.ok(attribute(metas[0], "content")?.trim(), `description empty: ${page}`);
    assert.equal(canonicals.length, 1, `canonical missing or duplicated: ${page}`);
    assert.equal(attribute(canonicals[0], "href"), ROOT + "/" + page);
  }
});

test("home canonical resolves to the root URL in both homepage files", () => {
  for (const page of ["index.html", "home-current.html"]) {
    const { metas, canonicals } = metadata(page);
    assert.equal(metas.length, 1);
    assert.equal(canonicals.length, 1);
    assert.equal(attribute(canonicals[0], "href"), ROOT + "/");
    assert.match(attribute(metas[0], "content"), /Psychologist-led relational psychotherapy and evidence-based care for adolescents and adults across Illinois via secure telehealth\. Relationship and family services by inquiry\./);
  }
});

test("sitemap lists canonical indexable paths without duplicates or stale modification dates", () => {
  const xml = read("sitemap.xml");
  const entries = [...xml.matchAll(/<url>\s*<loc>([^<]+)<\/loc>\s*<lastmod>([^<]+)<\/lastmod>\s*<\/url>/g)]
    .map(m => ({ url: m[1], lastmod: m[2] }));
  assert.equal(entries.length, 28);
  assert.equal(new Set(entries.map(e => e.url)).size, entries.length);
  for (const entry of entries) {
    assert.match(entry.lastmod, /^\d{4}-\d{2}-\d{2}$/);
    assert.ok(Date.parse(entry.lastmod) <= Date.now(), `future sitemap date: ${entry.url}`);
  }
  const urls = entries.map(e => e.url);
  const canonicalRoutes = [
    "/", "/new-clients", "/bcbs-therapy-illinois",
    "/adolescent-therapy-illinois", "/trauma-therapy-illinois", "/assessment-report-support.html", "/external-clinical-supervision.html", "/individual-clinical-consultation.html", "/academic-scholarly-review.html", "/professional-education-speaking.html"
  ];
  for (const suffix of canonicalRoutes) {
    const url = ROOT + suffix;
    assert.ok(urls.includes(url), `missing canonical sitemap location: ${url}`);
  }
  for (const suffix of ["/index.html", "/fit-safety-check", "/fit-safety-check.html", "/assessment.html", "/forensic.html"]) {
    assert.ok(!urls.includes(ROOT + suffix), `redirect/noindex page should not be listed: ${suffix}`);
  }
  for (const page of ["new-clients.html", "bcbs-therapy-illinois.html", "adolescent-therapy-illinois.html", "trauma-therapy-illinois.html", "assessment-report-support.html", "external-clinical-supervision.html", "individual-clinical-consultation.html", "academic-scholarly-review.html", "professional-education-speaking.html"]) {
    const { canonicals } = metadata(page);
    assert.equal(canonicals.length, 1);
    assert.ok(urls.includes(attribute(canonicals[0], "href")), `canonical not in sitemap: ${page}`);
  }
});

test("general patient pages link directly to available appointments, preserving consultation and specialized paths", () => {
  for (const page of [
    "index.html", "home-current.html", "about.html", "team.html",
    "team-jasmine-wilson.html", "services.html",
    "individual-therapy.html", "new-clients.html",
    "bcbs-therapy-illinois.html", "adolescent-therapy-illinois.html",
    "trauma-therapy-illinois.html"
  ]) {
    const html = read(page);
    const destination = PORTAL + "appointments/availability/";
    assert.ok(html.includes('href="' + destination + '"'), `no availability link: ${page}`);
    assert.match(html, /Request an Appointment/);
    assert.ok(!html.includes('href="' + PORTAL + '"'), `unexpected general portal link in ${page}`);
    assert.doesNotMatch(html, /href="fit-safety-check\.html"/);
  }
  assert.ok(read("new-clients.html").includes('href="/contact.html#inquiry-form">Request a Free Consultation'));
  assert.match(read("portal.html"), /href="https:\/\/www\.therapyportal\.com\/p\/stonebridge60634\/"/);
  assert.match(read("group-therapy.html"), /Request a Group Consultation/);
});

test("clinician practical sections preserve available booking and closed-caseload referral", () => {
  for(const page of ["team-founder.html","team-jasmine-wilson.html"]){
    const html=read(page), section=html.match(/<section class="study-practical" id="practical-details"[\s\S]*?<\/section>/)?.[0];assert.ok(section,page);
    if(page==="team-founder.html"){assert.match(section,/href="\/team\.html#clinicians"/);assert.match(section,/Meet Jasmine Wilson/);assert.match(section,/do not indicate availability for new psychotherapy clients/);assert.ok(!html.includes(PORTAL+"appointments/availability/"));}
    else{const opening=html.match(/<section class="study-opening" id="overview"[\s\S]*?<\/section>/)[0];assert.ok(opening.includes('href="'+PORTAL+'appointments/availability/"'));assert.match(opening,/Request an Appointment/);assert.match(opening,/Individual psychotherapy · Adolescents 12\+ and adults · Illinois telehealth only/);assert.match(opening,/clinician fit and confirmed availability/);assert.match(opening,/Friday<\/strong><span>4:00–6:00 PM CT/);assert.match(opening,/Saturday<\/strong><span>8:00 AM–12:00 PM CT/);assert.match(opening,/clinical supervision of Dr\. Stephen W\. Bryant/);assert.match(section,/Appointment requests remain pending until fit and availability are confirmed/);}
  }
});

test("specialized consultation and assessment routes remain separate", () => {
  const group = read("group-therapy.html");
  assert.match(group, /Request a Group Consultation/);
  assert.match(group, /contact\.html\?service=teen-group#inquiry-form/);
  const assessment = read("assessment.html");
  assert.doesNotMatch(assessment, /href="https:\/\/www\.therapyportal\.com\/p\/stonebridge60634\//);
  assert.match(assessment, /Psychological%20Assessment%20Inquiry/);
  const forensic = metadata("forensic.html");
  assert.equal(forensic.canonicals.length, 1);
  assert.match(forensic.html, /name="robots" content="noindex,follow"/);
});

test("both retired public screener URLs redirect while the underlying clinical tool remains intact", () => {
  const config = JSON.parse(read("vercel.json"));
  for (const source of ["/fit-safety-check", "/fit-safety-check.html"]) {
    const redirect = config.redirects.find(r => r.source === source);
    assert.equal(redirect?.destination, "/new-clients.html");
    assert.equal(redirect?.permanent, false);
  }
  assert.match(read("fit-safety-check.html"), /id="fit-safety-form"/);
});

test("complete forensic fees and engagement terms live on the forensic page, not the patient fee schedule", () => {
  const fees = read("fees-insurance.html");
  const forensic = read("forensic.html");
  assert.doesNotMatch(fees, /id="forensic-professional-fees"/);
  assert.match(fees, /href="\/?forensic\.html#forensic-fees"/);
  const start = forensic.indexOf('id="forensic-fees"');
  const end = forensic.indexOf('<section class="forensic-cta"', start);
  assert.ok(start > 0 && end > start, "forensic fee table precedes professional inquiry section");
  const schedule = forensic.slice(start, end);
  assert.equal((schedule.match(/<tr><td>/g) || []).length, 7, "all seven approved rates preserved");
  assert.match(schedule, /Billing terms/);
  assert.match(schedule, /Courtroom expert testimony/);
  assert.doesNotMatch(schedule, /therapyportal\.com/);
  assert.match(forensic, /Do not send confidential clinical records/);
});

test("unconfirmed modalities route exclusively through existing availability inquiry",()=>{
 for(const page of ["couples-therapy.html","family-therapy.html","parent-support.html"]){
  const html=read(page);
  assert.ok(!html.includes(PORTAL+"appointments/availability/"),page);
  assert.match(html,/href="contact\.html#inquiry-form">Inquire About Availability/);
  assert.match(html,/We’ll confirm whether the service is available and appropriate for [^.]+ before scheduling/);
 }
});
