import assert from 'node:assert/strict';
import {chromium,firefox,webkit} from 'playwright';
import AxeBuilder from '@axe-core/playwright';
import fs from 'node:fs';
const base='http://127.0.0.1:8001',path='/professional-education-speaking.html',out='phase5e-proof';
const inquiry='mailto:info@stonebridgepsychgroup.com?subject=Professional%20Education%20and%20Speaking%20Inquiry';
fs.mkdirSync(out,{recursive:true});
// Firefox can return 43.999969px across a scroll boundary. Verify the actual CSS height in that case.
const results=[];
for(const [engineName,engine] of Object.entries({chromium,firefox,webkit})){
 const browser=await engine.launch({headless:true});
 try{
  for(const width of [1440,1280,768,390,320]){
   const ctx=await browser.newContext({viewport:{width,height:900},reducedMotion:'reduce'});
   await ctx.route('**/*',r=>r.request().url().startsWith(base+'/')?r.continue():r.abort());
   const p=await ctx.newPage(),errors=[];p.on('pageerror',e=>errors.push(e.message));
   await p.goto(base+'/for-clinicians.html',{waitUntil:'load'});
   const link=p.locator('main a[href="/professional-education-speaking.html"]');assert.equal(await link.count(),1);
   await link.scrollIntoViewIfNeeded();await link.focus();assert.ok(await link.evaluate(e=>document.activeElement===e));await p.keyboard.press('Enter');
   await p.waitForURL(base+path,{waitUntil:'load'});
   await p.waitForFunction(()=>document.querySelector('header.sb-global-header, header.sb8-header')&&document.getElementById('stonebridge-script-core'));
   await p.evaluate(()=>document.fonts.ready);
   assert.equal(await p.locator('main h1').count(),1);
   assert.equal(await p.locator('a[href*="/appointments/availability"]').count(),0);
   assert.equal(await p.locator('.sb-mobile-consultation-cta').count(),0);
   if(await p.locator('header.sb8-header').count()){const links=p.locator('header.sb8-header .header-action a,header.sb8-header .compact nav > a.button');assert.equal(await links.count(),2);for(const link of await links.all()){assert.equal(await link.getAttribute('href'),inquiry);assert.equal(await link.textContent(),'Request a Presentation or Workshop');}}else{assert.equal(await p.locator('header .header-cta a').getAttribute('href'),inquiry);assert.equal(await p.locator('header .header-cta a').textContent(),'Request a Presentation or Workshop');}
   assert.ok((await p.locator('main').innerText()).includes('$450 per event'));
   assert.ok((await p.locator('main').innerText()).includes('Continuing-education credit, certification, and professional outcomes are not guaranteed'));
   if(await p.locator('header.sb8-header').count()){const links=p.locator('header.sb8-header nav a[href="/for-clinicians.html"]');assert.equal(await links.count(),2);for(const link of await links.all())assert.equal(await link.getAttribute('aria-current'),'location');}else assert.equal(await p.locator('header nav a[href="for-clinicians.html"]').getAttribute('aria-current'),'page');
   const links=p.locator('main a[href="'+inquiry+'"]');assert.equal(await links.count(),2);
   for(const a of await links.all()){
    assert.ok(await a.isVisible());await a.scrollIntoViewIfNeeded();await a.focus();assert.ok(await a.evaluate(e=>document.activeElement===e));const b=await a.boundingBox();assert.ok(b&&b.width>0&&(b.height>=44 || (engineName==='firefox' && Math.abs(b.height-44)<0.0001 && await a.evaluate(el=>parseFloat(getComputedStyle(el).height)>=44)))&&b.x>=-1&&b.x+b.width<=width+1);await a.evaluate(e=>e.blur());
   }
   await p.evaluate(()=>scrollTo({top:0,behavior:'instant'}));
   const overflow=await p.evaluate(()=>document.documentElement.scrollWidth>innerWidth+1);assert.equal(overflow,false,engineName+' '+width);
   const axe=await new AxeBuilder({page:p}).withTags(['wcag2a','wcag2aa','wcag21a','wcag21aa','wcag22aa']).analyze();
   assert.deepEqual(axe.violations.map(v=>({id:v.id,nodes:v.nodes.map(n=>n.target)})),[]);
   assert.deepEqual(errors,[]);
   if(engineName==='chromium'&&[1440,390,320].includes(width))await p.screenshot({path:out+'/education-'+width+'.png',fullPage:true,animations:'disabled'});
   results.push({engineName,width,overflow,axeViolations:0,keyboard:true,professionalInquiry:true});
   fs.writeFileSync(out+'/results.json',JSON.stringify(results,null,2));
   await ctx.close();
  }
 }finally{await browser.close();}
}
console.log(JSON.stringify({cases:results.length,violations:0}));
