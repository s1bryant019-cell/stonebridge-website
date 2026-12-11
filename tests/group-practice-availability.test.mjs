import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { POST } from '../api/consultation-request.mjs';

const read = path => readFileSync(new URL('../' + path, import.meta.url), 'utf8');
const founder = read('team-founder.html');
const booking = 'https://www.therapyportal.com/p/stonebridge60634/appointments/availability/';
const full = 'Psychotherapy Caseload Currently Full';

test('founder has closed psychotherapy status, professional hours and distinct paths', () => {
  assert.equal(founder.split(full).length - 1, 1);
  assert.doesNotMatch(founder, /Accepting new clients|Appointments outside these|Request an Appointment with Dr\. Bryant/i);
  assert.ok(!founder.includes(booking));
  assert.match(founder, /<summary>Professional working hours<\/summary>/);
  assert.match(founder, /<strong>Friday<\/strong><span>10:00 AM–5:00 PM/);
  assert.equal(founder.split("These hours reflect Dr. Bryant's general professional working schedule and do not indicate availability for new psychotherapy clients.").length - 1, 1);
  for (const [href,label] of [['team.html#clinicians','Explore Care at Stonebridge'],['for-clinicians.html','Explore Professional Services'],['portal.html','Client Portal']]) {
    assert.match(founder,new RegExp('href="/?'+href.replace(/[.]/g,'\\.')+'"[^>]*>'+label));
  }
});

test('both homepage sources and team render clinician-specific status with profiles retained', () => {
  for (const path of ['home-current.html','index.html','team.html']) {
    const html = read(path);
    assert.ok(html.includes('data-clinician="bryant" data-availability="caseload-full">' + full));
    assert.ok(html.includes('data-clinician="wilson" data-availability="accepting-new-clients">Accepting New Clients'));
    assert.match(html, /href="\/team-founder\.html"[^>]*>Meet Dr\. Bryant/);
    assert.ok(html.includes('href="/team-jasmine-wilson.html"'));
    assert.ok(html.includes(booking));
  }
});

test('intake is voluntary and professional route is distinct', () => {
  const intake = read('new-clients.html'), team = read('team.html'), contact = read('contact.html');
  for (const page of [intake,team]) {
    assert.ok(page.includes('without your knowledge and consent'));
    assert.ok(page.includes(booking));
    assert.ok(page.includes('fees-insurance.html'));
  }
  assert.doesNotMatch(contact, /<option[^>]*value="Dr\. Stephen/);
  assert.ok(contact.includes('Jasmine Wilson, LPC'));
  assert.match(contact, /not an appointment request or waitlist/);
  assert.ok(read('for-clinicians.html').includes('mailto:info@stonebridgepsychgroup.com?subject=Professional%20Services%20Inquiry'));
  assert.ok(read('portal.html').includes('https://www.therapyportal.com/p/stonebridge60634/'));
  const script = read('script.js');
  assert.ok(script.includes("if (page === 'team-founder.html') cta.href = 'team.html#clinicians'"));
  assert.ok(script.includes("professional ? 'Professional Services Inquiry'"));
});

test('stale or fabricated clinician preference is rejected before email delivery', async () => {
  for (const preferredClinician of ['Dr. Stephen W. Bryant, PsyD, LCPC', 'Unlisted clinician']) {
    const request = new Request('https://example.test/api/consultation-request', {
      method:'POST', headers:{origin:'https://example.test','content-type':'application/json'},
      body:JSON.stringify({fullName:'Synthetic Test',email:'test@example.invalid',phone:'',preferredContact:'',preferredClinician,availability:'',website:''})
    });
    const response = await POST(request);
    assert.equal(response.status,422);
    assert.deepEqual(await response.json(),{submitted:false});
  }
});


test('Jasmine accepts new clients with owner-confirmed telehealth patient hours', () => {
  const html = read('team-jasmine-wilson.html');
  assert.equal(html.split('data-clinician="wilson" data-availability="accepting-new-clients">Accepting New Clients').length - 1, 1);
  assert.equal(html.split('<strong>Friday</strong><span>4:00–6:00 PM CT</span>').length-1,1);
  assert.equal(html.split('<strong>Saturday</strong><span>8:00 AM–12:00 PM CT</span>').length-1,1);
  const main=html.match(/<main\b[\s\S]*?<\/main>/)[0];
  assert.doesNotMatch(main,/Tuesday|planned practice days|Hours pending confirmation|3:00–4:00 PM/i);
  assert.match(main,/telehealth only/i);
  assert.match(main,/individual psychotherapy · Adolescents 12\+ and adults · Illinois telehealth only/i);
  assert.match(main,/clinician fit and confirmed availability/);
  assert.ok(html.includes(booking));
});
