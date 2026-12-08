import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
const read = path => fs.readFileSync(new URL('../'+path,import.meta.url),'utf8');
const listing='https://www.indeed.com/viewjob?jk=c611e2a12b9f6895&amp;from=shareddesktop_copy';
const pages=['home-current.html','index.html','about.html','team.html','team-founder.html','team-jasmine-wilson.html','services.html','adult-therapy.html','adolescent-therapy.html','individual-therapy.html','couples-therapy.html','family-therapy.html','parent-support.html','group-therapy.html','fees-insurance.html','for-clinicians.html','portal.html','contact.html','privacy-information.html','careers.html','new-clients.html','assessment.html','forensic.html'];
test('LCPC opportunity has owner-approved details and an active Indeed application link',()=>{
 const h=read('careers.html');
 for(const expected of ['Licensed Clinical Professional Counselor (LCPC)','Private Practice &amp; Clinical Leadership Opportunity','Oak Brook, Illinois','Part-time with potential for growth','Anticipated start: February 2027','Estimated $65–$95 per reimbursed clinical session','Telehealth and anticipated in-person opportunities','Additional compensation for approved clinical supervision and training responsibilities','independently licensed LCPC','referral relationships','billing, credentialing, administrative infrastructure','office availability and caseload volume are not guaranteed','data-application-status="open"','data-application-url="'+listing+'"','Applications are managed through Indeed.']) assert.ok(h.includes(expected),expected);
 assert.ok(h.includes('href="'+listing+'" target="_blank" rel="noopener noreferrer" aria-describedby="lcpc-application-status">View Full Position &amp; Apply on Indeed</a>'));
 assert.equal((h.match(/<a[^>]*href="https:\/\/www\.indeed\.com/g)||[]).length,1);
 assert.doesNotMatch(h,/therapist-dcc3ac4028419732|\$55–\$95\/hour|Applications pending|Applications are not yet open/);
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
  assert.match(h,/script\.js\?v=20261208navphase2/,page);
 }
 const js=read('script.js'),core=read('script-core.js');
 assert.ok(js.includes("navLink('careers.html','Careers','careers',active)"));
 assert.ok(js.includes("['careers.html','Careers']"));
 assert.ok(js.includes("script-core.js?v=20261208navphase2"));
 assert.ok(core.includes("link.href = 'careers.html'"));
 assert.doesNotMatch(core,/querySelectorAll\('a\[href="careers\.html"\]'\)\)\.forEach/);
});

test('professional and forensic routes have adjacent independent static links and matching footer labels',()=>{
 const expected=['index.html','about.html','team.html','services.html','new-clients.html','fees-insurance.html','for-clinicians.html','forensic.html','careers.html','portal.html'];
 for(const page of pages){
  const h=read(page),nav=h.match(/<nav\b[^>]*class=["'][^"']*\bmenu\b[^"']*["'][^>]*>[\s\S]*?<\/nav>/i)?.[0],foot=h.match(/<footer\b[^>]*>[\s\S]*?<\/footer>/i)?.[0];
  const primary=nav.replace(/<div\b[^>]*class="dropdown-menu services-dropdown-menu"[^>]*>[\s\S]*?<\/div>/g,'');
  assert.deepEqual(Array.from(primary.matchAll(/<a\b[^>]*href="([^"]+)"/g),m=>m[1]),expected,page);
  for(const [href,label] of [['for-clinicians.html','Professional Services'],['forensic.html','Forensic Services']]){
   assert.ok(new RegExp('<a[^>]*href="'+href+'"[^>]*>'+label+'</a>').test(primary),page+' '+label);
   assert.ok(new RegExp('<a[^>]*href="'+href+'"[^>]*>'+label+'</a>').test(foot),page+' footer '+label);
  }
  if(page==='forensic.html'||page==='for-clinicians.html'){
   assert.match(primary,new RegExp('<a href="'+page+'" class="active" aria-current="page">'));
   assert.equal((primary.match(/aria-current="page"/g)||[]).length,1,page+' independent active state');
  }
 }
 const js=read('script.js');
 assert.ok(js.includes("if (page === 'forensic.html') return 'forensic';"));
 assert.ok(js.includes("navLink('for-clinicians.html','Professional Services','professionals',active)"));
 assert.ok(js.includes("navLink('forensic.html','Forensic Services','forensic',active)"));
 const section=h=>h.match(/<section class="home-professional-services"[\s\S]*?<\/section>/)?.[0];
 assert.ok(section(read('home-current.html')));
 assert.equal(section(read('home-current.html')),section(read('index.html')));
});
