import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,existsSync} from 'node:fs';
const read=p=>readFileSync(new URL('../'+p,import.meta.url),'utf8');
const email='info@stonebridgepsychgroup.com',cases=[["assessment-report-support.html","Assessment Report Support Inquiry","$300 per hour","writing-review"],["external-clinical-supervision.html","External Clinical Supervision Inquiry","$200 per hour","consultation-supervision"],["individual-clinical-consultation.html","Individual Clinical Consultation Inquiry","$200 per hour","clinical-consultation"],["academic-scholarly-review.html","Academic and Scholarly Review Inquiry","$200 per hour","scholarly-review"],["professional-education-speaking.html","Professional Education and Speaking Inquiry","$450 per event","professional-education"]],others=["Organizational Professional Services Inquiry","Clinician Peer Consultation Group Inquiry","Student Peer Consultation Group Inquiry"];
test('Phase 6 direct email retains all services, rates, subjects and confidentiality without collection',()=>{
 const hub=read('for-clinicians.html').match(/<main\b[\s\S]*?<\/main>/)[0];
 for(const [path,subject,fee,id] of cases){
  const html=read(path),main=html.match(/<main\b[\s\S]*?<\/main>/)[0],mail='mailto:'+email+'?subject='+encodeURIComponent(subject);
  const details=main.match(/<p class="phase6-email-details">[\s\S]*?<\/p>/)[0];
  assert.ok(details.includes(email)&&details.includes(subject));assert.ok(main.includes(fee));
  assert.equal(main.split('href="'+mail+'"').length-1,2);
  assert.ok(main.includes('Appropriate secure transfer arrangements must be established'));assert.ok(main.includes('Do not attach sensitive documents'));
  assert.ok(main.includes('professional role or credentials'));assert.ok(main.includes('timeline')||main.includes('timeframe'));
  const row=hub.match(new RegExp('<article class="(?:clinicians-service-row hub-service|service-row)" id="'+id+'"[\\s\\S]*?<\\/article>'))[0];
  assert.ok(row.includes('href="'+mail+'"'));assert.ok(row.includes('Email subject: <strong>'+subject+'</strong>'));
  assert.doesNotMatch(main,/<form\b|<input\b|<textarea\b|<select\b|professional-inquiry\.html|\/api\/|therapyportal\.com/i);
 }
 for(const subject of others)assert.ok(hub.includes('Email subject: <strong>'+subject+'</strong>')&&hub.includes('href="mailto:'+email+'?subject='+encodeURIComponent(subject)+'"'));
 assert.ok(hub.includes(email));assert.ok(hub.includes('An inquiry does not establish an engagement'));
 assert.doesNotMatch(hub,/<form\b|<input\b|<textarea\b|<select\b|professional-inquiry\.html|\/api\/|therapyportal\.com/i);
 assert.equal(existsSync(new URL('../professional-inquiry.html',import.meta.url)),false);
 assert.equal(existsSync(new URL('../professional-inquiry.js',import.meta.url)),false);
 assert.doesNotMatch(read('vercel.json'),/professional-inquiry/);
});
test('Phase 6 roadmap supersedes original numbering and preserves approval gates',()=>{
 const req=read('ops/stonebridge-owner-design-requirements.md');
 for(const p of ['Dr. Stephen W. Bryant','Founder & Clinical Director','8. Comprehensive Sitewide Design, Content & User Experience Optimization','9. Clinical Availability & Scheduling Reconciliation','10. Professional Services Marketing','11. Revenue Monitoring & Performance Optimization','highest design priority','representative design proposals','must not begin until Phases 8 and 9 are completed and accepted','PR #91','do not initiate Phase 8 or subsequent phases without separate authorization'])assert.ok(req.includes(p),p);
});
