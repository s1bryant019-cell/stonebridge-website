import {chromium} from 'playwright';
import fs from 'node:fs';
const out='release-candidate-proof/phase11';fs.mkdirSync(out,{recursive:true});
const origins={before:'http://127.0.0.1:8882',after:'http://127.0.0.1:8001'};
const widths=[375,390,430,768,1024,1280,1440,1920];
const files=fs.readdirSync('.').filter(f=>f.endsWith('.html')).sort();
const browser=await chromium.launch({headless:true,args:['--no-sandbox']});
const report={method:'Local exact source trees, Chromium. External requests blocked except Google Fonts. No actual submission or portal navigation.',geometry:[],sweep:[],performance:[],checks:[],observations:[],errors:[]};
const check=(id,pass,detail)=>report.checks.push({id,pass:Boolean(pass),detail});
const save=()=>{const tmp=out+'/results.json.tmp';fs.writeFileSync(tmp,JSON.stringify(report,null,2));fs.renameSync(tmp,out+'/results.json')};
const redirects={'/fit-safety-check.html':'/new-clients.html','/psychotherapy.html':'/services.html'};
const destination=(v,f)=>{const u=new URL(f,origins[v]+'/');if(redirects[u.pathname])u.pathname=redirects[u.pathname];return u.href};
async function observe(p,meta,fn){
 const navigations=[],pageErrors=[];
 const nav=frame=>{if(frame===p.mainFrame())navigations.push({url:frame.url(),time:Date.now()})};
 const err=e=>pageErrors.push(e.message);
 p.on('framenavigated',nav);p.on('pageerror',err);
 const entry={...meta,navigations,pageErrors};
 try{
  const result=await fn();
  const expected=destination(meta.v==='source-selection'?'after':meta.v,meta.f);
  if(p.url()!==expected)throw Error('Unexpected final URL: '+p.url()+' expected '+expected);
  const requested=new URL(meta.f,origins[meta.v==='source-selection'?'after':meta.v]+'/').href;
  const unexpected=navigations.filter(n=>n.url!==requested&&n.url!==expected);
  if(unexpected.length)throw Error('Unexpected main-frame navigation: '+JSON.stringify(unexpected));
  if(pageErrors.length)throw Error('Page JavaScript error: '+pageErrors.join('; '));
  entry.pass=true;return result;
 }catch(e){
  entry.pass=false;entry.error=String(e);entry.actualURL=p.url();
  report.errors.push(entry);check('observation-completed',false,entry);
  console.error('OBSERVATION FAILURE '+JSON.stringify(entry));
  return null;
 }finally{
  p.off('framenavigated',nav);p.off('pageerror',err);
  report.observations.push(entry);save();
 }
}
async function context(width,height=844,dpr=1){
 const c=await browser.newContext({viewport:{width,height},deviceScaleFactor:dpr});
 await c.route('**/*',r=>{const u=new URL(r.request().url());return ['127.0.0.1','fonts.googleapis.com','fonts.gstatic.com'].includes(u.hostname)?r.continue():r.abort()});
 return c;
}
// A legacy meta-refresh document can fire load before its replacement is committed.
// Wait for the declared destination (including requested fragment), not the redirect shell.
// No retry of an arbitrary navigation, no skipped routes, no change to the website.
async function load(p,v,f){
 const requested=new URL(f,origins[v]+'/').href, expected=destination(v,f);
 const response=await p.goto(requested,{waitUntil:'commit',timeout:90000});
 if(response&&response.status()>=400)throw Error('HTTP '+response.status()+' '+requested);
 await p.waitForURL(expected,{waitUntil:'load',timeout:30000});
 await p.waitForFunction(({expected})=>location.href===expected&&document.readyState==='complete'&&!!document.querySelector('header')&&!!document.querySelector('main'),{expected},{timeout:30000});
 await p.evaluate(async()=>{await document.fonts.ready;await Promise.all([...document.images].filter(i=>i.loading!=='lazy').map(i=>i.decode().catch(()=>{})))});
 // A fragment may have been positioned before late styles or fonts finished; measure actual
 // native navigation, never programmatically scroll to manufacture a passing anchor.
 await p.evaluate(async()=>{
  let previous='',stable=0;
  for(let i=0;i<180;i++){
   await new Promise(requestAnimationFrame);
   const rect=s=>{const e=document.querySelector(s);if(!e)return null;const r=e.getBoundingClientRect();return [r.x,r.y,r.width,r.height]};
   const key=JSON.stringify([location.href,document.documentElement.scrollWidth,document.documentElement.scrollHeight,scrollY,rect('header'),rect('main'),rect('main h1')]);
   stable=key===previous?stable+1:0;previous=key;
   if(stable>=12&&document.fonts.status==='loaded')return;
  }throw Error('Final document geometry did not settle');
 });
 if(p.url()!==expected)throw Error('Unexpected navigation after readiness: '+p.url());
}
async function metrics(p){return p.evaluate(()=>{
 const box=e=>{if(!e)return null;const r=e.getBoundingClientRect();return {x:r.x,y:r.y,w:r.width,h:r.height,bottom:r.bottom,right:r.right}};
 const q=s=>document.querySelector(s),b=s=>box(q(s));
 const text=s=>q(s)?.textContent.trim().replace(/\s+/g,' ')||null;
 const css=(s,p)=>q(s)?getComputedStyle(q(s))[p]:null;
 const paths=[...document.querySelectorAll('.access-path-row .btn')].map(e=>({href:e.getAttribute('href'),label:e.textContent.trim(),box:box(e)}));
 const canonicalFeeRows=t=>[...t.querySelectorAll('tbody tr')].filter(tr=>tr.cells.length===3||tr.matches('[data-fee-row]')).map(tr=>{const c=[...tr.cells].map(e=>e.textContent.trim().replace(/\s+/g,' '));const code=tr.querySelector('.fee-code')?.textContent.trim()||c[0].match(/\b\d{5}\b/)?.[0];const id=tr.dataset.feeRow||code||(/consultation/i.test(c[0])?'intro':/care coordination/i.test(c[0])?'admin':c[0]);const duration=tr.cells.length===3?c[1]:tr.querySelector('.fee-duration')?.textContent.trim().replace(/^·\s*/,'')||({'90853':'Per group session','90785':'When clinically applicable','admin':'15 minutes'}[id]);const unit=tr.querySelector('.fee-unit')?.textContent.trim();if(tr.cells.length===2&&({'90853':'per session','90785':'when clinically applicable','admin':'per 15 minutes'}[id])!==unit)throw Error('fee unit mismatch '+id);return [id,duration,c.at(-1).match(/\$\d+/)?.[0]??c.at(-1)]}); const feeRows=document.querySelector('.fee-table')?canonicalFeeRows(document.querySelector('.fee-table')):[];
 const heroImage=q('.sb-standard-hero-media img,.paid-hero-media img,.home-hero .hero-photo img');
 // Width descriptors express actual encoded pixels; naturalWidth alone may be density corrected.
 const responsive=i=>{
  const source=i.closest('picture')?.querySelector('source[type="image/webp"]');
  const selected=new URL(i.currentSrc||i.src).pathname;
  const candidates=(source?.srcset||'').split(',').map(v=>v.trim().match(/^(\S+)\s+(\d+)w$/)).filter(Boolean).map(v=>({path:new URL(v[1],location.href).pathname,width:Number(v[2])})).sort((a,b)=>a.width-b.width);
  // Parse only the simple px/vw descriptors used by the Contact full-bleed grid.
  // Use actual media-query evaluation, not a hard-coded desktop sizes substring.
  let declaredWidth=null;
  for(const part of (source?.sizes||'').split(',')){
   const m=part.trim().match(/^(?:(\(.*\))\s+)?([\d.]+)(vw|px)$/);
   if(m&&(!m[1]||matchMedia(m[1]).matches)){declaredWidth=Number(m[2])*(m[3]==='vw'?innerWidth/100:1);break;}
  }
  return {fallback:new URL(i.src).pathname,selected,sizes:source?.sizes,decoded:i.naturalWidth>0,box:box(i),dpr:devicePixelRatio,declaredWidth,selectedWidth:candidates.find(c=>c.path===selected)?.width||null,candidates,originalDimensions:[Number(i.getAttribute('width')),Number(i.getAttribute('height'))],loading:i.loading};
 };
 const quote=text('.sb8-perspective blockquote');
 const footerGroups=[...document.querySelectorAll('footer .footer-grid>div')].map(e=>({heading:e.querySelector('h2,.footer-title')?.textContent.trim(),links:[...e.querySelectorAll('a[href]')].map(a=>a.getAttribute('href'))})).filter(e=>e.heading);
 const cardLinks=[...document.querySelectorAll('.care-gallery .care-feature')].map(e=>({hrefs:[...e.querySelectorAll('a')].map(a=>a.getAttribute('href')),linkName:e.querySelector('a')?.textContent.trim(),box:box(e),photo:box(e.querySelector('.care-photo'))}));
 const portraitImages=[...document.querySelectorAll('main img[src*="founder-environmental"],main img[src*="jasmine-wilson-headshot"]')].map(responsive);
 const accessOverlay=q('.access-hero')?getComputedStyle(q('.access-hero'),'::before').content:null;
 const accessHeading=q('.access-hero-copy h1');
 return {quote,footerGroups,cardLinks,portraitImages,accessOverlay,accessHeadingColor:accessHeading?getComputedStyle(accessHeading).color:null,accessCopyBackground:css('.access-hero-copy','backgroundColor'),accessPhoto:b('.access-hero-media'),accessPaths:paths,feeRows,feeDisplay:css('.fee-table','display'),feeHeaderDisplay:css('.fee-table thead','display'),feeHeaderScopes:[...document.querySelectorAll('.fee-table thead th')].map(e=>e.scope),heroImage:heroImage?responsive(heroImage):null,philosophyTitle:text('#study-philosophy-title'),trustText:text('.trust-band'),availabilityText:text('.sb8-availability-index'),width:innerWidth,scrollWidth:document.documentElement.scrollWidth,header:b('header'),hero:b('.home-hero,.sb-standard-hero,.study-opening'),h1:b('main h1'),lineHeight:parseFloat(getComputedStyle(q('main h1')||document.body).lineHeight),trust:b('.trust-band'),gallery:b('.care-gallery'),galleryLinks:document.querySelectorAll('.care-gallery a').length,availability:b('.sb8-availability-index'),availabilityLinks:[...document.querySelectorAll('.sb8-availability-index a')].map(box),status:b('.study-open-status'),profileActions:b('.study-actions'),portrait:b('.study-portrait'),profileGrid:b('.study-opening-grid'),inquiry:b('#inquiry-form'),inquiryHeading:b('#inquiry-form h2'),firstInput:b('#inquiry-form input:not([type=hidden])'),feeTable:b('.fee-table'),primary:b('.access-path-row .btn-primary'),secondary:b('.access-path-row:nth-child(2) .btn'),footer:b('footer'),images:[...document.images].filter(i=>i.currentSrc&&/acquisition-hero|founder-environmental|jasmine-wilson-headshot|hero/i.test(i.currentSrc)).map(i=>({src:new URL(i.currentSrc).pathname,css:box(i),naturalWidth:i.naturalWidth,loading:i.loading}))};
 })}
