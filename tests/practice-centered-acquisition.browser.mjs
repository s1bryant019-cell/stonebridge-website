import assert from 'node:assert/strict';
import {chromium,firefox,webkit} from 'playwright';
import AxeBuilder from '@axe-core/playwright';
import fs from 'node:fs';
const base='http://127.0.0.1:8001',out='phase4-proof';
const booking='https://www.therapyportal.com/p/stonebridge60634/appointments/availability/';
const paths=['team-founder.html','home-current.html','index.html','team.html','adult-therapy.html','adolescent-therapy.html','new-clients.html','team-jasmine-wilson.html'];
const availabilityPages={'couples-therapy.html':'couples','family-therapy.html':'family','parent-support.html':'parent'};
const inquiry='contact.html#inquiry-form';
paths.push(...Object.keys(availabilityPages),'group-therapy.html');
const widths=[1440,1280,768,390,320];
const rows=[];
fs.mkdirSync(out,{recursive:true});
for(const [browserName,engine] of Object.entries({chromium,firefox,webkit})){
 const browser=await engine.launch({headless:true});
 try{
  for(const width of widths){
   const ctx=await browser.newContext({viewport:{width,height:900}});
   await ctx.route('**/*',r=>r.request().url().startsWith(base+'/')?r.continue():r.abort());
   const p=await ctx.newPage();const errors=[];p.on('pageerror',e=>errors.push(e.message));
   for(const path of paths){
    errors.length=0;
    const response=await p.goto(base+'/'+path,{waitUntil:'load'});assert.equal(response.status(),200);
    await p.waitForFunction(()=>document.getElementById('stonebridge-script-core')&&document.querySelector('header.sb-global-header'));
    await p.evaluate(()=>document.fonts.ready);
    const modality=availabilityPages[path];
    const section=modality?'.'+modality+'-hero':path==='group-therapy.html'?'#groups-forming':path==='team-founder.html'?'section[aria-labelledby="founder-psychotherapy-availability-title"]':path==='team.html'?'#clinicians':path==='index.html'||path==='home-current.html'?'.home-clinicians':path==='new-clients.html'?'.access-template-section':path==='team-jasmine-wilson.html'?'#practical-details':'section[aria-labelledby="individual-clinicians-title"]';
    const s=p.locator(section);
    assert.equal(await s.count(),1,path);
    if(modality){
     const hero=s, final=p.locator('.'+modality+'-cta');
     assert.equal(await p.locator('main .sb-utility-strip__item').filter({hasText:'Inquire About Availability'}).count(),1);
     assert.match(await hero.innerText(),/Clinician availability and clinical fit must be confirmed before scheduling/);
     assert.match(await final.innerText(),/An inquiry does not confirm an appointment/);
     assert.equal(await p.locator('a[href="'+booking+'"]').count(),0);
     assert.doesNotMatch(await p.locator('main').innerText(),/Accepting new clients|Request an Appointment/i);
     for(const a of [p.locator('header .header-cta a'),hero.getByRole('link',{name:'Inquire About Availability',exact:true}),final.getByRole('link',{name:'Inquire About Availability',exact:true}),p.locator('.sb-mobile-consultation-cta')]){
      assert.equal(await a.count(),1);
      assert.equal(await a.evaluate(e=>new URL(e.href).pathname+new URL(e.href).hash),'/contact.html#inquiry-form');
      assert.equal(await a.textContent(),'Inquire About Availability');
     }
     const sticky=p.locator('.sb-mobile-consultation-cta');
     if(width<=760){
      await p.evaluate(()=>window.scrollTo(0,Math.round(document.documentElement.scrollHeight*.35)));
      await p.waitForFunction(()=>getComputedStyle(document.querySelector('.sb-mobile-consultation-cta')).visibility==='visible');
      assert.equal(await sticky.getAttribute('aria-hidden'),null);
      await final.getByRole('link',{name:'Inquire About Availability',exact:true}).scrollIntoViewIfNeeded();
      await p.waitForFunction(()=>getComputedStyle(document.querySelector('.sb-mobile-consultation-cta')).visibility==='hidden');
     }else{
      assert.equal(await sticky.isVisible(),false);
     }
     for(const a of [hero.getByRole('link',{name:'Inquire About Availability',exact:true}),final.getByRole('link',{name:'Inquire About Availability',exact:true})]){
      await a.scrollIntoViewIfNeeded();await a.focus();assert.ok(await a.evaluate(e=>document.activeElement===e));
      const r=await a.boundingBox();assert.ok(r&&r.x>=-1&&r.x+r.width<=width+1,'inquiry action must fit viewport');
     }
    }else if(path==='group-therapy.html'){
     assert.match(await s.innerText(),/Currently Gathering Interest/i);
     assert.match(await s.innerText(),/To be determined/);
     assert.equal(await s.locator('a[href="contact.html?service=teen-group#inquiry-form"]').count(),1);
    }else if(path==='team-founder.html'){
     assert.equal(await p.locator('main a[href="'+booking+'"]').count(),0);
     assert.equal(await p.locator('main [data-clinician="bryant"][data-availability="caseload-full"]').count(),2);
     assert.match(await s.innerText(),/not accepting routine new psychotherapy clients/);
     for(const [label,href] of [['Meet Jasmine Wilson','/team-jasmine-wilson.html'],['Explore Our Clinicians','/team.html#clinicians'],['Explore Professional Services','/for-clinicians.html'],['Explore Forensic Services','/forensic.html'],['Client Portal','portal.html']]){
      const a=s.getByRole('link',{name:label,exact:true});assert.equal(await a.getAttribute('href'),href);
      await a.scrollIntoViewIfNeeded();await a.focus();assert.ok(await a.evaluate(e=>document.activeElement===e));
      const r=await a.boundingBox();assert.ok(r.width>0&&r.height>0&&r.x>=-1&&r.x+r.width<=width+1,label+' visible');
     }
    }else if(['team.html','home-current.html','index.html'].includes(path)){
     assert.deepEqual(await s.locator('[data-clinician]').evaluateAll(es=>es.map(e=>[e.dataset.clinician,e.dataset.availability])),[['bryant','caseload-full'],['wilson','accepting-new-clients']]);
     assert.equal(await s.locator('a[href="team-jasmine-wilson.html"]').count(),1);
     assert.equal(await s.locator('a[href="team-founder.html"]').count(),1);
     if(path!=='team.html')assert.equal(await p.locator('#home-professional-services-title').count(),1);
    }else if(path==='team-jasmine-wilson.html'){
     const schedules=p.locator('.jasmine-profile-rail-hours,#practical-details .cp-availability');
     assert.equal(await schedules.count(),2);
     let visibleSchedules=0;
     for(const schedule of await schedules.all()){
      const t=await schedule.evaluate(e=>e.textContent);
      assert.match(t,/Friday\s*4:00–6:00 PM CT/);
      assert.match(t,/Saturday\s*8:00 AM–12:00 PM CT/);
      assert.doesNotMatch(t,/Tuesday|planned practice|Hours pending|3:00–4:00 PM/i);
      if(await schedule.isVisible()){
       visibleSchedules++;
       const box=await schedule.boundingBox();
       assert.ok(box&&box.x>=-1&&box.x+box.width<=width+1,'visible schedule must fit viewport');
       assert.match(await schedule.innerText(),/Friday\s*4:00–6:00 PM CT/i);
       assert.match(await schedule.innerText(),/Saturday\s*8:00 AM–12:00 PM CT/i);
      }
     }
     assert.ok(visibleSchedules>0,'at least one schedule is rendered at every viewport');
     assert.match(await s.innerText(),/telehealth only/i);
     assert.match(await s.innerText(),/individual psychotherapy for adolescents ages 12 and older and adults/i);
     assert.match(await s.innerText(),/clinical fit and confirmed availability/);
     assert.equal(await p.locator('main [data-clinician="wilson"][data-availability="accepting-new-clients"]').count(),2);
    }else if(path==='new-clients.html'){
     assert.match(await p.locator('.access-hero').innerText(),/Stonebridge welcomes new psychotherapy inquiries/);
     assert.match(await p.locator('.access-hero').innerText(),/Dr. Bryant's personal psychotherapy caseload is currently full/);
     assert.equal(await s.locator('a[href="team.html#clinicians"]').count(),1);
     assert.equal(await s.locator('a[href="'+booking+'"]').count(),1);
     assert.match(await s.innerText(),/without your knowledge and consent/);
    }else{
     const links=await s.locator('a').evaluateAll(es=>es.map(e=>e.getAttribute('href')));
     assert.deepEqual(links,['team-founder.html','team-jasmine-wilson.html']);
     assert.match(await s.innerText(),/Accepting New Clients/);
     assert.match(await s.innerText(),/subject to clinical fit and confirmed availability/);
     assert.match(await s.innerText(),/Psychotherapy Caseload Currently Full/);
    }
    const geometry=await s.evaluate(e=>{
     const bad=[];for(const el of e.querySelectorAll('h2,h3,p,a,img')){
      // The existing Lobby accessible name is intentionally visually clipped.
      // Its semantic presence is checked by axe; it is not a rendered layout box.
      if(el.matches('h2.visually-hidden')&&el.closest('.lobby-showcase-brand'))continue;
      const r=el.getBoundingClientRect();if(!r.width||!r.height)continue;
      if(r.left< -1||r.right>innerWidth+1||el.scrollWidth>el.clientWidth+2&&el.tagName!=='A')bad.push(el.textContent.trim().slice(0,80)||el.tagName);
     }
     if(document.documentElement.scrollWidth>innerWidth+1)bad.push('page horizontal overflow');return bad;
    });
    assert.deepEqual(geometry,[],path+' '+browserName+' '+width);
    await p.evaluate(()=>{document.activeElement?.blur();scrollTo(0,0)});
    const axe=await new AxeBuilder({page:p}).withTags(['wcag2a','wcag2aa','wcag21a','wcag21aa','wcag22aa']).analyze();
    const violations=axe.violations.map(v=>({id:v.id,nodes:v.nodes.map(n=>n.target)}));
    assert.deepEqual(errors,[],path+' page errors');
    rows.push({path,browserName,width,geometry,violations});fs.writeFileSync(out+'/results.json',JSON.stringify(rows,null,2));
    if(browserName==='chromium'&&[1440,390].includes(width)){
     const name=path.replace('.html','');
     await p.screenshot({path:out+'/'+name+'-'+width+'-full.png',fullPage:true,animations:'disabled'});
     await s.screenshot({path:out+'/'+name+'-'+width+'-section.png',animations:'disabled'});
    }
    assert.deepEqual(violations,[],path+' axe '+browserName+' '+width);
    console.log('PASS Phase 4',browserName,width,path);
   }
   await ctx.close();
  }
 }finally{await browser.close()}
}
console.log(JSON.stringify({cases:rows.length,violations:rows.flatMap(r=>r.violations).length}));
