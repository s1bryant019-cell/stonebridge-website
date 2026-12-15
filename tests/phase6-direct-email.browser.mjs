import assert from 'node:assert/strict';
import {chromium,firefox,webkit} from 'playwright';
import AxeBuilder from '@axe-core/playwright';
import fs from 'node:fs';
const base='http://127.0.0.1:8001/',out='phase6-direct-email-proof',email='info@stonebridgepsychgroup.com',cases=[["assessment-report-support.html","Assessment Report Support Inquiry","$300 per hour","writing-review"],["external-clinical-supervision.html","External Clinical Supervision Inquiry","$200 per hour","consultation-supervision"],["individual-clinical-consultation.html","Individual Clinical Consultation Inquiry","$200 per hour","clinical-consultation"],["academic-scholarly-review.html","Academic and Scholarly Review Inquiry","$200 per hour","scholarly-review"],["professional-education-speaking.html","Professional Education and Speaking Inquiry","$450 per event","professional-education"]],subjects=["Assessment Report Support Inquiry","External Clinical Supervision Inquiry","Individual Clinical Consultation Inquiry","Academic and Scholarly Review Inquiry","Professional Education and Speaking Inquiry","Organizational Professional Services Inquiry","Clinician Peer Consultation Group Inquiry","Student Peer Consultation Group Inquiry"];
fs.mkdirSync(out,{recursive:true});// Firefox can return 43.999969px across a scroll boundary. Verify the actual CSS height in that case.
const results=[];
const mail=s=>'mailto:'+email+'?subject='+encodeURIComponent(s);
for(const [engineName,engine] of Object.entries({chromium,firefox,webkit})){
 const browser=await engine.launch({headless:true});
 try{
 for(const width of [1440,1280,768,390,320]){
  const ctx=await browser.newContext({viewport:{width,height:900},reducedMotion:'reduce'});await ctx.route('**/*',r=>r.request().url().startsWith(base)?r.continue():r.abort());
  const p=await ctx.newPage(),errors=[];p.on('pageerror',e=>errors.push(e.message));
  for(const [path,subject,fee] of [['for-clinicians.html',null,null],...cases]){
   await p.goto(base+path,{waitUntil:'load'});await p.waitForFunction(()=>document.querySelector('header.sb-global-header, header.sb8-header')&&document.getElementById('stonebridge-script-core'));await p.evaluate(()=>document.fonts.ready);
   assert.equal(await p.locator('main form, main input, main textarea, main select').count(),0);
   assert.equal(await p.locator('a[href*="/appointments/availability"], .sb-mobile-consultation-cta').count(),0);
   if(await p.locator('header.sb8-header').count()){const current=subject===null?'page':'location';for(const a of await p.locator('header.sb8-header nav a[href="/for-clinicians.html"]').all())assert.equal(await a.getAttribute('aria-current'),current);assert.equal(await p.locator('header.sb8-header nav a[href="/for-clinicians.html"]').count(),2);}else assert.equal(await p.locator('header nav a[href="for-clinicians.html"]').getAttribute('aria-current'),'page');
   const main=p.locator('main'),text=await main.innerText();
   if(subject){assert.ok(text.includes(fee));const details=main.locator('.phase6-email-details');assert.equal(await details.count(),1);assert.ok(await details.isVisible());assert.ok((await details.innerText()).includes(email));assert.ok((await details.innerText()).includes(subject));if(await p.locator('header.sb8-header').count()){const a=p.locator('header.sb8-header .header-action a,header.sb8-header .compact nav > a.button');assert.equal(await a.count(),2);for(const link of await a.all())assert.equal(await link.getAttribute('href'),mail(subject));}else assert.equal(await p.locator('header .header-cta a').getAttribute('href'),mail(subject));}
   else{assert.ok(text.includes(email));for(const s of subjects){const details=main.locator('p.phase6-email-subject').filter({hasText:'Email subject: '+s});assert.equal(await details.count(),1,s);assert.ok(await details.isVisible(),s);assert.equal((await details.textContent()).replace(/\s+/g,' ').trim(),'Email subject: '+s);}}
   const links=subject?main.locator('a[href="'+mail(subject)+'"]'):main.locator('a[href^="mailto:info@stonebridgepsychgroup.com?subject="]');
   assert.equal(await links.count(),subject?2:10);
   for(const a of await links.all()){assert.ok(await a.isVisible());await a.scrollIntoViewIfNeeded();await a.focus();assert.ok(await a.evaluate(e=>document.activeElement===e));const b=await a.boundingBox();assert.ok(b&&(b.height>=44 || (engineName==='firefox' && Math.abs(b.height-44)<0.0001 && await a.evaluate(el=>parseFloat(getComputedStyle(el).height)>=44)))&&b.x>=-1&&b.x+b.width<=width+1,JSON.stringify({engineName,width,path,href:await a.getAttribute('href'),text:await a.innerText(),box:b}));await a.evaluate(e=>e.blur());}
   await p.evaluate(()=>scrollTo({top:0,behavior:'instant'}));assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth>innerWidth+1),false,path+' '+engineName+' '+width);
   const axe=await new AxeBuilder({page:p}).withTags(['wcag2a','wcag2aa','wcag21a','wcag21aa','wcag22aa']).analyze();assert.deepEqual(axe.violations.map(v=>({id:v.id,nodes:v.nodes.map(n=>n.target)})),[],path+' '+width);assert.deepEqual(errors,[]);
   if(engineName==='chromium'&&[1440,390,320].includes(width))await p.screenshot({path:out+'/'+path.replace('.html','')+'-'+width+'.png',fullPage:true,animations:'disabled'});
   results.push({engineName,width,path,manualAddress:true,subject:true,keyboard:true,axeViolations:0,overflow:false});fs.writeFileSync(out+'/results.json',JSON.stringify(results,null,2));
  }await ctx.close();
 }
 const ctx=await browser.newContext({javaScriptEnabled:false,viewport:{width:390,height:900}});await ctx.route('**/*',r=>r.request().url().startsWith(base)?r.continue():r.abort());const p=await ctx.newPage();
 for(const [path,subject] of cases){await p.goto(base+path);assert.ok(await p.locator('main .phase6-email-details').isVisible());assert.ok((await p.locator('main .phase6-email-details').innerText()).includes(email));assert.ok((await p.locator('main .phase6-email-details').innerText()).includes(subject));assert.equal(await p.locator('main a[href="'+mail(subject)+'"]').count(),2);}
 await p.goto(base+'for-clinicians.html');for(const subject of subjects){const details=p.locator('main p.phase6-email-subject').filter({hasText:'Email subject: '+subject});assert.equal(await details.count(),1);assert.ok(await details.isVisible());assert.equal((await details.textContent()).replace(/\s+/g,' ').trim(),'Email subject: '+subject);assert.equal(await p.locator('main a[href="'+mail(subject)+'"]').count(),1);}await ctx.close();
 }finally{await browser.close();}
}
console.log(JSON.stringify({cases:results.length,violations:0,noJavascriptFallback:18,liveEmailsSent:0}));
