import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const read=p=>readFileSync(new URL('../'+p,import.meta.url),'utf8');
const page='external-clinical-supervision.html',h=read(page),main=h.match(/<main\b[\s\S]*?<\/main>/)[0];
const inquiry='mailto:info@stonebridgepsychgroup.com?subject=External%20Clinical%20Supervision%20Inquiry';
test('Phase 5B eligibility, clinical supervision scope, written agreement, fee, safeguards and SEO',()=>{
 for(const phrase of ['External Clinical Supervision','$200 per hour','eligible counselors and trainees who are not employed by Stonebridge','professional, training, and licensure requirements permit','Dr. Stephen W. Bryant','Professional development and clinical reasoning','case formulation, therapeutic decision-making','Ethical and professional responsibilities','Reflective clinical practice','documentation requirements, supervisory expectations','written agreement','Eligibility and applicable requirements must be confirmed before supervision begins','distinct from informal consultation, psychotherapy, peer consultation, and employment at Stonebridge','There is no guarantee that supervision hours satisfy any particular licensure or training requirement','professional role, training or licensure pathway, supervision needs, and anticipated requirements','Please do not submit identifiable client information or confidential records through ordinary email','Appropriate secure transfer arrangements must be established'])assert.ok(main.includes(phrase),phrase);
 assert.equal((main.match(/<h1\b/g)||[]).length,1);
 assert.deepEqual([...new Set(main.match(/\$\d+[\d,.]*/g))],['$200']);
 assert.doesNotMatch(main,/doctoral internship|postdoctoral|subscription|discount|minimum commitment|package|therapyportal\.com|<form\b|Request an Appointment/i);
 assert.equal(main.split('href="'+inquiry+'">Inquire About External Supervision</a>').length-1,2);
 assert.ok(h.includes('rel="canonical" href="https://stonebridgepsychgroup.com/'+page+'"'));
 assert.ok(h.includes('property="og:url" content="https://stonebridgepsychgroup.com/'+page+'"'));
 assert.ok(read('sitemap.xml').includes('https://stonebridgepsychgroup.com/'+page));
 const hub=read('for-clinicians.html').match(/<article class="(?:clinicians-service-row hub-service|service-row)" id="consultation-supervision"[\s\S]*?<\/article>/)[0];
 assert.ok(hub.includes('href="/'+page+'"'));assert.ok([...hub.matchAll(/<a\b[^>]*href="([^"]+)"[^>]*>([^<]+)<\/a>/g)].some(m=>m[1]===inquiry&&m[2]==="Inquire About External Supervision"));
 assert.ok(read('script.js').includes("var externalSupervision = page === '"+page+"'"));
});
