import {chromium,firefox,webkit} from 'playwright';
import AxeBuilder from '@axe-core/playwright';
import fs from 'node:fs';
const pages=fs.readdirSync('.').filter(p=>p.endsWith('.html')).sort();
const engines={chromium,firefox,webkit},out={browsers:[],axe:[],regressions:[],firefoxRedirectComparison:[]};
// Redirect readiness is a functional prerequisite, not a fixed sleep.
// Keep the existing one-pixel overflow threshold and collect paired evidence.
async function settledServicesRedirect(page,origin){
 const target=origin+'/services.html';
 await page.goto(origin+'/psychotherapy.html',{waitUntil:'domcontentloaded',timeout:22000});
 await page.waitForURL(target,{waitUntil:'load',timeout:22000});
 await page.waitForFunction(()=>document.readyState==='complete'&&
  document.querySelector('header.sb-global-header,header.sb8-header')&&
  document.getElementById('stonebridge-script-core')&&
  document.querySelector('.sb-mobile-consultation-cta')&&
  ['stonebridge-brand-sync','stonebridge-hotfix'].every(id=>document.getElementById(id)?.sheet),{},{timeout:22000});
 await page.evaluate(async()=>{await document.fonts.ready;await Promise.all([...document.images].filter(i=>i.loading!=='lazy').map(i=>i.decode().catch(()=>{})));});
 // Require stable document and key layout geometry for successive animation frames.
 return await page.evaluate(async()=>{
  const snapshot=()=>({v:innerWidth,documentWidth:document.documentElement.scrollWidth,bodyWidth:document.body.scrollWidth,
   height:document.documentElement.scrollHeight,header:document.querySelector('header').getBoundingClientRect().width,
   main:document.querySelector('main').getBoundingClientRect().width,
   brokenImages:[...document.images].filter(i=>i.complete&&!i.naturalWidth).length});
  let previous='',stable=0;
  for(let i=0;i<180;i++){
   await new Promise(requestAnimationFrame);const m=snapshot(),key=JSON.stringify(m);
   stable=key===previous?stable+1:0;previous=key;
   if(stable>=12&&document.fonts.status==='loaded')return m;
  }
  throw Error('Services redirect layout did not stabilize');
 });
}

for(const [browserName,engine] of Object.entries(engines)){
 const browser=await engine.launch({headless:true,args:browserName==='chromium'?['--no-sandbox']:[]});
 for(const file of pages)for(const width of [320,390,1440]){
 const context=await browser.newContext({viewport:{width,height:900}});
 const page=await context.newPage();const errors=[];page.on('pageerror',e=>errors.push(e.message));
 try{
 let m;
 if(file==='psychotherapy.html')m=await settledServicesRedirect(page,'http://127.0.0.1:8001');
 else{
  await page.goto('http://127.0.0.1:8001/'+file,{waitUntil:'domcontentloaded',timeout:22000});await page.waitForTimeout(220);
  m=await page.evaluate(()=>({v:innerWidth,documentWidth:document.documentElement.scrollWidth,brokenImages:[...document.images].filter(x=>x.complete&&!x.naturalWidth).length}));
 }
 out.browsers.push({browser:browserName,file,width,actualPath:new URL(page.url()).pathname,overflow:m.documentWidth>m.v+1,brokenImages:m.brokenImages,pageErrors:errors});
 if(browserName==='chromium'&&[390,1440].includes(width)){
 const r=await new AxeBuilder({page}).withTags(['wcag2a','wcag2aa','wcag21a','wcag21aa','wcag22aa']).analyze();
 out.axe.push({file,width,violations:r.violations.map(v=>({id:v.id,nodes:v.nodes.map(n=>n.target)}))});
 }
 }catch(e){out.browsers.push({browser:browserName,file,width,error:String(e).slice(0,260)});}
 await context.close();
 }
 for(const width of [320,390,1440]){
 const context=await browser.newContext({viewport:{width,height:900}}),page=await context.newPage();
 await page.goto('http://127.0.0.1:8001/new-clients.html',{waitUntil:'load'});
 const result=await page.evaluate(()=>({hero:Math.round(document.querySelector('.access-hero').getBoundingClientRect().height),cta:Math.round(document.querySelector('.access-path-row .btn-primary').getBoundingClientRect().bottom+scrollY),horizontalOverflow:document.documentElement.scrollWidth>innerWidth+1}));
 out.regressions.push({browser:browserName,width,...result});await context.close();
 }
 if(browserName==='firefox'){
  // Both exact-source servers are already created by the acceptance workflow.
  // Fresh contexts and identical viewport/readiness for each paired repetition.
  for(let repetition=1;repetition<=3;repetition++)for(const [version,origin] of [['phase3','http://127.0.0.1:8882'],['candidate','http://127.0.0.1:8001']]){
   const context=await browser.newContext({viewport:{width:1440,height:900}});
   const page=await context.newPage(),pageErrors=[];page.on('pageerror',e=>pageErrors.push(e.message));
   try{
    const m=await settledServicesRedirect(page,origin);
    out.firefoxRedirectComparison.push({version,repetition,path:new URL(page.url()).pathname,...m,overflow:m.documentWidth>m.v+1,pageErrors});
   }catch(e){out.firefoxRedirectComparison.push({version,repetition,error:String(e),pageErrors});}
   finally{await context.close();}
  }
 }
 await browser.close();
}
fs.mkdirSync('release-candidate-proof',{recursive:true});fs.writeFileSync('release-candidate-proof/browser-results.json',JSON.stringify(out,null,2));
const problem=out.browsers.filter(x=>x.error||x.overflow||x.pageErrors?.length||x.brokenImages);
const axeFails=out.axe.filter(x=>x.violations.length);
const paired=out.firefoxRedirectComparison;
const pairFailures=paired.filter(x=>x.error||x.overflow||x.brokenImages||x.pageErrors?.length);
const classification=paired.length!==6||paired.some(x=>x.error)?'inconclusive':paired.every(x=>!x.overflow)?'not reproduced after deterministic readiness':paired.filter(x=>x.version==='phase3').every(x=>x.overflow)&&paired.filter(x=>x.version==='candidate').every(x=>x.overflow)?'reproducible on both baseline and candidate':paired.filter(x=>x.version==='phase3').every(x=>!x.overflow)&&paired.some(x=>x.version==='candidate'&&x.overflow)?'candidate-only overflow observed':'mixed results; investigate';
console.log(JSON.stringify({samples:out.browsers.length,problems:problem,axeScans:out.axe.length,axeFailures:axeFails,hero:out.regressions,firefoxRedirectComparison:paired,classification},null,2));
if(problem.length||axeFails.length||pairFailures.length||paired.length!==6)process.exitCode=1;
