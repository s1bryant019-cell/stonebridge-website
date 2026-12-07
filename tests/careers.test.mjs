import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
const read = path => fs.readFileSync(new URL('../'+path,import.meta.url),'utf8');
const listing='https://www.indeed.com/job/licensed-clinical-professional-counselor-lcpc-c611e2a12b9f6895';
const pages=['home-current.html','index.html','about.html','team.html','team-founder.html','team-jasmine-wilson.html','services.html','adult-therapy.html','adolescent-therapy.html','individual-therapy.html','couples-therapy.html','family-therapy.html','parent-support.html','group-therapy.html','fees-insurance.html','for-clinicians.html','portal.html','contact.html','privacy-information.html','careers.html','new-clients.html','assessment.html','forensic.html'];
test('LCPC opportunity has owner-approved details and a pending, non-navigable Indeed action',()=>{
 const h=read('careers.html');
 for(const expected of ['Licensed Clinical Professional Counselor (LCPC)','Private Practice &amp; Clinical Leadership Opportunity','Oak Brook, Illinois','Part-time with potential for growth','Anticipated start: February 2027','Estimated $65–$95 per reimbursed clinical session','Telehealth and anticipated in-person opportunities','Additional compensation for approved clinical supervision and training responsibilities','independently licensed LCPC','referral relationships','billing, credentialing, administrative infrastructure','office availability and caseload volume are not guaranteed','data-application-status="pending"','data-application-url="'+listing+'"','Applications are not yet open.']) assert.ok(h.includes(expected),expected);
 assert.match(h,/<button[^>]*disabled[^>]*>View Full Position &amp; Apply on Indeed<\/button>/);
 assert.doesNotMatch(h,/<a[^>]*href="https:\/\/www\.indeed\.com|therapist-dcc3ac4028419732|\$55–\$95\/hour/);
 assert.doesNotMatch(h,/<form\b/);
});
test('future pathways are separate from current recruitment and not advertised as open',()=>{
 const h=read('careers.html');const s=h.split('id="future-opportunities"')[1].split('</section>')[0];
 for(const expected of ['Independently licensed clinical practice','Clinical supervision and mentorship','Psychological assessment and testing','Doctoral practicum training','Postdoctoral clinical training','not currently open positions or confirmed training placements'])assert.ok(s.includes(expected),expected);
});
test('shared navigation and footer preserve Careers, with static fallback and new cache version',()=>{
 for(const page of pages){
  const h=read(page),nav=h.match(/<nav\b[^>]*class=["'][^"']*\bmenu\b[^"']*["'][^>]*>[\s\S]*?<\/nav>/i)?.[0],foot=h.match(/<footer\b[^>]*>[\s\S]*?<\/footer>/i)?.[0];
  assert.ok(nav?.includes('href="careers.html"'),page+' static nav');
  assert.ok(foot?.includes('href="careers.html"'),page+' static footer');
  assert.match(h,/script\.js\?v=20261207careers1/,page);
 }
 const js=read('script.js'),core=read('script-core.js');
 assert.ok(js.includes("navLink('careers.html','Careers','careers',active)"));
 assert.ok(js.includes("['careers.html','Careers']"));
 assert.ok(js.includes("script-core.js?v=20261207careers1"));
 assert.ok(core.includes("link.href = 'careers.html'"));
 assert.doesNotMatch(core,/querySelectorAll\('a\[href="careers\.html"\]'\)\)\.forEach/);
});
