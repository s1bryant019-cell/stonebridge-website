import assert from 'node:assert/strict';
import { chromium } from 'playwright';
import AxeBuilder from '@axe-core/playwright';
import fs from 'node:fs';
import { createHash } from 'node:crypto';
// Frozen original comparison baseline: homepage.html at 0dfac6aab636efdff2df74f816e85da8026de058, before Alternative A was promoted.
// Route the fixture only within Playwright; it is not an additional visitor-facing page.
const historical=fs.readFileSync('ops/phase8a-photographic/portrait-baseline.fixture');
const gitBlob=createHash('sha1').update('blob '+historical.length+'\0').update(historical).digest('hex');
assert.equal(gitBlob,'b7c5a5a355b64da7435a1b795ab7fc59376da84e','Historical baseline must remain byte-for-byte identical');
const approved=fs.readFileSync('ops/phase8a-photographic/portrait-a.html','utf8');
const controlling=fs.readFileSync('ops/phase8a-photographic/homepage.html','utf8');
const expected=approved
 .replace('Thoughtful, relational psychotherapy for adults, adolescents, couples and families across Illinois.','Thoughtful, relational psychotherapy for adults, adolescents, couples and families through secure telehealth across Illinois.')
 .replace('<p class="image-context">Care is provided by secure telehealth throughout Illinois, not at the spaces pictured.</p>','')
 .replace('<span>Serving Illinois via telehealth</span></div>','<span>Serving Illinois via telehealth · Interior imagery is illustrative.</span></div>');
assert.equal(controlling,expected.replace('<link rel="stylesheet" href="portrait-review.css">','<link rel="stylesheet" href="portrait-review.css"><link rel="stylesheet" href="composition-refinement.css">'),'Controlling homepage must equal approved Alternative A, three approved copy edits and the authorized composition stylesheet only');
const origin='http://127.0.0.1:8001',prefix='/ops/phase8a-photographic/',out='phase8a-portrait-proof';
fs.mkdirSync(out,{recursive:true});
const results=[];const browser=await chromium.launch();
try{
 for(const width of [1440,768,390,320]){
 const ctx=await browser.newContext({viewport:{width,height:900},reducedMotion:'reduce'});
 await ctx.route('**/*',r=>r.request().url().startsWith(origin+'/')||/^https:\/\/fonts\.(googleapis|gstatic)\.com\//.test(r.request().url())?r.continue():r.abort());
 await ctx.route(origin+prefix+'portrait-baseline.html',route=>route.fulfill({status:200,contentType:'text/html; charset=utf-8',body:historical}));
 let baseline;
 for(const name of ['portrait-baseline','portrait-a','portrait-b']){
 const page=await ctx.newPage();const errors=[];page.on('pageerror',e=>errors.push(e.message));
 assert.equal((await page.goto(origin+prefix+name+'.html',{waitUntil:'load'})).status(),200);
 await page.evaluate(async()=>{await document.fonts.ready;for(const img of document.images)img.loading='eager';await Promise.all([...document.images].map(i=>i.decode()));});
 const metrics=await page.evaluate(()=>{const section=document.querySelector('.clinician-spread'),portrait=section.querySelector('.jasmine-portrait'),photo=portrait.querySelector('img'),ctx=section.querySelector('.context-photo'),rect=e=>{const r=e.getBoundingClientRect();return {width:r.width,height:r.height,x:r.x,y:r.y+scrollY}};return {section:rect(section),portrait:rect(portrait),photo:rect(photo),natural:[photo.naturalWidth,photo.naturalHeight],context:ctx?rect(ctx):null,objectFit:getComputedStyle(photo).objectFit,overflow:document.documentElement.scrollWidth>innerWidth+1,missing:[...document.images].filter(i=>!i.naturalWidth).map(i=>i.src),unrelated:[...document.querySelectorAll('main > *')].filter(e=>e!==section).map(e=>e.outerHTML),founder:document.querySelector('.founder-feature').outerHTML,founderBox:rect(document.querySelector('.founder-feature'))};});
 if(name==='portrait-baseline'){baseline={...metrics};}else{
 assert.deepEqual(metrics.unrelated,baseline.unrelated);assert.equal(metrics.founder,baseline.founder);assert.deepEqual(metrics.founderBox,baseline.founderBox);
 assert.ok(Math.abs(metrics.portrait.width/metrics.portrait.height-.8)<.015,JSON.stringify(metrics.portrait));assert.ok(Math.abs(metrics.photo.height-metrics.portrait.height)<2);assert.equal(metrics.objectFit,'cover');assert.deepEqual(metrics.natural,baseline.natural);
 assert.ok(metrics.section.height<baseline.section.height || width<=700,'section must be shorter at desktop/tablet');
 assert.ok(!metrics.overflow&&!metrics.missing.length&&!errors.length);
 const axe=await new AxeBuilder({page}).withTags(['wcag2a','wcag2aa','wcag21a','wcag21aa','wcag22aa']).analyze();metrics.violations=axe.violations.map(v=>v.id);
 assert.equal(metrics.violations.length,0);
 }
 delete metrics.unrelated;delete metrics.founder;
 results.push({name,width,...metrics,errors});fs.writeFileSync(out+'/results.json',JSON.stringify(results,null,2));
 if(width!==320){
 await page.screenshot({path:out+'/'+name+'-'+width+'.png',fullPage:true,animations:'disabled'});
 await page.locator('.clinician-spread').screenshot({path:out+'/'+name+'-jasmine-'+width+'.png',animations:'disabled'});
 // Screenshot the actual contiguous founder, Jasmine and professional bands. Browser clip is in document coordinates.
 await page.evaluate(()=>scrollTo(0,0));const bounds=await page.evaluate(()=>{let a=document.querySelector('.founder-feature').getBoundingClientRect(),b=document.querySelector('.professional-spread').getBoundingClientRect();return {x:0,y:Math.floor(a.top+scrollY),width:innerWidth,height:Math.ceil(b.bottom-a.top)}});
 await page.screenshot({path:out+'/'+name+'-adjacent-'+width+'.png',fullPage:true,clip:bounds,animations:'disabled'});
 }
 await page.close();
 }
 await ctx.close();
 }
}finally{await browser.close()}
console.log(JSON.stringify({cases:results.length,alternatives:results.filter(r=>r.name!=='portrait-baseline').length}));
