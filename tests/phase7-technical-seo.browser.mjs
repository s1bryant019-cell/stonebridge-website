import assert from 'node:assert/strict';
import {chromium} from 'playwright';
import fs from 'node:fs';
const out='phase7-seo-proof',base='http://127.0.0.1:8001/',prior='http://127.0.0.1:8002/',domain='https://stonebridgepsychgroup.com';
const routes=[...fs.readFileSync('sitemap.xml','utf8').matchAll(/<loc>([^<]+)<\/loc>/g)].map(m=>m[1]);fs.mkdirSync(out,{recursive:true});const results=[];
const file=u=>u===domain+'/'?'home-current.html':u.slice(domain.length+1)+(u.endsWith('.html')?'':'.html');
const browser=await chromium.launch({headless:true});
try{
 for(const width of [390,1440])for(const [origin,kind,urls] of [[base,'candidate',routes],[prior,'baseline',[domain+'/']]]){
  for(const url of urls){
   const ctx=await browser.newContext({viewport:{width,height:900},reducedMotion:'reduce'});
   await ctx.route('**/*',r=>r.request().url().startsWith(origin)?r.continue():r.abort());
   await ctx.addInitScript(()=>{window.__lab={lcp:null,cls:0};try{new PerformanceObserver(list=>{for(const e of list.getEntries())window.__lab.lcp=e.startTime}).observe({type:'largest-contentful-paint',buffered:true});new PerformanceObserver(list=>{for(const e of list.getEntries())if(!e.hadRecentInput)window.__lab.cls+=e.value}).observe({type:'layout-shift',buffered:true});}catch{}});
   const p=await ctx.newPage(),errors=[];p.on('pageerror',e=>errors.push(e.message));
   const resp=await p.goto(origin+file(url),{waitUntil:'load'});assert.equal(resp.status(),200);
   await p.evaluate(()=>document.fonts.ready);await p.waitForTimeout(250);
   assert.equal(await p.locator('link[rel=canonical]').getAttribute('href'),url);assert.equal(await p.locator('main h1').count(),1);
   const initial=await p.evaluate(()=>({lcp:window.__lab.lcp,cls:window.__lab.cls,domContentLoaded:performance.getEntriesByType('navigation')[0]?.domContentLoadedEventEnd,load:performance.getEntriesByType('navigation')[0]?.loadEventEnd,resources:performance.getEntriesByType('resource').map(r=>({name:new URL(r.name).pathname,transfer:r.transferSize,decoded:r.decodedBodySize}))}));
   if(url===domain+'/'){await p.evaluate(async()=>{for(const img of document.images){if(img.loading==='lazy')img.loading='eager'}await Promise.allSettled([...document.images].map(img=>img.decode()));});}
   const images=await p.evaluate(()=>[...document.images].filter(x=>x.currentSrc).map(x=>({src:new URL(x.currentSrc).pathname,width:x.naturalWidth,height:x.naturalHeight})));
   const overflow=await p.evaluate(()=>document.documentElement.scrollWidth>innerWidth+1);assert.equal(overflow,false,file(url)+' '+width);
   assert.deepEqual(errors,[],file(url)+' '+width);
   if(kind==='candidate'&&[domain+'/',domain+'/for-clinicians.html',domain+'/adolescent-therapy-illinois'].includes(url))await p.screenshot({path:out+'/'+file(url).replace('.html','')+'-'+width+'.png',fullPage:true,animations:'disabled'});
   results.push({kind,url,width,initial,images,overflow});fs.writeFileSync(out+'/lab-results.json',JSON.stringify(results,null,2));await ctx.close();
  }
 }
}finally{await browser.close();}
console.log(JSON.stringify({candidateCases:results.filter(x=>x.kind==='candidate').length,baselineCases:results.filter(x=>x.kind==='baseline').length,fieldMetrics:false}));
