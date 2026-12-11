import {chromium} from 'playwright';
import fs from 'node:fs';
const out='release-candidate-proof/updated-audit';fs.mkdirSync(out,{recursive:true});
const base=process.env.BASE_URL||'http://127.0.0.1:8882',candidate=process.env.TEST_URL||'http://127.0.0.1:8001';
const checks=[],measurements=[];const check=(id,pass,detail)=>checks.push({id,pass:Boolean(pass),detail});
const save=()=>fs.writeFileSync(out+'/results.json',JSON.stringify({checks,measurements},null,2));
const browser=await chromium.launch({headless:true,args:['--no-sandbox']});
async function run(origin,route,width,height,fn,version,zoom=1){
 const c=await browser.newContext({viewport:{width,height},reducedMotion:'reduce'});
 const p=await c.newPage();let posts=0;
 await p.route('**/*',r=>{const u=new URL(r.request().url());if(!['GET','HEAD'].includes(r.request().method())){posts++;return r.abort()}return [new URL(origin).hostname,'fonts.googleapis.com','fonts.gstatic.com'].includes(u.hostname)?r.continue():r.abort()});
 try{await p.goto(origin+'/'+route,{waitUntil:'load',timeout:45000});await p.evaluate(()=>document.fonts.ready);if(zoom!==1)await p.addStyleTag({content:'html{font-size:200%!important}'});await p.waitForTimeout(150);await fn(p);check('no-submission',posts===0,{route,width,version,posts})}
 catch(e){check('observation-completed',false,{route,width,height,version,zoom,error:String(e)})}
 finally{await c.close();save()}
}
const geometry=()=>{const b=e=>{const r=e.getBoundingClientRect();return {x:r.x,y:r.y,w:r.width,h:r.height,bottom:r.bottom,right:r.right}};const q=s=>document.querySelector(s);return {header:b(q('header')),viewport:{w:innerWidth,h:innerHeight},documentWidth:document.documentElement.scrollWidth,h1:b(q('h1')),rows:[...document.querySelectorAll('.access-path-row')].map(e=>({text:e.innerText,href:e.querySelector('.btn').getAttribute('href'),description:b(e.querySelector('p')),action:b(e.querySelector('.btn')),hit:(()=>{const a=e.querySelector('.btn'),r=a.getBoundingClientRect();return a.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2))})()})),photo:q('.access-hero-media')?b(q('.access-hero-media')):null}};
for(const [version,origin] of [['before',base],['after',candidate]]){
 for(const width of [375,390,430,768,1440]){const height=width===1440?900:844;await run(origin,'new-clients.html',width,height,async p=>{
  const m=await p.evaluate(geometry);measurements.push({id:'R-03',version,width,height,...m});
  if(version==='after')check('R-03-first-viewport',m.rows.length===2&&m.rows.every(r=>r.description.y>=m.header.bottom&&r.action.y>=m.header.bottom&&r.action.bottom<=height&&r.description.bottom<=height&&r.action.h>=44&&r.hit)&&m.rows[0].action.bottom<=m.rows[1].description.y&&m.documentWidth<=width+1&&(width>700||m.photo.y>=m.rows[1].action.bottom),m);
  if(width===390||width===1440)await p.screenshot({path:out+'/new-clients-'+version+'-'+width+'.jpg',type:'jpeg',quality:82});
 },version)}
 for(const width of [390,1440])await run(origin,'contact.html#inquiry-form',width,844,async p=>{
  const color=[];
  for(const id of ['consultation-name','consultation-email']){
   const field=p.locator('#'+id);await field.scrollIntoViewIfNeeded();
   const rect=await field.evaluate(e=>{const r=e.getBoundingClientRect(),s=getComputedStyle(e);return {x:r.x,y:r.y,w:r.width,h:r.height,border:s.borderLeftColor,borderWidth:parseFloat(s.borderLeftWidth),background:s.backgroundColor,formBackground:getComputedStyle(e.closest('form')).backgroundColor}});
   // Sample the actual painted field and adjacent surface. The desktop form
   // is translucent over photography; screenshots include all alpha layers.
   const png=await p.screenshot({scale:'css',animations:'disabled',caret:'hide'});
   const result=await p.evaluate(async({rect,png,id})=>{
    const image=new Image();image.src='data:image/png;base64,'+png;await image.decode();
    const canvas=document.createElement('canvas');canvas.width=image.width;canvas.height=image.height;const ctx=canvas.getContext('2d',{willReadFrequently:true});ctx.drawImage(image,0,0);
    const pixel=(x,y)=>[...ctx.getImageData(x,y,1,1).data].slice(0,3);
    const rgb=s=>(s.match(/[\d.]+/g)||[]).map(Number).slice(0,3);
    const lum=c=>c.map(v=>v/255).map(v=>v<=.04045?v/12.92:((v+.055)/1.055)**2.4).reduce((s,v,i)=>s+v*[.2126,.7152,.0722][i],0);
    const ratio=(a,b)=>(Math.max(lum(a),lum(b))+.05)/(Math.min(lum(a),lum(b))+.05);
    const expected=rgb(rect.border),samples=[];
    for(const f of [.35,.5,.65]){
     const x=Math.floor(rect.x),y=Math.round(rect.y+rect.h*f);
     const outer=pixel(x-3,y),inner=pixel(Math.ceil(rect.x+rect.borderWidth)+3,y);
     const candidates=[pixel(x,y),pixel(x+1,y)].sort((a,b)=>a.reduce((n,v,i)=>n+(v-expected[i])**2,0)-b.reduce((n,v,i)=>n+(v-expected[i])**2,0));
     const boundary=candidates[0];samples.push({boundary,outer,inner,contrast:Math.min(ratio(boundary,outer),ratio(boundary,inner))});
    }
    return {id,height:rect.h,computedBorder:rect.border,computedFormBackground:rect.formBackground,samples,contrast:Math.min(...samples.map(x=>x.contrast))};
   },{rect,png:png.toString('base64'),id});color.push(result);
  }
  measurements.push({id:'R-01',version,width,color});if(version==='after')check('R-01-boundaries',color.length===2&&color.every(x=>Number.isFinite(x.contrast)&&x.contrast>=3&&x.height>=44),color);
  await p.screenshot({path:out+'/contact-rest-'+version+'-'+width+'.jpg',type:'jpeg',quality:80});
  if(version==='after'){await p.locator('#consultation-name').focus();const focus=await p.locator('#consultation-name').evaluate(e=>({border:getComputedStyle(e).borderColor,shadow:getComputedStyle(e).boxShadow}));await p.screenshot({path:out+'/contact-focus-'+width+'.jpg',type:'jpeg',quality:80});await p.locator('#consultation-submit-button').click();const invalid=await p.locator('#consultation-name').evaluate(e=>({invalid:e.getAttribute('aria-invalid'),focus:document.activeElement===e,border:getComputedStyle(e).borderColor}));check('R-01-invalid-focus',invalid.invalid==='true'&&invalid.focus&&focus.shadow!=='none',{focus,invalid});await p.screenshot({path:out+'/contact-invalid-'+width+'.jpg',type:'jpeg',quality:80})}
 },version);
 for(const width of [375,390,430,768,1440])await run(origin,'fees-insurance.html',width,844,async p=>{
  const m=await p.evaluate(()=>{const t=document.querySelector('.fee-table'),head=t.tHead.rows[0],cells=[...head.cells].map(e=>{const s=getComputedStyle(e),r=document.createRange();r.selectNodeContents(e);return {text:e.textContent.trim(),scope:e.scope,lines:r.getClientRects().length,wrap:s.overflowWrap,tracking:s.letterSpacing,transform:s.textTransform,align:s.textAlign}});const canonicalFeeRows=t=>[...t.querySelectorAll('tbody tr')].filter(tr=>tr.cells.length===3||tr.matches('[data-fee-row]')).map(tr=>{const c=[...tr.cells].map(e=>e.textContent.trim().replace(/\s+/g,' '));const code=tr.querySelector('.fee-code')?.textContent.trim()||c[0].match(/\b\d{5}\b/)?.[0];const id=tr.dataset.feeRow||code||(/consultation/i.test(c[0])?'intro':/care coordination/i.test(c[0])?'admin':c[0]);const duration=tr.cells.length===3?c[1]:tr.querySelector('.fee-duration')?.textContent.trim().replace(/^·\s*/,'')||({'90853':'Per group session','90785':'When clinically applicable','admin':'15 minutes'}[id]);const unit=tr.querySelector('.fee-unit')?.textContent.trim();if(tr.cells.length===2&&({'90853':'per session','90785':'when clinically applicable','admin':'per 15 minutes'}[id])!==unit)throw Error('fee unit mismatch '+id);return [id,duration,c.at(-1).match(/\$\d+/)?.[0]??c.at(-1)]});return {cells,headHeight:head.getBoundingClientRect().height,rows:canonicalFeeRows(t),overflow:document.documentElement.scrollWidth>innerWidth+1}});
  measurements.push({id:'R-02',version,width,...m});if(version==='after'){const b=measurements.find(x=>x.id==='R-02'&&x.version==='before'&&x.width===width);check('R-02-fees',JSON.stringify(m.rows)===JSON.stringify(b.rows)&&m.cells.map(c=>c.text).join('|')==='Service|Standard fee'&&m.cells.every(c=>c.scope==='col'&&c.lines<=2)&&m.cells.at(-1).align==='right'&&!m.overflow&&(width>760||m.cells.every(c=>c.wrap==='normal'&&c.transform==='none')),m)}if(width===390||width===1440)await p.locator('.fee-table').screenshot({path:out+'/fees-'+version+'-'+width+'.jpg',type:'jpeg',quality:82});
 },version);
 await run(origin,'home-current.html',1180,900,async p=>{
  const sweep=[];for(const width of [...Array.from({length:51},(_,i)=>1180+i),1280,1440,1920,2560]){await p.setViewportSize({width,height:900});await p.waitForTimeout(60);sweep.push(await p.evaluate(()=>{const q=s=>document.querySelector(s),r=s=>q(s).getBoundingClientRect();return {width:innerWidth,header:r('header').height,hero:r('.home-hero').height,trust:r('.trust-band').top,h1x:r('.home-hero h1').x,h1height:r('.home-hero h1').height,padding:getComputedStyle(q('.home-hero .hero-copy')).paddingTop,overflow:document.documentElement.scrollWidth>innerWidth+1}}))}
  measurements.push({id:'R-06',version,sweep});const a=sweep.find(x=>x.width===1200),b=sweep.find(x=>x.width===1201);if(version==='after'){const previous=measurements.find(x=>x.id==='R-06'&&x.version==='before').sweep.find(x=>x.width===1440);const current=sweep.find(x=>x.width===1440);check('R-06-breakpoint',Math.abs(b.trust-a.trust)<=Math.abs(b.header-a.header)+3&&Math.abs(a.h1x-b.h1x)<=4&&Math.abs(a.h1height-b.h1height)<2&&Math.abs(previous.hero-current.hero)<=3&&!sweep.some(x=>x.overflow),{a,b,previous,current})}
  for(const w of [1200,1201,1440]){await p.setViewportSize({width:w,height:900});await p.waitForTimeout(100);await p.screenshot({path:out+'/home-'+version+'-'+w+'.jpg',type:'jpeg',quality:80})}
 },version);
 for(const width of [390,768,1440])await run(origin,'portal.html',width,900,async p=>{
  const m=await p.evaluate(()=>({headerActions:[...document.querySelectorAll('header .header-action a,header .compact .button')].map(e=>e.getAttribute('href')),primary:[...document.querySelectorAll('main .btn-primary')].map(e=>e.getAttribute('href')),secondary:document.querySelector('.portal-new-client a')?.getAttribute('href'),overflow:document.documentElement.scrollWidth>innerWidth+1}));measurements.push({id:'R-07',version,width,...m});if(version==='after')check('R-07-portal',m.headerActions.length===0&&m.primary.length===1&&m.primary[0]==='https://www.therapyportal.com/p/stonebridge60634/'&&m.secondary==='/new-clients'&&!m.overflow,m);if(width===390||width===1440)await p.screenshot({path:out+'/portal-'+version+'-'+width+'.jpg',type:'jpeg',quality:80});
 },version);
}
for(const width of [390,768,1440])for(const route of ['services.html','new-clients.html'])await run(candidate,route,width,844,async p=>{
 const a=p.getByRole('main').getByRole('link',{name:'Request a Free Consultation',exact:true});
 check('R-04-visible-action',await a.count()===1&&await a.isVisible()&&await a.getAttribute('href')==='/contact.html#inquiry-form',{route,width});
 await a.click();await p.waitForURL('**/contact.html#inquiry-form');await p.evaluate(()=>document.fonts.ready);
 // Allow font/image layout to settle without scrolling or overriding native anchor behavior.
 await p.evaluate(async()=>{let prev='',stable=0;for(let i=0;i<180;i++){await new Promise(requestAnimationFrame);const r=document.querySelector('.contact-form-head').getBoundingClientRect(),key=[scrollY,r.top,r.height].join(',');stable=key===prev?stable+1:0;prev=key;if(stable>=12)return;}throw Error('Form landing did not stabilize')});
 const m=await p.evaluate(()=>{
  const b=s=>{const e=document.querySelector(s),r=e.getBoundingClientRect();return {top:r.top,bottom:r.bottom,left:r.left,right:r.right,hit:e.contains(document.elementFromPoint(r.left+r.width/2,r.top+r.height/2))}};
  return {hash:location.hash,header:document.querySelector('header').getBoundingClientRect().bottom,form:document.querySelector('#inquiry-form').getBoundingClientRect().top,eyebrow:b('.contact-form-head .form-eyebrow'),heading:b('#consultation-request-title'),intro:b('.contact-form-head p'),label:b('label[for="consultation-name"]'),input:b('#consultation-name'),viewport:innerHeight,scrollMargin:getComputedStyle(document.querySelector('#inquiry-form')).scrollMarginTop}
 });
 // The section has decorative top padding; the meaningful introduction, label
 // and first field, rather than that outer edge, must clear the sticky header.
 check('R-04-direct-link',m.hash==='#inquiry-form'&&[m.eyebrow,m.heading,m.intro,m.label,m.input].every(x=>x.top>=m.header+7.5&&x.bottom<=m.viewport&&x.hit)&&m.heading.bottom<=m.intro.top+1&&m.intro.bottom<=m.label.top&&m.label.bottom<=m.input.top+1,{route,width,...m});
 await p.screenshot({path:out+'/direct-'+route.replace('.html','')+'-'+width+'.jpg',type:'jpeg',quality:80});
 await p.goBack({waitUntil:'domcontentloaded'});check('R-04-browser-history',new URL(p.url()).pathname==='/'+route,{route,width,back:p.url()});
},'after');
for(const route of ['home-current.html','index.html','team.html','team-founder.html','team-jasmine-wilson.html','for-clinicians.html'])await run(candidate,route,390,844,async p=>{const m=await p.locator('footer').innerText();check('R-05-footer',m.includes('Care begins with fit.')&&!m.includes('Consultation First. Fit Matters.'),{route})},'after');
for(const route of ['new-clients.html','fees-insurance.html'])for(const width of [375,390,1440])await run(candidate,route,width,844,async p=>{const m=await p.evaluate(()=>({w:innerWidth,scroll:document.documentElement.scrollWidth,paths:[...document.querySelectorAll('.access-path-row a')].map(e=>({h:e.getBoundingClientRect().height,w:e.getBoundingClientRect().width})),cells:document.querySelectorAll('.fee-table tr[data-fee-row]>td').length}));check('enlarged-text',m.scroll<=m.w+1&&(route==='fees-insurance.html'?m.cells===20:m.paths.length===2&&m.paths.every(x=>x.h>=44&&x.w>0)),{route,width,...m})},'after',2);
await browser.close();save();const failures=checks.filter(x=>!x.pass);console.log(JSON.stringify({checks:checks.length,failures,measurements:measurements.filter(x=>x.version==='after'&&['R-01','R-03','R-06'].includes(x.id))},null,2));if(failures.length)process.exitCode=1;
