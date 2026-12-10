import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const page = path => readFileSync(new URL("../" + path, import.meta.url), "utf8");

test("mobile anchor destinations clear the sticky site header", () => {
  const anchors = {
    "individual-therapy.html": ["adult-therapy", "adolescent-therapy"],
    "group-therapy.html": ["groups-forming", "how-groups-form", "before-joining"],
    "services.html": ["services-offered"],
    "team.html": ["clinicians"]
  };
  const css=page("phase8b-navigation.css"), js=page("phase8b-navigation.js");
  assert.match(css,/scroll-padding-block-start:var\(--sb-anchor-clearance,var\(--sb-anchor-fallback\)\)/);
  assert.match(css,/scroll-margin-top:0!important;scroll-margin-block-start:0!important/);
  assert.match(js,/getBoundingClientRect\(\)\.height\)\+13/);
  assert.match(js,/ResizeObserver/);
  for(const [file,ids] of Object.entries(anchors)){
    const html=page(file);
    assert.match(html,/phase8b-navigation\.css\?v=20261210w1/);
    assert.match(html,/phase8b-navigation\.js\?v=20261210w1/);
    for(const id of ids)assert.ok(html.includes('id="'+id+'"'),file+' '+id);
  }
});

test("desktop and mobile versions of the shared hero descriptions are intentionally exclusive", () => {
  const services = page("services.html");
  const team = page("team.html");
  assert.match(services, /\.services-hero-title-desktop,\s*body\.services-page \.services-hero-description-desktop \{ display:none; \}/);
  assert.match(services, /@media \(min-width:1101px\)/);
  assert.match(services, /\.services-hero-title-default,\s*body\.services-page \.services-hero-description-default \{ display:none; \}/);
  assert.equal((team.match(/<p class="lede">/g)||[]).length,1);assert.match(team,/secure telehealth throughout Illinois/);assert.doesNotMatch(team,/team-hero-lede-(?:desktop|default)/);
});

test("clinician scheduling information remains available at mobile widths", () => {
  const founder = page("team-founder.html");
  const jasmine = page("team-jasmine-wilson.html");
  assert.match(founder, /<summary>Professional working hours<\/summary>/);assert.match(founder,/do not indicate availability for new psychotherapy clients/);
  assert.match(founder, /class="founder-availability-grid"/);
  assert.match(jasmine, /<strong>Friday<\/strong><span>4:00–6:00 PM CT<\/span>/);assert.match(jasmine,/<strong>Saturday<\/strong><span>8:00 AM–12:00 PM CT<\/span>/);
  assert.match(jasmine, /class="cp-availability"/);
});

test("consultation scripts do not leave escaped newline characters in page text", () => {
  const contact = page("contact.html");
  assert.doesNotMatch(contact, /<script src="script\.js[^"]*"><\/script>\\n\s*<script/);
  assert.match(contact, /<script src="script\.js[^"]*"><\/script>\n\s*<script src="consultation-request\.js/);
});

test("tablet menu preserves appointment access at 761 through 960 pixels", () => {
  const css = page("stonebridge-brand-sync.css");
  const app = page("script.js");
  assert.match(css, /@media \(min-width:761px\) and \(max-width:960px\)/);
  assert.match(css, /\.menu-wrap\.open \.header-cta/);
  assert.match(css, /display:block!important/);
  assert.match(app, /Request an Appointment/);
  assert.match(app, /menu-wrap/);
});
