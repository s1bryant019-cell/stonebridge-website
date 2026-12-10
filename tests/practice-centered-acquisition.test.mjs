import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const read=p=>readFileSync(new URL('../'+p,import.meta.url),'utf8');
const main=p=>read(p).match(/<main\b[\s\S]*?<\/main>/)[0];
const booking='https://www.therapyportal.com/p/stonebridge60634/appointments/availability/';
test('founder-first ordering is permanent on both homepage sources and team',()=>{
 for(const p of ['home-current.html','index.html','team.html']){
  const h=main(p), first=h.indexOf('data-clinician="bryant" data-availability="caseload-full"'), second=h.indexOf('data-clinician="wilson" data-availability="accepting-new-clients"');
  assert.ok(first>=0&&second>first,p);assert.ok(h.includes('Founder &amp; Clinical Director'));assert.ok(h.includes('founder-environmental.png'));assert.ok(h.includes('jasmine-wilson-headshot.png'));
 }
});
test('founder care section preserves closed caseload and separates patient and professional paths',()=>{
 const h=main('team-founder.html'), section=h.match(/<section class="study-practical" id="practical-details" aria-labelledby="founder-psychotherapy-availability-title">[\s\S]*?<\/section>/)[0];
 for(const s of ["Continuing care through Stonebridge.","he is not accepting routine new psychotherapy clients.","She provides services under Dr. Bryant's clinical supervision.","Jasmine provides individual psychotherapy for adolescents ages 12 and older and adults",'href="/team-jasmine-wilson.html">Meet Jasmine Wilson','href="/team.html#clinicians">Explore our clinicians','Explore Professional Services','Explore Forensic Services','href="/portal.html">Existing client portal'])assert.ok(section.includes(s),s);
 assert.ok(!h.includes(booking));assert.equal(h.split('Psychotherapy Caseload Currently Full').length-1,1);
});
test('individual psychotherapy pages retain founder-first order and verified Jasmine scope',()=>{
 for(const p of ['adult-therapy.html','adolescent-therapy.html']){
  const h=main(p), s=h.match(/<section class="individual-section paper" aria-labelledby="individual-clinicians-title">[\s\S]*?<\/section>/)[0];
  assert.ok(s.indexOf('href="team-founder.html"')<s.indexOf('href="team-jasmine-wilson.html"'));
  assert.ok(s.includes('Accepting New Clients'));assert.ok(s.includes('individual psychotherapy for '+(p==='adult-therapy.html'?'adults':'adolescents ages 12 and older')));
  assert.ok(s.includes('subject to clinical fit and confirmed availability'));assert.ok(s.includes('Psychotherapy Caseload Currently Full'));
 }
 const n=main('new-clients.html');assert.ok(n.includes('Stonebridge welcomes new psychotherapy inquiries.'));assert.ok(n.includes("Dr. Bryant's personal psychotherapy caseload is currently full."));assert.ok(n.indexOf(booking)<n.indexOf('href="team.html#clinicians"'));assert.ok(n.includes('Appointments are subject to clinical fit, availability and confirmation.'));assert.ok(n.includes('href="/contact.html#inquiry-form"'));assert.ok(n.includes('without your knowledge and consent'));
});