const targeted={'about.html':[390,1440],'home-current.html':[375,380,381,390,430,700,701,1100,1101,1200,1201,1440,1920,2560],'services.html':[1100,1101,1280,1440,1920],'group-therapy.html':[1100,1101,1280,1440,1920],'contact.html#inquiry-form':[390,768,1024,1440],'team.html#clinicians':[375,390,430],'team-founder.html':[390,1440,1920,2560],'team-jasmine-wilson.html':[390,1440,1920,2560],'new-clients.html':[375,390,430],'fees-insurance.html':[375,390,768,1440],'adult-therapy.html':[390,1440],'adolescent-therapy.html':[390,1440],'individual-therapy.html':[390,1440]};
for(const [v,origin] of Object.entries(origins)){
 const c=await context(390),p=await c.newPage();
 for(const [f,ws] of Object.entries(targeted))for(const width of ws){
  await p.setViewportSize({width,height:844});
  await observe(p,{stage:'targeted',v,f,width},async()=>{
   await load(p,v,f);const m=await metrics(p);report.geometry.push({v,f,width,...m});save();
   if([390,1440].includes(width))await p.screenshot({path:out+'/'+f.replace(/[^a-z0-9-]/gi,'_')+'-'+width+'-'+v+'.jpg',type:'jpeg',quality:80,fullPage:true,animations:'disabled'});
   return m;
  });
 }
 for(let width=1180;width<=1230;width++){
  await p.setViewportSize({width,height:844});
  await observe(p,{stage:'breakpoint-sweep',v,f:'home-current.html',width},async()=>{
   if(p.url()!==destination(v,'home-current.html')||width===1180)await load(p,v,'home-current.html');
   else await p.evaluate(async()=>{await document.fonts.ready;for(let i=0;i<12;i++)await new Promise(requestAnimationFrame)});
   const m=await metrics(p);report.sweep.push({v,width,...m});return m;
  });
 }
 await c.close();
}
const c=await context(390),p=await c.newPage();
for(const f of files)for(const width of widths){
 await p.setViewportSize({width,height:844});
 await observe(p,{stage:'sitewide',v:'after',f,width},async()=>{
  await load(p,'after',f);const m=await metrics(p);
  check('sitewide-overflow',m.scrollWidth<=width+1,{f,width,actualPath:new URL(p.url()).pathname,scrollWidth:m.scrollWidth});return m;
 });
}
await c.close();
const after=report.geometry.filter(x=>x.v==='after');
function contactImageSuitable(im){
 if(!im?.decoded||im.fallback!=='/hero-contact-desk.jpg'||!im.box?.w||!im.box.h||!im.selectedWidth||!im.declaredWidth)return false;
 const required=im.box.w*im.dpr,maximum=im.candidates.at(-1)?.width;
 const ideal=im.candidates.find(c=>c.width>=required-1)?.width||maximum;
 // Hint must describe the actual track within 2% (min 2px). Allow original
 // candidate granularity and small pixel rounding, not arbitrary overfetch.
 return Math.abs(im.declaredWidth-im.box.w)<=Math.max(2,im.box.w*.02)&&im.selectedWidth>=Math.min(required*.95,maximum)&&im.selectedWidth<=ideal&&im.originalDimensions[0]===2000&&im.originalDimensions[1]===1116;
}
for(const x of after){
 if(['services.html','group-therapy.html'].includes(x.f)){check('SB-01',x.h1&&x.h1.x>=28&&(x.width!==1440||Math.abs(x.h1.x-130)<=12),x)}
 if(x.f==='contact.html#inquiry-form'){check('SB-02',x.inquiry&&x.header&&x.inquiry.y-x.header.bottom>=7.5&&x.inquiryHeading.y>=x.header.bottom&&x.firstInput.bottom<=844,x)}
 if(x.f==='team.html#clinicians'){check('SB-04',x.availabilityLinks.length===2&&x.availabilityLinks.every(b=>b.y>=x.header.bottom&&b.bottom<=844),x)}
 if(x.f==='home-current.html'&&x.width===375){check('SB-06',x.gallery&&x.gallery.h<=2300,x);check('SB-10',x.galleryLinks===6,x)}
 if(['team-founder.html','team-jasmine-wilson.html'].includes(x.f)&&x.width===390)check('SB-09',x.status&&x.profileActions&&x.status.y<x.portrait.y&&x.profileActions.bottom<=844,x);
}
for(const x of after){
 const baseline=report.geometry.find(b=>b.v==='before'&&b.f===x.f&&b.width===x.width);
 if(x.f==='team-jasmine-wilson.html')check('SB-05',x.philosophyTitle==='What sessions feel like.',{width:x.width,title:x.philosophyTitle});
 if(x.f==='team.html#clinicians')check('SB-04-founder-first',x.availabilityText?.indexOf('Dr. Stephen W. Bryant')>=0&&x.availabilityText.indexOf('Dr. Stephen W. Bryant')<x.availabilityText.indexOf('Jasmine Wilson')&&x.availabilityText.includes('Psychotherapy Caseload Currently Full'),{width:x.width,availability:x.availabilityText});
 if(x.f==='home-current.html'){
  check('SB-10-semantic-links',x.cardLinks.length===6&&x.cardLinks.every(c=>c.hrefs.length===1&&c.linkName),{width:x.width,cards:x.cardLinks});
  check('SB-12',x.trustText?.includes('Appointments subject to confirmation')&&x.trustText.includes('Insurance & fees')&&!x.trustText.includes('Illinois telehealth'),{width:x.width,trust:x.trustText});
  check('SB-15-quotation',!!x.quote&&x.quote===baseline?.quote,{width:x.width,quote:x.quote});
 }
 if(x.f==='fees-insurance.html'){
  check('SB-11-fees-preserved',x.feeRows.length===10&&JSON.stringify(x.feeRows)===JSON.stringify(baseline?.feeRows),{width:x.width,rows:x.feeRows});
  if(x.width<=760)check('SB-11-mobile-table',x.feeDisplay==='table'&&x.feeHeaderDisplay==='table-header-group'&&x.feeHeaderScopes.every(v=>v==='col')&&x.feeTable?.right<=x.width+1,{width:x.width,table:x.feeTable,display:x.feeDisplay,thead:x.feeHeaderDisplay});
 }
 if(x.f==='new-clients.html'){
  check('SB-13-paths',x.accessPaths.length===2&&x.accessPaths[0].href==='https://www.therapyportal.com/p/stonebridge60634/appointments/availability/'&&x.accessPaths[1].href==='/contact.html#inquiry-form'&&x.primary?.bottom<=x.secondary?.y,{width:x.width,paths:x.accessPaths});
  check('SB-13-mobile-overlay',x.accessOverlay==='none'&&x.accessHeadingColor==='rgb(16, 46, 70)'&&x.accessPhoto?.h>=149&&x.accessPhoto.y>=x.secondary.bottom&&Number.isFinite(x.primary?.bottom)&&Number.isFinite(baseline?.primary?.bottom)&&x.primary.bottom<=baseline.primary.bottom+1,{width:x.width,overlay:x.accessOverlay,headingColor:x.accessHeadingColor,photo:x.accessPhoto,primary:x.primary,baselinePrimary:baseline?.primary});
 }
 if(['adult-therapy.html','adolescent-therapy.html','individual-therapy.html'].includes(x.f)){
  const expected={'adult-therapy.html':'bcbs-acquisition-hero','adolescent-therapy.html':'adolescent-acquisition-hero','individual-therapy.html':'hero-psychotherapy-room'}[x.f];
  check('SB-08',x.heroImage?.decoded&&x.heroImage.selected.includes(expected),{f:x.f,width:x.width,image:x.heroImage});
 }
 if(x.heroImage?.sizes&&x.f!=='home-current.html'&&x.f!=='new-clients.html')check('SB-16',x.f==='contact.html#inquiry-form'?contactImageSuitable(x.heroImage):x.heroImage.decoded&&x.heroImage.box?.w>0&&x.heroImage.sizes.includes('51vw'),{f:x.f,width:x.width,image:x.heroImage});
 if(x.f==='about.html'||x.f==='fees-insurance.html')check('SB-15-preserved-hero',!!x.heroImage&&x.heroImage.fallback===baseline?.heroImage?.fallback,{f:x.f,width:x.width,before:baseline?.heroImage,after:x.heroImage});
 if(x.footerGroups.length>=3)check('SB-14-footer-groups',JSON.stringify(x.footerGroups.map(g=>g.heading))===JSON.stringify(['Care','Practice','Connect']),{f:x.f,width:x.width,groups:x.footerGroups.map(g=>g.heading)});
}
const a=report.sweep.find(x=>x.v==='after'&&x.width===1200),b=report.sweep.find(x=>x.v==='after'&&x.width===1201);
check('SB-03',a?.hero&&b?.hero&&a.h1&&b.h1&&Math.abs(a.hero.h-b.hero.h)<a.lineHeight&&Math.abs(a.h1.x-b.h1.x)<=4,{a,b});save();
for(const width of [390,1440])for(const dpr of [1,2]){
 for(const f of ['bcbs-therapy-illinois.html','adolescent-therapy-illinois.html','trauma-therapy-illinois.html','team-jasmine-wilson.html','home-current.html']){
  // A fresh page context per route prevents a prior route's cached portrait
  // from masking actual resource transfers or candidate selection.
  const c=await context(width,844,dpr),p=await c.newPage();
  await observe(p,{stage:'source-selection',v:'source-selection',f,width,dpr},async()=>{
   await load(p,'after',f);
   // Force below-fold portraits into the viewport for actual currentSrc and decoded-image evidence.
   for(const img of await p.locator('main img[src*="founder-environmental"],main img[src*="jasmine-wilson-headshot"]').all()){
    await img.scrollIntoViewIfNeeded();await img.evaluate(e=>e.decode());
   }
   const m=await metrics(p);report.geometry.push({v:'source-selection',f,width,dpr,...m});
   for(const im of m.portraitImages){const isJasmine=im.fallback==='/jasmine-wilson-headshot.png';const expected=isJasmine?/^\/jasmine-wilson-headshot-(320|480|720|960|1122)\.webp$/:/^\/founder-environmental-(480|720|960|1440)\.webp$/;check('SB-07-responsive-portrait',im.decoded&&expected.test(im.selected)&&im.box.w>0&&im.box.h>0&&im.box.x>=-1&&im.box.right<=width+1,{f,width,dpr,image:im});}
   if(f.endsWith('-illinois.html'))check('SB-07-campaign-hero',m.heroImage?.decoded&&/-acquisition-hero-(480|768|960|1280|1664)\.webp$/.test(m.heroImage.selected)&&m.heroImage.box.w>0,{f,width,dpr,image:m.heroImage});
   if(f.endsWith('-illinois.html')){
    // The approved content-placement revision removes duplicate clinician portraits
    // from campaign pages. Assert the stronger zero-download contract, and preserve
    // the actual clinician directory pathway rather than requesting a removed image.
    const requests=await p.evaluate(()=>performance.getEntriesByType('resource').filter(e=>/jasmine-wilson-headshot|founder-environmental/.test(e.name)).map(e=>({path:new URL(e.name).pathname,transferSize:e.transferSize,encodedBodySize:e.encodedBodySize})));
    const directoryLinks=await p.locator('main a[href]').evaluateAll(links=>links.filter(a=>{const u=new URL(a.href);return u.pathname==='/team.html'&&u.hash==='#clinicians'}).length);
    check('SB-07-campaign-portrait-transfer',m.portraitImages.length===0&&requests.length===0&&directoryLinks>=1,{f,width,dpr,portraits:m.portraitImages,requests,directoryLinks,originalEncodedBytes:2821059,savedEncodedBytes:requests.length===0?2821059:null});
   }
   return m;
  });
  await c.close();
 }
}
// Verify the Contact track and actual selected derivative on fresh DPR 1/2
// contexts at the anchor acceptance widths and the required wide desktop.
for(const width of [390,768,1024,1440,1920])for(const dpr of [1,2]){
 const c=await context(width,844,dpr),p=await c.newPage(),f='contact.html#inquiry-form';
 await observe(p,{stage:'contact-source-selection',v:'after',f,width,dpr},async()=>{
  await load(p,'after',f);
  const m=await metrics(p);report.geometry.push({v:'contact-source-selection',f,width,dpr,...m});
  check('SB-16-contact-responsive-density',contactImageSuitable(m.heroImage),{width,dpr,image:m.heroImage});
  check('SB-02-contact-anchor-preserved',m.inquiry&&m.header&&m.inquiry.y-m.header.bottom>=7.5&&m.inquiryHeading.y>=m.header.bottom&&m.firstInput.bottom<=844,{width,dpr,header:m.header,inquiry:m.inquiry,heading:m.inquiryHeading,firstInput:m.firstInput});
  return m;
 });await c.close();
}
check('contact-source-selection-observation-count',report.geometry.filter(x=>x.v==='contact-source-selection').length===10,{actual:report.geometry.filter(x=>x.v==='contact-source-selection').length});
const perf=['home-current.html','bcbs-therapy-illinois.html','adolescent-therapy-illinois.html','trauma-therapy-illinois.html','team-jasmine-wilson.html','group-therapy.html','for-clinicians.html','individual-clinical-consultation.html','assessment-report-support.html'];
for(const f of perf)for(let iteration=1;iteration<=2;iteration++)for(const v of ['before','after']){
 const c=await context(390,844,2),p=await c.newPage(),session=await c.newCDPSession(p);
 await session.send('Network.enable');await session.send('Network.setCacheDisabled',{cacheDisabled:true});
 await session.send('Network.emulateNetworkConditions',{offline:false,latency:150,downloadThroughput:200000,uploadThroughput:93750,connectionType:'cellular3g'});
 await session.send('Emulation.setCPUThrottlingRate',{rate:4});
 await p.addInitScript(()=>{window.auditMetrics={lcp:0,cls:0,shifts:[]};try{new PerformanceObserver(l=>{for(const e of l.getEntries())window.auditMetrics.lcp=e.startTime}).observe({type:'largest-contentful-paint',buffered:true});new PerformanceObserver(l=>{for(const e of l.getEntries())if(!e.hadRecentInput){window.auditMetrics.cls+=e.value;window.auditMetrics.shifts.push({value:e.value,time:e.startTime,sources:e.sources.map(s=>s.node?.className||s.node?.nodeName)})}}).observe({type:'layout-shift',buffered:true})}catch{}});
 const network=[];session.on('Network.loadingFinished',e=>network.push(e.encodedDataLength));
 const data=await observe(p,{stage:'performance',v,f,iteration},async()=>{
  const response=await p.goto(origins[v]+'/'+f,{waitUntil:'load',timeout:120000});
  if(!response||response.status()>=400)throw Error('Performance navigation HTTP failure');
  await p.waitForURL(destination(v,f),{waitUntil:'load',timeout:30000});
  await p.evaluate(()=>document.fonts.ready);await p.waitForTimeout(1500);
  const result=await p.evaluate(()=>({ ...window.auditMetrics,transferBytes:performance.getEntriesByType('resource').reduce((s,e)=>s+e.transferSize,0),navigationTransferBytes:performance.getEntriesByType('navigation')[0]?.transferSize||0,resources:performance.getEntriesByType('resource').map(e=>({name:e.name,transferSize:e.transferSize,encodedBodySize:e.encodedBodySize})),images:[...document.images].map(i=>({src:i.currentSrc,loading:i.loading}))}));
  return {...result,networkEncodedBytes:network.reduce((a,b)=>a+b,0)};
 });
 report.performance.push(data?{f,v,iteration,...data}:{f,v,iteration,error:'Observation failed; see errors'});
 await c.close();save();
}
for(const f of perf){const q=report.performance.filter(x=>x.f===f);check('performance-measurement',q.length===4&&q.every(x=>!x.error&&x.lcp>0),{f,results:q.map(({v,iteration,lcp,cls,transferBytes,error})=>({v,iteration,lcp,cls,transferBytes,error}))});}
for(const x of report.performance.filter(x=>x.f==='group-therapy.html'&&x.v==='after'))check('Group Therapy CLS',x.cls<=.10,x);
check('targeted-observation-count',report.geometry.filter(x=>x.v==='before'||x.v==='after').length===2*Object.values(targeted).reduce((sum,ws)=>sum+ws.length,0),{actual:report.geometry.filter(x=>x.v==='before'||x.v==='after').length});
check('breakpoint-observation-count',report.sweep.length===102,{actual:report.sweep.length});
check('sitewide-observation-count',report.checks.filter(x=>x.id==='sitewide-overflow').length===files.length*widths.length,{expected:files.length*widths.length});
check('source-selection-observation-count',report.geometry.filter(x=>x.v==='source-selection').length===20,{actual:report.geometry.filter(x=>x.v==='source-selection').length});
await browser.close();save();
const failures=report.checks.filter(x=>!x.pass);console.log(JSON.stringify({checks:report.checks.length,failures,performance:report.performance.map(({f,v,iteration,lcp,cls,transferBytes,error})=>({f,v,iteration,lcp,cls,transferBytes,error}))},null,2));if(failures.length)process.exitCode=1;
