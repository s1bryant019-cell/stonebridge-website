import {chromium,firefox,webkit} from 'playwright';
import fs from 'node:fs';
const out='release-candidate-proof/sitewide-maintenance';fs.mkdirSync(out,{recursive:true});
const origins={before:process.env.BASE_URL||'http://127.0.0.1:8882',after:process.env.TEST_URL||'http://127.0.0.1:8001'};
const report={checks:[],anchors:[],images:[],navigation:[],inquiries:[],links:[]};
const save=()=>fs.writeFileSync(out+'/results.json',JSON.stringify(report,null,2));
function check(id,pass,detail){report.checks.push({id,pass:Boolean(pass),detail});if(!pass)console.error('FAILED',id,JSON.stringify(detail));save();}
const routes=fs.readdirSync('.').filter(f=>f.endsWith('.html')&&!['psychotherapy.html','fit-safety-check.html','index.html'].includes(f));
const pro=['for-clinicians.html','assessment-report-support.html','external-clinical-supervision.html','individual-clinical-consultation.html','academic-scholarly-review.html','professional-education-speaking.html'];
const browser=await chromium.launch({headless:true,args:['--no-sandbox']});
async function context(engine,width,height=900,dpr=1,reducedMotion='reduce'){
 const c=await engine.newContext({viewport:{width,height},deviceScaleFactor:dpr,reducedMotion});
 await c.route('**/*',r=>{const u=new URL(r.request().url());if(!['GET','HEAD'].includes(r.request().method()))return r.abort();if(u.hostname==='127.0.0.1'||u.hostname===new URL(origins.after).hostname||['fonts.googleapis.com','fonts.gstatic.com'].includes(u.hostname))return r.continue();return r.abort()});
 return c;
}
async function ready(p){await p.evaluate(()=>document.fonts.ready);await p.waitForLoadState('load');await p.evaluate(async()=>{let prev='',same=0;for(let i=0;i<240;i++){await new Promise(requestAnimationFrame);const key=[scrollY,document.documentElement.scrollHeight,document.querySelector('header.sb8-header')?.getBoundingClientRect().top,document.querySelector('header.sb8-header')?.getBoundingClientRect().bottom].join(',');same=key===prev?same+1:0;prev=key;if(same>=15)return;}throw Error('Document did not settle')});}
async function run(engine,width,fn,height=900,dpr=1,reducedMotion='reduce'){const c=await context(engine,width,height,dpr,reducedMotion),p=await c.newPage();try{await fn(p)}catch(e){check('observation-completed',false,{width,height,dpr,error:String(e),url:p.url()})}finally{await c.close();save()}}
async function goto(p,version,path){await p.goto('about:blank');const r=await p.goto(origins[version]+'/'+path,{waitUntil:'load',timeout:45000});if(!r||r.status()>=400)throw Error('HTTP '+r?.status()+' '+path);await ready(p);}
async function anchor(p,id){
 if(id==='groups-forming')await p.locator('#groups-forming .lobby-showcase-brand img').evaluate(i=>i.decode());
 await ready(p);
 return p.evaluate(id=>{
  const t=document.getElementById(id);if(!t)throw Error('Missing target '+id);
  const h=t.matches('h1,h2,h3,h4')?t:(t.getAttribute('aria-labelledby')&&document.getElementById(t.getAttribute('aria-labelledby')))||t.querySelector('h1,h2,h3,h4')||t;
  const header=document.querySelector('header.sb8-header');if(!header)throw Error('Missing shared navigation');
  const hb=header.getBoundingClientRect(),hs=getComputedStyle(header),tr=t.getBoundingClientRect();
  const obstruction=hs.display!=='none'&&hs.visibility==='visible'&&hb.right>0&&hb.left<innerWidth&&hb.bottom>0&&hb.top<innerHeight?Math.min(innerHeight,hb.bottom):0;
  // The Lobby's semantic H2 is deliberately clipped for screen readers; its
  // approved wordmark and visible editorial title are both required in view.
  let visible=[h];
  if(id==='groups-forming'&&h.matches('h2.visually-hidden')&&h.textContent.trim()==='The Lobby'){
   visible=[t.querySelector('.lobby-showcase-brand img'),t.querySelector('.lobby-showcase-title')];
   if(visible.some(e=>!e)||!visible[0].complete||!visible[0].naturalWidth)throw Error('Missing visible Lobby heading presentation');
  }
  const boxes=visible.map(e=>{
   const r=e.getBoundingClientRect(),cs=getComputedStyle(e),range=document.createRange();range.selectNodeContents(e);
   const samples=e.matches('img')?[r]:[...range.getClientRects()].filter(x=>x.width>0&&x.height>0);
   const hit=samples.length>0&&samples.every(b=>{const x=b.left+b.width/2,y=b.top+b.height/2;const el=document.elementFromPoint(x,y);return !!el&&(e===el||e.contains(el))});
   return {tag:e.tagName,label:e.textContent.trim()||'The Lobby wordmark',left:r.left,right:r.right,top:r.top,bottom:r.bottom,width:r.width,height:r.height,visible:cs.display!=='none'&&cs.visibility==='visible'&&Number(cs.opacity)>0,hit};
  });
  const top=Math.min(...boxes.map(b=>b.top)),bottom=Math.max(...boxes.map(b=>b.bottom));
  return {id,heading:h.textContent.trim().slice(0,150),headingTag:h.tagName,boxes,top,bottom,targetTop:tr.top,header:hb.bottom,headerTop:hb.top,headerHeight:hb.height,obstruction,clearance:top-obstruction,rootPadding:parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop),targetMargin:parseFloat(getComputedStyle(t).scrollMarginTop),viewport:innerHeight,viewportWidth:innerWidth,scrollY,hash:location.hash,hit:boxes.every(b=>b.hit),overflow:document.documentElement.scrollWidth>innerWidth+1};
 },id)
}
function readable(m){return m.hash==='#'+m.id&&m.heading.length>0&&m.clearance>=11.5&&m.bottom<=m.viewport+1&&m.top>=0&&m.boxes.every(b=>b.visible&&b.width>1&&b.height>1&&b.left>=-1&&b.right<=m.viewportWidth+1)&&m.hit&&!m.overflow&&Math.abs(m.rootPadding-m.headerHeight-13)<=1.5&&Math.abs(m.targetMargin)<=.5}
const reference=[['group-therapy.html','before-joining'],['fees-insurance.html','fee-schedule'],['assessment-report-support.html','report-inquiry'],['academic-scholarly-review.html','review-inquiry']];
for(const width of [390,768,1440])for(const [route,id] of reference)await run(browser,width,async p=>{
 await goto(p,'before',route);await p.locator('main a[href="#'+id+'"]').first().click();const m=await anchor(p,id);report.anchors.push({version:'before',route,width,method:'pointer',...m});await p.screenshot({path:out+'/'+route.replace('.html','')+'-'+id+'-'+width+'-before.jpg',type:'jpeg',quality:80});
});
for(const width of [390,768,1440])for(const route of routes)await run(browser,width,async p=>{
 await goto(p,'after',route);
 const inventory=await p.evaluate(()=>[...document.querySelectorAll('main a[href]')].filter(a=>{const u=new URL(a.href);return u.origin===location.origin&&u.pathname===location.pathname&&u.search===location.search&&u.hash&&a.getClientRects().length&&getComputedStyle(a).visibility==='visible'}).map(a=>({href:a.getAttribute('href'),id:decodeURIComponent(new URL(a.href).hash.slice(1))})));
 const unique=[...new Map(inventory.map(x=>[x.id,x])).values()];
 for(const {id,href} of unique){
  await goto(p,'after',route);
  const link=p.locator('main a[href='+JSON.stringify(href)+']:visible').first();
  await link.click();let m=await anchor(p,id);report.anchors.push({version:'after',route,width,method:'pointer',...m});check('W-01-pointer',readable(m),{route,width,...m});
  if(reference.some(([f,t])=>f===route&&t===id))await p.screenshot({path:out+'/'+route.replace('.html','')+'-'+id+'-'+width+'-after.jpg',type:'jpeg',quality:80});
  await p.goBack({waitUntil:'domcontentloaded'});await ready(p);check('W-01-back',!new URL(p.url()).hash,{route,width,id,url:p.url()});
  await p.goForward({waitUntil:'domcontentloaded'});m=await anchor(p,id);check('W-01-forward',readable(m),{route,width,...m});
  await goto(p,'after',route);await p.locator('main a[href='+JSON.stringify(href)+']:visible').first().focus();await p.keyboard.press('Enter');m=await anchor(p,id);report.anchors.push({version:'after',route,width,method:'keyboard',...m});check('W-01-keyboard',readable(m),{route,width,...m});
  await goto(p,'after',route+'#'+id);m=await anchor(p,id);report.anchors.push({version:'after',route,width,method:'direct',...m});check('W-01-direct',readable(m),{route,width,...m});
 }
});
for(const width of [390,768,1440])for(const [route,id] of [['contact.html','inquiry-form'],['team.html','clinicians']])await run(browser,width,async p=>{
 await goto(p,'after',route+'#'+id);const m=await anchor(p,id);check('W-01-protected-direct',readable(m),{route,width,...m});
 if(route==='contact.html'){const extra=await p.evaluate(()=>{const r=s=>document.querySelector(s).getBoundingClientRect(),b=r('header.sb8-header'),h=b.bottom>0&&b.top<innerHeight?Math.min(innerHeight,b.bottom):0;return {intro:r('.contact-form-head p').top,first:r('#consultation-name').bottom,header:h,height:innerHeight}});check('W-01-contact-intro',extra.intro>extra.header&&extra.first<=extra.height,extra);}
});
// Crop geometry and density: original assets, measured effective slot (browser
// parses sizes through a CSS measurement element), actual decoded dimensions,
// transfer entries, and before/after screenshots of each intended scene.
const cards=['adult-therapy','adolescent-therapy','couples-therapy','family-therapy','parent-support','group-therapy'];
async function cardMetrics(p,id){
 const photo=p.locator('#'+id+' > .sb8-service-photo');await photo.scrollIntoViewIfNeeded();await photo.locator('img').evaluate(i=>i.decode());await ready(p);
 return photo.evaluate(async el=>{
  const i=el.querySelector('img'),s=el.querySelector('source'),r=el.getBoundingClientRect(),b=i.getBoundingClientRect(),p=i.closest('picture')?.getBoundingClientRect(),style=getComputedStyle(i);
  let slot=null;for(const part of (s?.sizes||'').split(',')){let value=part.trim();if(!value)continue;let mq='';if(value.startsWith('(')){let depth=0,end=0;for(let n=0;n<value.length;n++){if(value[n]==='(')depth++;if(value[n]===')'&&--depth===0){end=n+1;break;}}mq=value.slice(0,end);value=value.slice(end).trim();if(!matchMedia(mq).matches)continue;}
   const probe=document.createElement('div');probe.style.cssText='position:fixed;visibility:hidden;pointer-events:none;left:0;top:0;width:'+value+';height:0';document.body.append(probe);slot=probe.getBoundingClientRect().width;probe.remove();break;
  }
  const url=new URL(i.currentSrc);const resource=performance.getEntriesByName(url.href).at(-1);const blob=await (await fetch(url.href,{cache:'force-cache'})).blob();const bitmap=await createImageBitmap(blob);
  const dimensions={width:bitmap.width,height:bitmap.height};bitmap.close();
  const candidates=(s?.srcset||'').split(',').map(x=>x.trim().match(/(\S+)\s+(\d+)w$/)).filter(Boolean).map(x=>({path:x[1],width:Number(x[2])}));const chosen=candidates.find(c=>new URL(c.path,location.href).pathname===url.pathname);
  const box=x=>({x:x.x,y:x.y+scrollY,w:x.width,h:x.height,right:x.right,bottom:x.bottom+scrollY});
  const article=el.closest('article');return {id:article.id,figure:box(r),picture:p?box(p):null,img:box(b),slot,selected:url.pathname,dimensions,descriptor:chosen?.width,candidates,fit:style.objectFit,position:style.objectPosition,dpr:devicePixelRatio,transfer:resource?.transferSize??null,encoded:resource?.encodedBodySize??null,heading:box(article.querySelector('h3').getBoundingClientRect()),overflow:document.documentElement.scrollWidth>innerWidth+1};
 });
}
for(const width of [375,390,768,1024,1440])for(const version of ['before','after'])for(const dpr of version==='before'?[1]:[1,2])await run(browser,width,async p=>{
 await goto(p,version,'services.html');const rows=[];
 for(const id of cards){
  const m=await cardMetrics(p,id);rows.push(m);report.images.push({version,width,dpr,...m});
  if(version==='after'){
   const largest=Math.max(...m.candidates.map(x=>x.width)),need=Math.min(m.figure.w*dpr,largest);
   check('W-02-frame',m.picture&&Math.abs(m.figure.w-m.img.w)<=1&&Math.abs(m.figure.h-m.img.h)<=1&&Math.abs(m.picture.w-m.img.w)<=1&&Math.abs(m.picture.h-m.img.h)<=1&&m.fit==='cover'&&!m.overflow,{width,dpr,...m});
   check('W-05-selection',Math.abs(m.slot-m.figure.w)<=Math.max(2,m.figure.w*.025)&&m.descriptor===m.dimensions.width&&m.descriptor>=need*.9&&m.transfer>0&&m.encoded>0&&!m.selected.endsWith('.png'),{width,dpr,...m});
  }
  if(dpr===1){await p.locator('#'+id+' .sb8-service-photo').screenshot({path:out+'/crop-'+id+'-'+width+'-'+version+'.jpg',type:'jpeg',quality:85});}
 }
 if(version==='after')for(const [left,right] of [[rows[0],rows[1]],[rows[2],rows[3]]]){
  const gap=right.figure.x-left.figure.right;
  check('W-04-paired-gutter',width<=760?Math.abs(left.figure.x-right.figure.x)<=1&&right.figure.y>left.figure.y:gap>=19&&gap<=21&&Math.abs(left.figure.w-right.figure.w)<=1&&Math.abs(left.heading.x-left.figure.x)<=1&&Math.abs(right.heading.x-right.figure.x)<=1,{width,dpr,left:left.id,right:right.id,gap});
 }
},900,dpr);
// Before/after actual approved source comparison, without fetching any original PNG
// into the public page or changing deployed assets. Screenshots above are the crops.
for(const width of [390,1440])await run(browser,width,async p=>{
 await goto(p,'after','services.html');const card=p.locator('article#group-therapy');const a=card.getByRole('link',{name:'Explore Group Therapy',exact:true});const candidate=card.locator('a.services-primary-link');const info={width,accessibleTree:await card.ariaSnapshot(),visibleLabel:await candidate.innerText(),href:await candidate.getAttribute('href')};report.links.push(info);check('W-06-group-destination',await a.count()===1&&await a.isVisible()&&info.visibleLabel.trim()==='Explore Group Therapy'&&info.href==='/group-therapy.html',info);await a.click();await ready(p);check('W-06-overview',new URL(p.url()).pathname==='/group-therapy.html'&&!new URL(p.url()).hash&&await p.locator('h1').isVisible()&&await p.locator('main').innerText().then(x=>/gathering interest/i.test(x)),{width,url:p.url()});
});
for(const width of [390,1440])for(const route of pro)await run(browser,width,async p=>{
 const gather=()=>p.evaluate(()=>[...document.querySelectorAll('main a[href^="mailto:"],header a[href^="mailto:"]')].map(a=>({href:a.getAttribute('href'),label:a.textContent.trim(),accessible:a.getAttribute('aria-label')||a.textContent.trim(),visible:!!a.getClientRects().length,h:a.getBoundingClientRect().height,w:a.getBoundingClientRect().width,subject:new URL(a.href).searchParams.get('subject')})));
 await goto(p,'before',route);const before=await gather();await goto(p,'after',route);const after=await gather();const actions=after.filter(a=>a.subject);
 report.inquiries.push({route,width,before,after});check('W-07-email-parity',JSON.stringify(before.map(a=>a.href).sort())===JSON.stringify(after.map(a=>a.href).sort())&&actions.every(a=>/^Email /i.test(a.label)&&/^Email /i.test(a.accessible)&&a.href.startsWith('mailto:info@stonebridgepsychgroup.com?subject=')),{route,width,after});
 const text=await p.locator('main').innerText();check('W-07-email-explanation',text.includes('Email inquiries open a draft message.')&&text.includes('info@stonebridgepsychgroup.com'),{route,width});
 if(route==='for-clinicians.html')await p.locator('#organizations').scrollIntoViewIfNeeded();else await p.locator('main a[href^="mailto:"]').last().scrollIntoViewIfNeeded();
 await p.screenshot({path:out+'/email-'+route.replace('.html','')+'-'+width+'.jpg',type:'jpeg',quality:80});
});
// All four disclosure types in Chromium, Firefox and WebKit. Focus moves via
// real Tab/Shift+Tab; closure must not move focus or close an active ancestor.
for(const [name,engine] of Object.entries({chromium,firefox,webkit})){
 const b=name==='chromium'?browser:await engine.launch({headless:true});
 for(const width of [390,768,1440])await run(b,width,async p=>{
  const compact=width<=1200;
  await goto(p,'after','home-current.html');
  const parent=p.locator('header .compact'),nav=p.locator(compact?'header .compact nav':'header .desktop-nav');
  const pause=()=>p.waitForTimeout(80);
  const opened=async x=>await x.getAttribute('open')!==null;
  for(let i=0;i<4;i++){
   if(compact&&!await opened(parent)){await parent.locator(':scope > summary').focus();await p.keyboard.press('Enter');await pause();}
   const d=nav.locator('.nav-group').nth(i),summary=d.locator(':scope > summary');
   await summary.focus();await p.keyboard.press(i%2?'Space':'Enter');await pause();check('W-03-native-open',await opened(d)&&(!compact||await opened(parent)),{name,width,i});
   const links=d.locator('a');await p.keyboard.press('Tab');await pause();check('W-03-inside',await opened(d)&&(!compact||await opened(parent))&&await d.evaluate(e=>e.contains(document.activeElement)),{name,width,i});
   await links.last().focus();const beforeFocus=await p.evaluate(()=>({tag:document.activeElement?.tagName,text:document.activeElement?.textContent?.trim(),hasFocus:document.hasFocus()}));await p.keyboard.press('Tab');await pause();const departure=await d.evaluate(e=>({open:e.open,inside:e.contains(document.activeElement),tag:document.activeElement?.tagName,text:document.activeElement?.textContent?.trim().slice(0,120),hasFocus:document.hasFocus(),parentOpen:e.closest('.compact')?.open}));check('W-03-forward-exit',!departure.open&&!departure.inside,{name,width,i,beforeFocus,departure});
   if(compact&&!await opened(parent)){await parent.locator(':scope > summary').focus();await p.keyboard.press('Enter');await pause();}
   await summary.focus();await p.keyboard.press('Enter');await pause();await p.keyboard.press('Shift+Tab');await pause();check('W-03-reverse-exit',!await opened(d)&&!await d.evaluate(e=>e.contains(document.activeElement)),{name,width,i});
   if(compact&&!await opened(parent)){await parent.locator(':scope > summary').focus();await p.keyboard.press('Enter');await pause();}
   await summary.focus();await p.keyboard.press('Enter');await p.keyboard.press('Tab');await pause();await p.keyboard.press('Escape');await pause();check('W-03-escape',!await opened(d)&&await summary.evaluate(e=>e===document.activeElement)&&(!compact||await opened(parent)),{name,width,i});
  }
  if(compact){await parent.locator(':scope > summary').focus();if(!await opened(parent))await p.keyboard.press('Enter');await pause();await nav.locator('a:visible').last().focus();await p.keyboard.press('Tab');await pause();check('W-03-parent-exit',!await opened(parent)&&!await parent.evaluate(e=>e.contains(document.activeElement)),{name,width});
   await parent.locator(':scope > summary').focus();await p.keyboard.press('Enter');await pause();await p.keyboard.press('Shift+Tab');await pause();check('W-03-parent-reverse',!await opened(parent),{name,width});}
  if(compact){await parent.locator(':scope > summary').focus();if(!await opened(parent))await p.keyboard.press('Enter');}else{await nav.locator('.nav-group').first().locator(':scope > summary').focus();await p.keyboard.press('Enter');}await pause();check('W-03-outside-precondition',await p.locator('header details[open]').count()>0,{name,width});await p.mouse.click(4,15);await pause();check('W-03-outside-pointer',await p.locator('header details[open]').count()===0,{name,width});await p.screenshot({path:out+'/navigation-'+name+'-'+width+'-after.jpg',type:'jpeg',quality:80});
  report.navigation.push({name,width,completed:true});
 });
 if(name!=='chromium')await b.close();
}
await browser.close();save();const failures=report.checks.filter(x=>!x.pass);console.log(JSON.stringify({checks:report.checks.length,failures,anchors:report.anchors.length,images:report.images.length,navigation:report.navigation.length,inquiries:report.inquiries.length},null,2));if(failures.length)process.exitCode=1;
