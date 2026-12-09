import assert from 'node:assert/strict';
import {chromium,firefox,webkit} from 'playwright';
import AxeBuilder from '@axe-core/playwright';
import fs from 'node:fs';
const base='http://127.0.0.1:8001',path='/professional-inquiry.html',out='phase6a-proof';
const services=[
['assessment-report','assessment-report-support.html','$300 per hour','Assessment Report Support Inquiry'],
['external-supervision','external-clinical-supervision.html','$200 per hour','External Clinical Supervision Inquiry'],
['clinical-consultation','individual-clinical-consultation.html','$200 per hour','Individual Clinical Consultation Inquiry'],
['scholarly-review','academic-scholarly-review.html','$200 per hour','Academic and Scholarly Review Inquiry'],
['education-speaking','professional-education-speaking.html','$450 per event','Professional Education and Speaking Inquiry'],
['organization','for-clinicians.html','Scope and fees confirmed individually','Organizational Professional Services Inquiry'],
['clinician-peer','for-clinicians.html','Group fees confirmed before participation','Clinician Peer Consultation Group Inquiry'],
['student-peer','for-clinicians.html','Group fees confirmed before participation','Student Peer Consultation Group Inquiry']];
fs.mkdirSync(out,{recursive:true});const results=[];
const mail=s=>'mailto:info@stonebridgepsychgroup.com?subject='+encodeURIComponent(s);
for(const [engineName,engine] of Object.entries({chromium,firefox,webkit})){
 const browser=await engine.launch({headless:true});
 try{
  for(const width of [1440,1280,768,390,320]){
   const ctx=await browser.newContext({viewport:{width,height:900},reducedMotion:'reduce'});
   await ctx.route('**/*',r=>r.request().url().startsWith(base+'/')?r.continue():r.abort());
   const p=await ctx.newPage(),errors=[];p.on('pageerror',e=>errors.push(e.message));
   // Check all eight source routes, original mailto links and context at each viewport.
   for(const [code,source,fee,subject] of services){
     await p.goto(base+'/'+source,{waitUntil:'load'});
     const a=p.locator('main a[href="professional-inquiry.html#service='+code+'"]');assert.equal(await a.count(),1);
     assert.ok(await p.locator('main a[href="'+mail(subject)+'"]').count()>0);
     await a.scrollIntoViewIfNeeded();await a.focus();assert.ok(await a.evaluate(e=>document.activeElement===e));await p.keyboard.press('Enter');
     await p.waitForURL(base+path+'#service='+code);
     await p.waitForFunction(()=>!document.getElementById('pi-controls').disabled&&document.querySelector('header.sb-global-header'));
     assert.equal(await p.locator('#pi-service').inputValue(),code);
     assert.ok((await p.locator('#pi-fee').innerText()).includes(fee));
     assert.equal(await p.locator('#pi-email-fallback').getAttribute('href'),mail(subject));
   }
   await p.goto(base+path+'#service=external-supervision',{waitUntil:'load'});
   await p.waitForFunction(()=>!document.getElementById('pi-controls').disabled&&document.querySelector('header.sb-global-header'));
   assert.equal(await p.locator('header nav a[href="for-clinicians.html"]').getAttribute('aria-current'),'page');
   assert.equal(await p.locator('header .header-cta a').getAttribute('href'),mail('Professional Services Inquiry'));
   assert.equal(await p.locator('a[href*="/appointments/availability"]').count(),0);assert.equal(await p.locator('.sb-mobile-consultation-cta').count(),0);
   assert.equal(await p.locator('input[type=file],form [name],form button[type=submit]').count(),0);
   await p.waitForFunction(()=>document.getElementById('pi-service').value==='external-supervision'&&!document.getElementById('pi-supervision').hidden);
   assert.ok(await p.locator('#pi-supervision').isVisible());assert.ok(!(await p.locator('#pi-education').isVisible()));
   await p.locator('#pi-pathway').selectOption('Counselor licensure pathway');
   await p.locator('#pi-service').selectOption('organization');
   await p.locator('#pi-scope').selectOption('Presentation, workshop or training');
   assert.ok(await p.locator('#pi-education').isVisible());assert.equal(await p.locator('#pi-pathway').inputValue(),'');
   await p.locator('#pi-service').selectOption('education-speaking');
   await p.locator('#pi-review').click();assert.equal(await p.locator('#pi-name').getAttribute('aria-invalid'),'true');
   assert.ok(await p.locator('#pi-name').evaluate(e=>document.activeElement===e));
   // No requests, data in URL, storage or email body after filling fictional data.
   const requests=[];p.on('request',r=>requests.push({url:r.url(),method:r.method(),post:r.postData()}));
   const before=p.url();const storage=await p.evaluate(()=>[localStorage.length,sessionStorage.length,document.cookie]);
   await p.locator('#pi-name').fill('Synthetic Example');await p.locator('#pi-role').fill('Fictional training coordinator');await p.locator('#pi-organization').fill('Example organization');await p.locator('#pi-email').fill('not-an-email');await p.locator('#pi-scope').selectOption('Presentation, workshop or training');await p.locator('#pi-timeframe').selectOption('Within three months');
   await p.locator('#pi-audience').selectOption('Clinical team');await p.locator('#pi-objectives').selectOption('Caseloads, boundaries or sustainable practice');await p.locator('#pi-format').selectOption('Workshop');await p.locator('#pi-attendance').selectOption('25–50');await p.locator('#pi-ce').selectOption('Not requested');await p.locator('#pi-ack').check();
   await p.locator('#pi-review').click();assert.equal(await p.locator('#pi-email').getAttribute('aria-invalid'),'true');
   await p.locator('#pi-email').fill('synthetic@example.invalid');
   await p.locator('#pi-review').focus();await p.keyboard.press('Enter');
   assert.ok((await p.locator('#pi-status').innerText()).includes('NOT been submitted or sent'));
   assert.equal(p.url(),before);assert.deepEqual(await p.evaluate(()=>[localStorage.length,sessionStorage.length,document.cookie]),storage);
   assert.equal(await p.locator('#pi-email-fallback').getAttribute('href'),mail('Professional Education and Speaking Inquiry'));
   assert.equal(requests.filter(r=>r.method!=='GET'||r.post||/Synthetic|synthetic%40|example\.invalid/.test(r.url)).length,0);
   // Native submit is prevented, no network transmission.
   await p.locator('form').evaluate(f=>f.requestSubmit());assert.ok((await p.locator('#pi-status').innerText()).includes('NOT been submitted or sent'));
   assert.equal(requests.filter(r=>r.method!=='GET').length,0);
   await p.locator('#pi-clear').click();assert.equal(await p.locator('#pi-name').inputValue(),'');assert.equal(await p.locator('#pi-email').inputValue(),'');
   assert.ok(!(await p.locator('#pi-education').isVisible()));assert.ok(await p.locator('#pi-supervision').isVisible());
   await p.locator('#pi-service').selectOption('education-speaking');
   await p.evaluate(()=>scrollTo({top:0,behavior:'instant'}));await p.evaluate(()=>document.fonts.ready);
   assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth>innerWidth+1),false,engineName+' '+width);
   const axe=await new AxeBuilder({page:p}).withTags(['wcag2a','wcag2aa','wcag21a','wcag21aa','wcag22aa']).analyze();
   assert.deepEqual(axe.violations.map(v=>({id:v.id,nodes:v.nodes.map(n=>n.target)})),[]);
   assert.deepEqual(errors,[]);
   if(engineName==='chromium'&&[1440,390,320].includes(width))await p.screenshot({path:out+'/inquiry-'+width+'.png',fullPage:true,animations:'disabled'});
   results.push({engineName,width,sourceRoutes:8,conditional:true,validation:true,keyboard:true,noTransmission:true,noStorage:true,axeViolations:0,overflow:false});fs.writeFileSync(out+'/results.json',JSON.stringify(results,null,2));await ctx.close();
  }
  const ctx=await browser.newContext({javaScriptEnabled:false});const p=await ctx.newPage();await p.goto(base+path);assert.equal(await p.locator('#pi-controls').isDisabled(),true);assert.equal(await p.locator('#pi-email-fallback').getAttribute('href'),mail('Professional Services Inquiry'));await ctx.close();
 }finally{await browser.close();}
}
console.log(JSON.stringify({cases:results.length,serviceRouteChecks:results.reduce((n,x)=>n+x.sourceRoutes,0),violations:0,noJavascriptFallback:3}));
