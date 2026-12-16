/**
 * Stonebridge comprehensive preview-only visual QA.
 * No external writes, no form submissions, no production-domain promotion.
 * Captures the actual DOM rendered in a headless browser and runs axe WCAG checks.
 */
import fs from 'node:fs';
import path from 'node:path';
import {createServer} from 'node:http';
import puppeteer from 'puppeteer-core';
import axe from 'axe-core';

const root=process.cwd();
const out=path.resolve('visual-full-site-review');
fs.mkdirSync(out,{recursive:true});
const all=fs.readdirSync(root).filter(n=>n.endsWith('.html')&&!['home-current.html','index.html','fit-safety-check.html'].includes(n)).sort();
const pages=['home-current.html','index.html',...all];
const widths=[390,768,1440,1920];
const extra=[{file:'home-current.html',width:1024},{file:'index.html',width:1024},{file:'home-current.html',width:720},{file:'index.html',width:720},{file:'team-founder.html',width:2560},{file:'team-jasmine-wilson.html',width:2560}];
const type={'.html':'text/html; charset=utf-8','.css':'text/css','.js':'text/javascript','.png':'image/png','.jpg':'image/jpeg','.jpeg':'image/jpeg','.svg':'image/svg+xml','.webp':'image/webp','.ico':'image/x-icon','.woff2':'font/woff2','.json':'application/json'};
const server=createServer((req,res)=>{
  const pathname=decodeURIComponent(new URL(req.url,'http://localhost').pathname);
  const target=path.resolve(root,'.'+(pathname==='/'?'/home-current.html':pathname));
  if(!target.startsWith(root+path.sep)||!fs.existsSync(target)||!fs.statSync(target).isFile()){res.writeHead(404);res.end('Not found');return}
  res.writeHead(200,{'Content-Type':type[path.extname(target)]||'application/octet-stream','Cache-Control':'no-store'});
  res.end(fs.readFileSync(target));
});
await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
const origin='http://127.0.0.1:'+server.address().port;
const browser=await puppeteer.launch({executablePath:process.env.CHROME_BIN||'/usr/bin/google-chrome',headless:true,args:['--no-sandbox','--disable-dev-shm-usage','--disable-background-networking']});
const records=[], brokenLinks=[], browserErrors=[], imageErrors=[], violations=[], heroEvidence=[], keyboard=[], referenceEvidence=[];
const references={'index.html':'homepage.html','home-current.html':'homepage.html','team.html':'team.html','team-founder.html':'founder.html','team-jasmine-wilson.html':'jasmine.html','for-clinicians.html':'professional-hub.html'};
const profileGeometry=()=>{const selectors=['.study-opening .study-wrap','.study-opening .study-portrait','.study-opening .study-opening-copy','.study-index .study-wrap','.study-philosophy .study-wrap','.study-philosophy .profile-environment','.study-clinical .study-wrap','.study-practical .study-wrap','.study-background .study-wrap'];return Object.fromEntries(selectors.map(s=>{const e=document.querySelector(s);if(!e)return [s,null];const r=e.getBoundingClientRect(),cs=getComputedStyle(e);return [s,{x:r.x,w:r.width,maxWidth:cs.maxWidth,grid:cs.gridTemplateColumns,gap:cs.columnGap}]}))};
const layoutGeometry=()=>[...document.querySelectorAll('main>section,main>nav,main>div,main .study-wrap,main .wrap,main [class$="-shell"],main [class$="-container"],main [class$="-inner"]')].filter(e=>e.getClientRects().length).map(e=>{const r=e.getBoundingClientRect(),s=getComputedStyle(e);return {tag:e.tagName,id:e.id,classes:e.className,x:Math.round(r.x),y:Math.round(r.y),width:Math.round(r.width),height:Math.round(r.height),maxWidth:s.maxWidth,paddingBlock:s.paddingBlock,gap:s.gap}});
const slug=name=>name.replace(/\.html$/,'');
const sleep=ms=>new Promise(resolve=>setTimeout(resolve,ms));
const rgb=color=>{
 const m=String(color).match(/rgba?\((\d+)[,\s]+(\d+)[,\s]+(\d+)/);
 return m?[+m[1],+m[2],+m[3]]:null;
};
function contrast(a,b) {
 if(!a||!b)return null;
 const L=c=>{const x=c.map(n=>n/255).map(n=>n<=.04045?n/12.92:((n+.055)/1.055)**2.4);return x[0]*.2126+x[1]*.7152+x[2]*.0722};
 const v=[L(a),L(b)].sort((x,y)=>y-x);return Math.round(100*(v[0]+.05)/(v[1]+.05))/100;
}
const bgFor=(file,width)=>['index.html','home-current.html'].includes(file)&&width>=901?'#0F2A45':'#FAF5EF';
const fromHex=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16));
const cases=[...pages.flatMap(file=>widths.map(width=>({file,width}))),...extra];
try{
 for(const {file,width} of cases){
  const page=await browser.newPage();
  const errors=[];
  try{
   await page.setViewport({width,height:width===1024?720:900,deviceScaleFactor:1,isMobile:false,hasTouch:false});
   page.on('pageerror',error=>errors.push(error.message));
   page.on('console',msg=>{if(msg.type()==='error'&&/Uncaught/.test(msg.text()))errors.push(msg.text())});
   const response=await page.goto(origin+'/'+file,{waitUntil:'domcontentloaded',timeout:30000});
   await page.evaluate(async()=>{
     await document.fonts.ready;
     const images=[...document.images];images.forEach(img=>img.loading='eager');
     await Promise.all(images.map(img=>Promise.race([img.decode().catch(()=>null),new Promise(r=>setTimeout(r,1800))])));
   });
   await sleep(150);
   if(file==='home-current.html'){
     const closing=await page.evaluate(()=>{
       const quote=document.querySelector('.sb8-perspective'),section=document.querySelector('.home-closing');
       const details=section.querySelector('details'),summary=details.querySelector('summary');
       const height=el=>Math.round(el.getBoundingClientRect().height);
       const result={quote:height(quote),closing:height(section),issues:[]};
       if(innerWidth>=1440 && (result.quote>280 || result.closing>420))result.issues.push('excess height');
       for(const el of [quote,section,summary,...section.querySelectorAll('.actions a')]){
         if(el.scrollWidth>el.clientWidth+1)result.issues.push('overflow');
       }
       if(height(summary)<44||[...section.querySelectorAll('.actions a')].some(a=>height(a)<44))result.issues.push('tap size');
       summary.click();
       if(!details.open||!height(details.querySelector('.detail-body')))result.issues.push('expand');
       summary.click();
       if(details.open)result.issues.push('collapse');
       return result;
     });
     console.log('Homepage spacing',width,JSON.stringify(closing));
     if(closing.issues.length)errors.push('Homepage closing: '+closing.issues.join(', '));
   }
   const footerCheck=await page.evaluate(()=>{
     const f=document.querySelector('footer.sb-shared-footer');
     if(!f)return null;
     const grid=f.querySelector('.footer-grid'),bottom=f.querySelector('.footer-bottom');
     const visible=el=>Boolean(el && el.getClientRects().length);
     const profile=[...f.querySelectorAll('a[href*="psychologytoday.com/profile"]')].filter(visible);
     const issues=[];
     if(profile.length!==(f.dataset.sbFooter==='practice-only'?0:1))issues.push('profile links');
     if(!visible(bottom.querySelector('a[href="privacy-information.html"]')))issues.push('privacy');
     if(parseFloat(getComputedStyle(grid).borderBottomWidth)||!parseFloat(getComputedStyle(bottom).borderTopWidth))issues.push('divider');
     if(f.scrollWidth>f.clientWidth+1||[...f.querySelectorAll('a')].some(a=>visible(a)&&a.scrollWidth>a.clientWidth+2))issues.push('overflow');
     const height=Math.round(f.getBoundingClientRect().height);
     if(innerWidth>=1200 && height>280)issues.push('desktop height');
     return {height,profile:profile[0]?.className,issues};
   });
   if(footerCheck){
     if(['careers.html','home-current.html','fees-insurance.html'].includes(file)||footerCheck.issues.length)console.log('Footer check',file,width,JSON.stringify(footerCheck));
     if(footerCheck.issues.length)errors.push('Footer '+footerCheck.issues.join(', '));
   }
   const metric=await page.evaluate(()=>{
     const sectionNames=[['hero','.home-hero'],['recognition','.home-recognition'],['services','.home-services'],['clinicians','.home-clinicians'],['perspective','.home-perspective'],['getting-started','.home-start-steps'],['final','.home-final'],['header','header'],['footer','footer']];
     const styleInfo=el=>{if(!el)return null;const s=getComputedStyle(el),r=el.getBoundingClientRect();return {text:el.textContent?.trim().replace(/\s+/g,' ').slice(0,180),color:s.color,backgroundColor:s.backgroundColor,backgroundImage:s.backgroundImage.slice(0,160),fontSize:s.fontSize,fontFamily:s.fontFamily,lineHeight:s.lineHeight,display:s.display,visibility:s.visibility,opacity:s.opacity,outlineStyle:s.outlineStyle,outlineWidth:s.outlineWidth,rect:{x:r.x,y:r.y,w:r.width,h:r.height}}};
     const hero=document.querySelector('.home-hero');
     const cta=hero?.querySelector('.home-hero-action--secondary, .actions .text-link');
     const facts=hero?.querySelector('.home-hero-facts, .hero-fact');
     const primary=hero?.querySelector('.home-hero-action--primary, .actions .button');
     const nav=document.querySelector('header .menu');
     const root=document.documentElement;
     const imgs=[...document.images].filter(im=>!im.complete||im.naturalWidth===0).map(im=>({src:im.getAttribute('src'),alt:im.alt}));
     const sections=sectionNames.map(([name,sel])=>({name,...styleInfo(document.querySelector(sel))}));
     const cards=[...document.querySelectorAll('.home-service-card,.home-clinician-card,.home-step-card,.services-primary-item,.team-clinician-card')].map(c=>{const r=c.getBoundingClientRect(),p=c.querySelector('p');return {label:c.querySelector('h2,h3')?.textContent?.trim().slice(0,90),width:Math.round(r.width),height:Math.round(r.height),pHeight:p&&Math.round(p.getBoundingClientRect().height),overflowX:c.scrollWidth>c.clientWidth+2,overflowY:c.scrollHeight>c.clientHeight+2}});
     return {title:document.title,url:location.pathname,viewportWidth:innerWidth,scrollWidth:root.scrollWidth,scrollHeight:root.scrollHeight,h1:[...document.querySelectorAll('h1')].map(x=>x.textContent.trim()),sections,hero:hero?{approved:document.body.hasAttribute('data-sb8-approved'),background:styleInfo(hero),copy:styleInfo(hero.querySelector('.hero-copy')),secondary:styleInfo(cta),primary:styleInfo(primary),status:styleInfo(facts),statusItems:[...facts?.querySelectorAll('li')||[]].map(styleInfo)}:null,missingImages:imgs,cards,nav:styleInfo(nav),headings:[...document.querySelectorAll('h1,h2')].map(h=>({tag:h.tagName,text:h.textContent.trim().slice(0,120),width:Math.round(h.getBoundingClientRect().width),overflow:h.scrollWidth>h.clientWidth+2})),links:[...document.querySelectorAll('a[href]')].map(a=>({href:a.getAttribute('href'),text:a.textContent.trim().slice(0,85)})),focusableCount:document.querySelectorAll('a[href],button,input,select,textarea').length};
   });
   metric.file=file;metric.width=width;metric.http=response.status();metric.layout=await page.evaluate(layoutGeometry);
   records.push(metric);
   if(errors.length)browserErrors.push({file,width,errors});
   if(metric.missingImages.length)imageErrors.push({file,width,images:metric.missingImages});
   if(metric.scrollWidth>width+1)browserErrors.push({file,width,error:'horizontal overflow',scrollWidth:metric.scrollWidth});
   const hrefs=metric.links.filter(l=>l.href&&!/^(?:https?:|mailto:|tel:|javascript:|data:|#)/.test(l.href));
   for(const link of hrefs){
     const u=new URL(link.href,origin+'/'+file);
     if(u.hostname!==new URL(origin).hostname)continue;
     let filename=decodeURIComponent(u.pathname).replace(/^\//,'');
     if(!filename)filename='home-current.html';
     const rewrites={'new-clients':'new-clients.html','bcbs-therapy-illinois':'bcbs-therapy-illinois.html','trauma-therapy-illinois':'trauma-therapy-illinois.html','adolescent-therapy-illinois':'adolescent-therapy-illinois.html'};
     filename=rewrites[filename]||filename;
     if(!fs.existsSync(path.resolve(root,filename)))brokenLinks.push({file,width,href:link.href,text:link.text});
   }
   const axeResult=await page.addScriptTag({content:axe.source}).then(()=>page.evaluate(async()=>await window.axe.run(document,{runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21a','wcag21aa','wcag22aa']}})));
   const thisViolations=axeResult.violations.map(v=>({id:v.id,impact:v.impact,description:v.help,targets:v.nodes.slice(0,9).map(n=>({target:n.target,summary:n.failureSummary?.slice(0,260)})),count:v.nodes.length}));
   violations.push({file,width,violations:thisViolations,incompleteContrast:axeResult.incomplete.filter(x=>x.id==='color-contrast').map(x=>x.nodes.length)});
   const safe=slug(file)+'-'+width;
   await page.screenshot({path:path.join(out,safe+'-full.jpg'),type:'jpeg',quality:67,fullPage:true,animations:'disabled'});
   // Compare actual same-width renders, not an earlier contact sheet or source-only approximation.
   if(references[file]&&([390,768,1440,1920,2560].includes(width))){
     const reference=await browser.newPage();
     try{
       await reference.setViewport({width,height:900,deviceScaleFactor:1,isMobile:false,hasTouch:false});
       const rr=await reference.goto(origin+'/ops/phase8a-photographic/'+references[file],{waitUntil:'domcontentloaded',timeout:30000});
       await reference.evaluate(async()=>{await document.fonts.ready;const images=[...document.images];images.forEach(img=>img.loading='eager');await Promise.all(images.map(img=>Promise.race([img.decode().catch(()=>null),new Promise(r=>setTimeout(r,1800))])));});
       if(rr.status()!==200)throw Error('Approved reference returned '+rr.status());
       await reference.screenshot({path:path.join(out,safe+'-approved-reference.jpg'),type:'jpeg',quality:67,fullPage:true});
       const entry={file,width,reference:references[file],candidateLayout:metric.layout,approvedLayout:await reference.evaluate(layoutGeometry)};
       if(file==='team-founder.html'||file==='team-jasmine-wilson.html'){
         entry.candidate=await page.evaluate(profileGeometry);entry.approved=await reference.evaluate(profileGeometry);
         for(const [selector,expected] of Object.entries(entry.approved)){
           const actual=entry.candidate[selector];
           if(!expected||!actual||Math.abs(actual.x-expected.x)>2||Math.abs(actual.w-expected.w)>2||actual.maxWidth!==expected.maxWidth){
             browserErrors.push({file,width,error:'Approved profile editorial geometry mismatch',selector,actual,expected});
           }
         }
       }
       referenceEvidence.push(entry);
     }finally{await reference.close()}
   }
   if(metric.hero){
     const hero=await page.$('.home-hero');
     if(hero)await hero.screenshot({path:path.join(out,safe+'-hero.png')});
     const back=metric.hero.approved?rgb(metric.hero.background.backgroundColor):fromHex(bgFor(file,width));
     const status=metric.hero.status,secondary=metric.hero.secondary;
     const individualStatus=metric.hero.statusItems.map(item=>({text:item.text,color:item.color,fontSize:item.fontSize,contrast:contrast(rgb(item.color),back)}));
     const navBlock={file,width,assumedHeroSurface:metric.hero.approved?metric.hero.background.backgroundColor:bgFor(file,width),statusColor:status?.color,secondaryColor:secondary?.color,statusContrast:contrast(rgb(status?.color),back),statusItems:individualStatus,secondaryContrast:contrast(rgb(secondary?.color),back),fontSize:status?.fontSize,primaryColor:metric.hero.primary?.color,primaryBackground:metric.hero.primary?.backgroundColor,primaryContrast:contrast(rgb(metric.hero.primary?.color),rgb(metric.hero.primary?.backgroundColor))};
     heroEvidence.push(navBlock);
     if(navBlock.statusContrast!==null&&navBlock.statusContrast<4.5)browserErrors.push({file,width,error:'Hero status container contrast below WCAG AA',...navBlock});
     for(const item of individualStatus){
       if(item.contrast===null||item.contrast<4.5)browserErrors.push({file,width,error:'Visible hero status item contrast below WCAG AA',item,background:bgFor(file,width)});
       if(parseFloat(item.fontSize)<14)browserErrors.push({file,width,error:'Visible hero status item font below 14px',item});
     }
     if(navBlock.secondaryContrast!==null&&navBlock.secondaryContrast<4.5)browserErrors.push({file,width,error:'Hero secondary contrast below WCAG AA',...navBlock});
     if(navBlock.primaryContrast!==null&&navBlock.primaryContrast<4.5)browserErrors.push({file,width,error:'Primary hero booking control contrast below 4.5:1',...navBlock});
     if(metric.hero.secondary&&metric.hero.secondary.visibility!=='visible')browserErrors.push({file,width,error:'Hero secondary link hidden'});
     if(metric.hero.secondary&&parseFloat(metric.hero.secondary.opacity)<.99)browserErrors.push({file,width,error:'Hero secondary link opacity reduced'});
     for(const item of metric.hero.statusItems)if(parseFloat(item.opacity)<.99||item.visibility!=='visible')browserErrors.push({file,width,error:'A hero status item was hidden or faded',text:item.text,opacity:item.opacity});
     if(status&&parseFloat(status.fontSize)<14)browserErrors.push({file,width,error:'Hero status below 14px',fontSize:status.fontSize});
     if(metric.hero.approved&&(!status||!secondary||!metric.hero.primary||!back||navBlock.statusContrast===null||navBlock.secondaryContrast===null||navBlock.primaryContrast===null))browserErrors.push({file,width,error:'Missing required approved-home hero contrast measurements'});
     const selector=metric.hero.approved?'.home-hero .actions .text-link':'.home-hero-action--secondary';
     const link=await page.$(selector);
     if(link){
       await page.keyboard.press('Tab');await link.focus();const focus=await page.evaluate(()=>{const a=document.activeElement,s=getComputedStyle(a);return {text:a.textContent.trim(),outline:s.outlineStyle,outlineWidth:s.outlineWidth,outlineColor:s.outlineColor,boxShadow:s.boxShadow}});
       if(width===1024||width===1440||width===390){
         await page.screenshot({path:path.join(out,safe+'-focus.jpg'),type:'jpeg',quality:72,clip:{x:0,y:0,width,height:Math.min(650,900)},captureBeyondViewport:true});
         await page.hover(selector);
         const hover=await page.evaluate(sel=>{const s=getComputedStyle(document.querySelector(sel));return {color:s.color,textDecorationColor:s.textDecorationColor}},selector);
         keyboard.push({file,width,focus,hover});
       }
       if(focus.outline==='none'&&focus.boxShadow==='none')browserErrors.push({file,width,error:'Hero secondary focus has no visible outline'});
     }
   }
   await page.close();
  }catch(e){browserErrors.push({file,width,error:String(e),stack:String(e.stack).slice(0,900)});await page.close();}
 }
}finally{await browser.close();await new Promise(resolve=>server.close(resolve));}
const dedupBroken=[...new Map(brokenLinks.map(x=>[x.file+':'+x.href,x])).values()];
const summary={browser:'Puppeteer Chromium',date:new Date().toISOString(),files:pages.length,viewports:widths,additionalViewportCases:extra,actualScreenshots:records.length,referenceEvidence,heroEvidence,keyboard,report:{browserErrors,imageErrors,brokenLinks:dedupBroken,accessibilityViolations:violations.filter(x=>x.violations.length>0)},records:records.map(({links,...rest})=>rest)};
fs.writeFileSync(path.join(out,'results.json'),JSON.stringify(summary,null,2));
const gallery=['<!doctype html><meta charset="utf-8"><title>Stonebridge Full-Site Visual Review</title><style>body{background:#f5efe8;color:#163b61;font:16px system-ui;max-width:1200px;margin:auto;padding:24px}h2{margin-top:48px}img{width:100%;height:auto;border:1px solid #d6c9b9;border-radius:4px}.screens{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:14px}a{color:#163b61}@media(max-width:800px){.screens{grid-template-columns:1fr}}</style><h1>Stonebridge full-site visual review</h1><p>Captured from the review branch in Chromium. No form submissions.</p><p><a href="results.json">Accessibility, hero contrast, overflow and link results (JSON)</a></p>'];
for(const file of pages){gallery.push('<h2>'+file+'</h2><div class="screens">');for(const width of widths)gallery.push('<figure><figcaption>'+width+'px</figcaption><a href="'+slug(file)+'-'+width+'-full.jpg"><img loading="lazy" src="'+slug(file)+'-'+width+'-full.jpg" alt="'+file+' '+width+'px"></a></figure>');gallery.push('</div>');if(references[file]){gallery.push('<h3>Approved Phase 8A reference (same viewport)</h3><div class="screens">');for(const width of widths)gallery.push('<figure><figcaption>'+width+'px reference</figcaption><a href="'+slug(file)+'-'+width+'-approved-reference.jpg"><img loading="lazy" src="'+slug(file)+'-'+width+'-approved-reference.jpg" alt="Approved reference '+file+' '+width+'px"></a></figure>');gallery.push('</div>');}if(file==='team-founder.html'||file==='team-jasmine-wilson.html')gallery.push('<p><a href="'+slug(file)+'-2560-full.jpg">2560px candidate</a> · <a href="'+slug(file)+'-2560-approved-reference.jpg">2560px approved reference</a></p>');}
gallery.push('</html>');fs.writeFileSync(path.join(out,'gallery.html'),gallery.join('\n'));
console.log(JSON.stringify({files:pages.length,screenshots:records.length,missingImages:imageErrors.length,brokenLinks:dedupBroken.length,browserErrors:browserErrors.length,axeViolatingCases:violations.filter(x=>x.violations.length).length,heroEvidence,keyboard},null,2));
if(browserErrors.length||imageErrors.length||dedupBroken.length||violations.some(x=>x.violations.length)||records.length!==cases.length)process.exitCode=1;
