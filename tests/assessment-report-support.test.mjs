import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const read=p=>readFileSync(new URL('../'+p,import.meta.url),'utf8');
const page='assessment-report-support.html',h=read(page),main=h.match(/<main\b[\s\S]*?<\/main>/)[0];
const inquiry='mailto:info@stonebridgepsychgroup.com?subject=Assessment%20Report%20Support%20Inquiry';
test('Phase 5A exact service scope, responsibilities, pricing, confidentiality and SEO',()=>{
 for(const phrase of ['Psychological Assessment Report Drafting &amp; Review','$300 per hour','psychologists and psychological assessment practices','Report drafting and revision','Integration of supplied information','Editorial review','assessment procedures, data, interpretation, diagnosis, and conclusions','signature, and release','does not constitute psychological testing or an independent psychological evaluation','does not become the evaluator of record','Appropriate secure transfer arrangements must be established','Dr. Stephen W. Bryant'])assert.ok(main.includes(phrase),phrase);
 assert.equal((main.match(/<h1\b/g)||[]).length,1);
 assert.ok(h.includes('rel="canonical" href="https://stonebridgepsychgroup.com/'+page+'"'));
 assert.ok(read('sitemap.xml').includes('https://stonebridgepsychgroup.com/'+page));
 assert.ok(read('for-clinicians.html').includes('href="/'+page+'"'));
 assert.equal(main.split('href="'+inquiry+'"').length-1,2);
 assert.doesNotMatch(main,/therapyportal\.com|<form\b|Request an Appointment/);
 assert.ok(read('script.js').includes("var reportSupport = page === '"+page+"'"));
});
