import assert from 'node:assert/strict';
import {chromium} from 'playwright';import AxeBuilder from '@axe-core/playwright';import fs from 'node:fs';import {createHash} from 'node:crypto';
const root='ops/phase8a-photographic/',origin='http://127.0.0.1:8001',prefix='/'+root,out='phase8a-founder-creative-proof';
fs.mkdirSync(out,{recursive:true});
const baseline=fs.readFileSync(root+'founder.html');
assert.equal(createHash('sha1').update('blob '+baseline.length+'\0').update(baseline).digest('hex'),'9b603cf3718bd2c1f9d79ca917459f8c4ac1ff62','controlling founder must remain exactly unchanged');
const browser=await chromium.launch();const results=[];
try{for(const width of [1440,768,390,320]){
const ctx=await browser.newContext({viewport:{width,height:900},reducedMotion:'reduce'});
await ctx.route('**/*',r=>r.request().url().startsWith(origin+'/')||/^https:\/\/fonts\.(googleapis|gstatic)\.com\//.test(r.request().url())?r.continue():r.abort());
let base;
for(const name of ['founder','founder-creative-study']){
const p=await ctx.newPage();const errors=[];p.on('pageerror',e=>errors.push(e.message));
assert.equal((await p.goto(origin+prefix+name+'.html',{waitUntil:'load'})).status(),200);
await p.evaluate(async()=>{await document.fonts.ready;for(const i of document.images)i.loading='eager';await Promise.all([...document.images].map(i=>i.decode()));});
const metrics=await p.evaluate(()=>{let m=document.querySelector('main'),ds=[...m.querySelectorAll('details')];const words=s=>(s.trim().match(/\S+/g)||[]).length;ds.forEach(d=>d.open=false);let height=document.documentElement.scrollHeight,visibleWords=words(m.innerText);ds.forEach(d=>d.open=true);let expandedHeight=document.documentElement.scrollHeight,totalWords=words(m.innerText);ds.forEach(d=>d.open=false);return {height,expandedHeight,visibleWords,totalWords,disclosures:ds.map(d=>d.querySelector('summary').innerText).sort(),links:[...new Set([...m.querySelectorAll('a[href]')].map(a=>a.getAttribute('href')).filter(x=>!x.startsWith('#')))].sort(),images:[...m.querySelectorAll('img')].map(i=>i.getAttribute('src')).sort(),missing:[...document.images].filter(i=>!i.naturalWidth).map(i=>i.src),overflow:document.documentElement.scrollWidth>innerWidth+1,header:document.querySelector('header').outerHTML,footer:document.querySelector('footer').outerHTML};});
if(name==='founder')base=metrics;else{assert.deepEqual(metrics.links,base.links);assert.deepEqual(metrics.images,base.images);assert.deepEqual(metrics.disclosures,base.disclosures);assert.equal(metrics.header,base.header);assert.equal(metrics.footer,base.footer);assert.ok(!metrics.overflow&&!metrics.missing.length&&!errors.length);const text=await p.locator('main').innerText();for(const claim of ['caseload currently full','do not indicate availability for new psychotherapy clients','clinical supervision','Abstinence is not required','independent forensic psychological evaluations'])assert.ok(text.includes(claim),claim);}
const axe=await new AxeBuilder({page:p}).withTags(['wcag2a','wcag2aa','wcag21a','wcag21aa','wcag22aa']).analyze();
if(name!=='founder')assert.equal(axe.violations.length,0,JSON.stringify(axe.violations.map(v=>({id:v.id,nodes:v.nodes.map(n=>n.target)}))));
if(width!==320)await p.screenshot({path:out+'/'+name+'-'+width+'.png',fullPage:true,animations:'disabled'});
for(const d of await p.locator('main details').all()){await d.locator('summary').focus();await p.keyboard.press('Enter');assert.equal(await d.getAttribute('open'),'');await p.keyboard.press('Enter');assert.equal(await d.getAttribute('open'),null);}
await p.evaluate(()=>{document.querySelectorAll('main details').forEach(d=>d.open=true);scrollTo(0,0)});
const expanded=await new AxeBuilder({page:p}).withTags(['wcag2a','wcag2aa','wcag21a','wcag21aa','wcag22aa']).analyze();
if(name!=='founder'){assert.equal(expanded.violations.length,0,JSON.stringify(expanded.violations.map(v=>({id:v.id,nodes:v.nodes.map(n=>n.target)}))));assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));}
if(width!==320)await p.screenshot({path:out+'/'+name+'-expanded-'+width+'.png',fullPage:true,animations:'disabled'});
await p.evaluate(()=>document.querySelectorAll('main details').forEach(d=>d.open=false));
if(name!=='founder'&&width!==320)for(const [label,selector] of [['opening','.study-opening'],['philosophy','.study-philosophy'],['clinical','.study-clinical'],['practical','.study-practical'],['background','.study-background'],['publications','.founder-books-section']])await p.locator(selector).screenshot({path:out+'/study-'+label+'-'+width+'.png',animations:'disabled'});
const {header,footer,...clean}=metrics;results.push({name,width,...clean,violations:axe.violations.map(v=>v.id),expandedViolations:expanded.violations.map(v=>v.id),errors});fs.writeFileSync(out+'/results.json',JSON.stringify(results,null,2));await p.close();}
await ctx.close();}}
finally{await browser.close()}
