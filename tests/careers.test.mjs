import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
const read = path => fs.readFileSync(new URL('../'+path,import.meta.url),'utf8');
const listing='https://www.indeed.com/viewjob?jk=c611e2a12b9f6895&amp;from=shareddesktop_copy';
const grouped = h => h.includes('data-sb8-navigation="true"');
const groupNavs = h => [...h.matchAll(/<nav\b[^>]*aria-label="(?:Primary navigation|Compact navigation)"[^>]*>[\s\S]*?<\/nav>/g)].map(m=>m[0]);
const pages=['education-training.html','home-current.html','index.html','about.html','team.html','team-founder.html','team-jasmine-wilson.html','services.html','adult-therapy.html','adolescent-therapy.html','individual-therapy.html','couples-therapy.html','family-therapy.html','parent-support.html','group-therapy.html','fees-insurance.html','for-clinicians.html','portal.html','contact.html','privacy-information.html','careers.html','new-clients.html','assessment.html','forensic.html'];
test('LCPC opportunity has owner-approved details and an active Indeed application link',()=>{
 const h=read('careers.html');
 for(const expected of ['Licensed Clinical Professional Counselor (LCPC)','Part-time private practice in Illinois','Remote via telehealth in Illinois, with potential for hybrid work in Oak Brook','Flexible schedule, initially 5–15 clinical hours per week','Flexible start following onboarding and credentialing','Estimated $65–$95 per reimbursed psychotherapy session','Current opportunity · Now interviewing','mutually agreed date following onboarding, contracting and applicable credentialing requirements','Optional, separately compensated supervision and training responsibilities for qualified clinicians, subject to approval','independently licensed Illinois LCPCs','existing caseload or referral network','Prior private practice experience is welcome but not required','referral relationships','billing, credentialing, administrative support, TherapyNotes','Future in-person opportunities in Oak Brook are contingent on office opening. Caseload volume and earnings are not guaranteed','data-application-status="open"','data-application-url="'+listing+'"','Applications are managed through Indeed.']) assert.ok(h.includes(expected),expected);
 assert.ok(h.includes('href="'+listing+'" target="_blank" rel="noopener noreferrer" aria-describedby="lcpc-application-status">View Full Position &amp; Apply on Indeed</a>'));
 assert.equal((h.match(/<a[^>]*href="https:\/\/www\.indeed\.com/g)||[]).length,1);
 assert.doesNotMatch(h,/therapist-dcc3ac4028419732|\$55–\$95\/hour|February 2027|Applications pending|Applications are not yet open/);
 assert.doesNotMatch(h,/<form\b/);
});
test('future pathways are separate from current recruitment and not advertised as open',()=>{
 const h=read('careers.html');const s=h.split('id="future-opportunities"')[1].split('</section>')[0];
 assert.doesNotMatch(s,/doctoral practicum training/i);
 assert.ok(h.includes('2027–2028 doctoral therapy practicum and ACEPT application dates'));
 for(const expected of ['Independently licensed clinical practice','Clinical supervision and mentorship','Psychological assessment and testing','Postdoctoral clinical training','not currently open positions or confirmed training placements'])assert.ok(s.includes(expected),expected);
});
test('shared navigation and footer preserve Careers, with static fallback and new cache version',()=>{
 for(const page of pages){
  const h=read(page),nav=h.match(/<nav\b[^>]*class=["'][^"']*\bmenu\b[^"']*["'][^>]*>[\s\S]*?<\/nav>/i)?.[0],foot=h.match(/<footer\b[^>]*>[\s\S]*?<\/footer>/i)?.[0];
  if(grouped(h)){const ns=groupNavs(h);assert.equal(ns.length,2,page);for(const n of ns)assert.ok(n.includes('href="/careers.html"'),page+' static grouped nav');}else assert.ok(nav?.includes('href="careers.html"'),page+' static nav');
  assert.ok(foot?.includes('href="careers.html"'),page+' static footer');
  assert.match(h,page==='fees-insurance.html'?/script\.js\?v=20261210fees101/:grouped(h)?/script\.js\?v=20261209phase8b1/:/script\.js\?v=20261208navphase2/,page);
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
  if(grouped(h)){const ns=groupNavs(h);assert.equal(ns.length,2,page);for(const n of ns){const links=[...n.matchAll(/<a\b[^>]*href="([^"]+)"/g)].map(m=>m[1]);const expected=['/services.html','/new-clients','/fees-insurance.html','/contact.html#inquiry-form','/team.html#clinicians','/team-founder.html','/team-jasmine-wilson.html','/for-clinicians.html','/forensic.html','/about.html','/education-training.html','/careers.html','/privacy-information.html','/portal.html'];const pageExpected=page==='fees-insurance.html'?expected.filter(h=>!['/team-founder.html','/team-jasmine-wilson.html'].includes(h)):expected;assert.deepEqual(links.slice(0,pageExpected.length),pageExpected,page+' grouped order');if(page==='fees-insurance.html'){assert.doesNotMatch(n,/team-founder\.html|team-jasmine-wilson\.html/);assert.match(n,/>Meet our team<\/a>/);}assert.match(n,/<a href="\/for-clinicians\.html"[^>]*>Professional services<\/a><a href="\/forensic\.html"[^>]*>Forensic services<\/a>/);}for(const [href,label] of [['for-clinicians.html','Professional Services'],['forensic.html','Forensic Services']])assert.ok(new RegExp('<a[^>]*href="'+href+'"[^>]*>'+label+'</a>').test(foot),page+' footer '+label);continue;}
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
 const section=h=>h.match(/<section class="section professional-spread"[\s\S]*?<\/section>/)?.[0];
 assert.ok(section(read('home-current.html')));
 assert.equal(section(read('home-current.html')),section(read('index.html')));
});
