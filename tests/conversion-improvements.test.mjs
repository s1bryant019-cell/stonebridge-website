import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const file = name => readFileSync(new URL("../" + name, import.meta.url), "utf8");
const portal = "https://www.therapyportal.com/p/stonebridge60634/appointments/availability/";
const homePages = ["index.html", "home-current.html"];

test("both homepage sources retain the approved headline, imagery and new appointment-first pathways", () => {
  for (const name of homePages) {
    const html = file(name);
    assert.match(html, /A steadier place to/);
    assert.match(html, /begin therapy\./);
    assert.match(html, /Stonebridge is a psychologist-led practice providing thoughtful, relational psychotherapy and evidence-based clinical care for adolescents and adults throughout Illinois, with additional relationship and family services available by inquiry\./);
    assert.doesNotMatch(html, /home-insurance-band|Using Insurance for Therapy\?/);
    assert.match(html, /href="\/fees-insurance\.html">accepted insurance and standard fees\.<\/a>/);
    assert.match(html, /href="\/team\.html#clinicians">See clinician availability<\/a>/);
    assert.doesNotMatch(html,/Aetna, BCBSIL, UHC, Optum, Medicaid FFS and Guidehealth eligibility varies/);
    assert.ok(new RegExp('href="'+portal+'"[^>]*rel="noreferrer"[^>]*>Request an Appointment</a>').test(html));
    assert.ok(/href="\/team\.html#clinicians"[^>]*>Meet Our Clinicians<\/a>/.test(html));
    assert.match(html, /href="\/adult-therapy\.html"/);
    assert.match(html, /href="\/adolescent-therapy\.html"/);
    assert.ok(/href="\/contact\.html#inquiry-form"[^>]*>Request a Free Consultation<\/a>/.test(html));
    assert.match(html, /Meet Our Clinicians/);
    assert.match(html, /home-hero-room/);
    assert.doesNotMatch(html, /home-founder home-founder-profile/);
  }
});

test("two equal clinician cards preserve names, profile destinations and real headshots", () => {
  for (const name of homePages) {
    const html = file(name);
    const section=html.slice(html.indexOf('<section class="founder-feature"'),html.indexOf('<section class="section professional-spread">'));assert.ok(section.includes('founder-environmental.png'));assert.ok(section.includes('jasmine-wilson-headshot.png'));assert.match(section,/Dr\. Stephen W\. Bryant/);assert.match(section,/PsyD, LCPC, CCTP-I/);assert.match(section,/Jasmine Wilson, LPC/);assert.match(section,/href="\/team-founder\.html"[^>]*>Meet Dr\. Bryant/);assert.match(section,/href="\/team-jasmine-wilson\.html"[^>]*>/);assert.ok(section.indexOf('founder-environmental.png')<section.indexOf('jasmine-wilson-headshot.png'));
  }
  assert.match(file("team-jasmine-wilson.html"), /under the clinical supervision of Dr\. Stephen W\. Bryant/);
});

test("starting steps clearly distinguish a pending appointment request from a free consultation", () => {
  for (const name of homePages) {
    const html = file(name);
    for (const phrase of ["Choose your next step.", "Request an Appointment", "What happens after a request?", "Requests remain pending until Stonebridge confirms clinical fit and availability.", "24–48 hours", "free 10–15 minute consultation", "preparation information"]) assert.ok(html.includes(phrase), name + " " + phrase);
    const final = html.split('<section class="section inquiry-section home-closing"')[1].split('</section>')[0];
    assert.ok(final.includes('href="' + portal + '"'));
    assert.ok(/href="\/contact\.html#inquiry-form"[^>]*>Request a Free Consultation<\/a>/.test(final));
  }
});

test("navigation exposes new clients on existing shared mobile and desktop menu", () => {
  const js = file("script.js");
  assert.match(js, /function ensurePrimaryNav\(header\)/);
  assert.match(js, /navLink\('new-clients\.html','New Clients'/);
  assert.match(js, /ensurePrimaryNav\(existing\)/);
  assert.match(js, /ensurePrimaryNav\(replacement\)/);
  assert.match(js, /function ensureMobileConsultationCTA\(\)/);
});

test("supporting pages distinguish pending appointments from consultation follow-up", () => {
  const about = file("about.html");
  assert.ok(about.indexOf('<section class="about-client-experience"') < about.indexOf('<section class="about-origin"'));
  assert.match(about, /Care That Fits Your Needs/);
  const newClients = file("new-clients.html");
  assert.match(newClients, /Request an appointment through our scheduling portal/);
  assert.match(newClients, /If you would prefer to speak with Stonebridge before requesting an appointment/);
  assert.ok(newClients.includes('href="/contact.html#inquiry-form">Request a Free Consultation</a>'));
  const team = file("team.html");
  assert.match(team, /Find the right clinician/);
  assert.ok(team.includes("Appointment requests remain pending until clinical fit and availability are confirmed."));
  const services = file("services.html");
  assert.match(services, /Not Sure Where to Start\?/);
  assert.ok(services.includes('href="/contact.html#inquiry-form">Request a Free Consultation</a>'));
  const fees = file("fees-insurance.html");
  assert.match(fees, /<h2 id="fee-schedule">Standard therapy fees<\/h2>/);
  assert.ok(fees.includes('href="#payment-options">See accepted insurance</a>'));
  assert.ok(!fees.includes('href="#payment-options">View Accepted Insurance and Fees</a>'));
});

test("consultation delivery code is exactly unchanged by conversion project", () => {
  const client = file("consultation-request.js");
  const api = file("api/consultation-request.mjs");
  assert.ok(client.includes('fetch("/api/consultation-request"'));
  assert.ok(client.includes("receipt.submitted!==true"));
  assert.ok(api.includes('https://api.resend.com/emails'));
  assert.ok(api.includes('process.env.RESEND_API_KEY'));
  assert.doesNotMatch(file("contact.html"), /Open Email Draft|Copy your prepared request/);
});
