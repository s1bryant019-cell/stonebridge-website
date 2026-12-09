import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const read=p=>readFileSync(new URL('../'+p,import.meta.url),'utf8');
const h=read('professional-inquiry.html'),js=read('professional-inquiry.js'),form=h.match(/<form\b[\s\S]*?<\/form>/)[0];
test('Phase 6A is non-delivering and isolated from patient workflows',()=>{
 assert.match(h,/Submission is disabled/);assert.match(js,/NOT been submitted or sent/);
 assert.match(form,/method="post"/);assert.match(form,/id="pi-controls" disabled/);
 assert.doesNotMatch(form,/\bname=|type="file"|type="submit"|<textarea/);
 assert.doesNotMatch(js,/\bfetch\s*\(|XMLHttpRequest|sendBeacon|WebSocket|localStorage|sessionStorage|indexedDB|document\.cookie|console\.|\bbody=/);
 assert.match(js,/e\.preventDefault\(\)/);assert.match(h,/connect-src 'none'/);assert.match(h,/form-action 'none'/);
 assert.match(h,/noindex,nofollow,noarchive/);assert.doesNotMatch(h,/<script[^>]+src="https?:/);assert.doesNotMatch(h,/fonts\.googleapis|fonts\.gstatic/);
 assert.doesNotMatch(read('sitemap.xml'),/professional-inquiry/);
 const headers=JSON.parse(read('vercel.json')).headers.find(x=>x.source==='/professional-inquiry.html').headers;
 assert.ok(headers.some(x=>x.key==='Content-Security-Policy'&&x.value.includes("frame-ancestors 'none'")));
 assert.ok(headers.some(x=>x.key==='Cache-Control'&&x.value.includes('no-store')));
});
test('Phase 6A all service links and existing email fallbacks are preserved',()=>{
 for(const [code,path,label,subject,fee] of [["assessment-report","assessment-report-support.html","Psychological Assessment Report Drafting & Review","Assessment Report Support Inquiry","$300 per hour","Requesting evaluator retains responsibility for assessment procedures, interpretation, conclusions and release."],["external-supervision","external-clinical-supervision.html","External Clinical Supervision","External Clinical Supervision Inquiry","$200 per hour","Eligible external counselors and trainees only; requirements and written agreement must be confirmed."],["clinical-consultation","individual-clinical-consultation.html","Individual Clinical Consultation","Individual Clinical Consultation Inquiry","$200 per hour","Advisory consultation only; requesting clinician retains responsibility. Not emergency coverage."],["scholarly-review","academic-scholarly-review.html","Academic & Scholarly Review","Academic and Scholarly Review Inquiry","$200 per hour","Conceptual and editorial feedback on original work; no ghostwriting or guaranteed outcomes."],["education-speaking","professional-education-speaking.html","Professional Education & Speaking","Professional Education and Speaking Inquiry","$450 per event","Custom engagements and multi-session programs individually scoped. CE credit only through an appropriate approved sponsor or qualifying collaboration."],["organization",null,"Organizational Professional Services","Organizational Professional Services Inquiry","Scope and fees confirmed individually.","Organizational scope and applicable qualifications confirmed before engagement."],["clinician-peer",null,"Clinician Peer Consultation Group","Clinician Peer Consultation Group Inquiry","Group fees confirmed before participation.","For practicing clinicians; clinical material must be appropriately de-identified."],["student-peer",null,"Student Peer Consultation Group","Student Peer Consultation Group Inquiry","Group fees confirmed before participation.","For graduate and doctoral trainees; peer consultation, not supervision. Clinical material must be appropriately de-identified."]]) {
   assert.ok(h.includes('value="'+code+'"'));assert.ok(js.includes(subject));assert.ok(js.includes(fee));
   for(const p of [path,'for-clinicians.html'].filter(Boolean)){
     const source=read(p);assert.ok(source.includes('professional-inquiry.html#service='+code));assert.ok(source.includes('mailto:info@stonebridgepsychgroup.com?subject='+encodeURIComponent(subject)));
   }
 }
 assert.match(h,/does not establish a professional engagement/);assert.match(h,/secure transfer arrangements/);assert.match(h,/forensic\.html/);
});
