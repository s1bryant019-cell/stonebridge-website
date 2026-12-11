import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const read=p=>readFileSync(new URL('../'+p,import.meta.url),'utf8');
const h=read('for-clinicians.html');
const main=h.match(/<main\b[\s\S]*?<\/main>/)[0];
const rows=[...main.matchAll(/<article class="(?:clinicians-service-row hub-service|service-row)" id="([^"]+)"[\s\S]*?<\/article>/g)];
const expected=[
 ['writing-review','Psychological Assessment Report Drafting &amp; Review','$300 per hour','Inquire About Assessment Report Support','Assessment Report Support Inquiry'],
 ['consultation-supervision','External Clinical Supervision','$200 per hour','Inquire About External Supervision','External Clinical Supervision Inquiry'],
 ['clinical-consultation','Individual Clinical Consultation','$200 per hour','Request Clinical Consultation','Individual Clinical Consultation Inquiry'],
 ['scholarly-review','Academic &amp; Scholarly Review','$200 per hour','Request Scholarly Review','Academic and Scholarly Review Inquiry'],
 ['professional-education','Professional Education &amp; Speaking','$450 per event','Request a Presentation or Workshop','Professional Education and Speaking Inquiry']
];
test('Phase 3 service order, exact fees and service-specific inquiry paths',()=>{
 assert.equal(rows.length,5);
 for(const [i,[id,title,fee,cta,subject]] of expected.entries()){
  const [row,actual]=rows[i];assert.equal(actual,id);
  assert.ok(row.includes('>'+title+'</h3>'));const parts=fee.split(' ');assert.ok(row.includes('<span>'+parts[0]+'</span><small>'+parts.slice(1).join(' ')+'</small>'));
  assert.ok(row.includes('href="mailto:info@stonebridgepsychgroup.com?subject='+encodeURIComponent(subject)+'"'));assert.ok(row.includes('>'+cta+'</a>'));
  assert.equal([...row.matchAll(/href="mailto:[^"]+"/g)].length,1);assert.match(row,/class="phase6-email-subject"/);assert.doesNotMatch(row,/class="hub-qualifications"/);
 }
 const ids=[...main.matchAll(/\bid="([^"]+)"/g)].map(m=>m[1]);assert.equal(ids.length,new Set(ids).size);
 const nav=main.match(/<nav class="wrap sb8-hub-index"[\s\S]*?<\/nav>/)[0];
 assert.deepEqual([...nav.matchAll(/href="#([^"]+)"/g)].map(m=>m[1]),[...expected.map(x=>x[0]),'organizations','peer-groups','services']);
 for(const id of ['writing-review','consultation-supervision','professional-education','peer-groups','professional-fees'])assert.ok(ids.includes(id));
 assert.doesNotMatch(main,/therapyportal\.com|<form\b/);
});
test('Phase 3 preserves scope, inquiry privacy, peer groups, fee schedule and canonical',()=>{
 for(const phrase of ['first Friday of each month at 4:00 PM CT.','third Friday of each month at 6:00 PM CT.','Groups meet by secure video and clinical material must be appropriately de-identified.','The student group is peer consultation, not supervision.','who are not employed by Stonebridge','does not constitute psychological testing or an independent psychological evaluation.','rather than ghostwriting','appropriate approved sponsor or qualifying collaboration','does not make Stonebridge the author or evaluator of record.','Please do not submit identifiable clinical information or confidential records through ordinary email,','Appropriate secure transfer arrangements must be established before confidential materials are shared.','Fees for consultation groups, multi-session training, extensive report projects, and custom organizational work are confirmed before participation or services begin.','Professional services are led by Dr. Stephen W. Bryant, PsyD, a licensed clinical psychologist and founder of Stonebridge Psychological Group, with experience in clinical supervision, psychological assessment, complex case formulation, scholarly review and professional education.','href="/forensic.html"','subject=Clinician%20Peer%20Consultation%20Group%20Inquiry','subject=Student%20Peer%20Consultation%20Group%20Inquiry']) assert.ok(main.includes(phrase),phrase);
 assert.doesNotMatch(main,/personal psychotherapy caseload is currently full/i);
 assert.ok(main.indexOf('id="organizations"')>main.indexOf('id="professional-education"'));
 assert.ok(main.indexOf('id="peer-groups"')>main.indexOf('id="organizations"'));
 assert.deepEqual([...main.matchAll(/<div class="price"><span>([^<]+)<\/span>/g)].map(m=>m[1]),['$300','$200','$200','$200','$450']);
 assert.ok(h.includes('<title>Clinical Supervision, Consultation &amp; Review | Stonebridge</title>'));
 assert.ok(h.includes('<link rel="canonical" href="https://stonebridgepsychgroup.com/for-clinicians.html">'));
 assert.ok(h.includes('team-consultation-room-1600.webp'));
 assert.ok(read('script.js').includes("if (document.body && document.body.hasAttribute('data-professional-hub')) return;"));
 assert.ok(read('script-core.js').includes("if (!page || page.hasAttribute('data-professional-hub')) return;"));
});
