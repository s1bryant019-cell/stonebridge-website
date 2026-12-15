import assert from 'node:assert/strict';
import { chromium, firefox, webkit } from 'playwright';
import AxeBuilder from '@axe-core/playwright';
import fs from 'node:fs';
const base='http://127.0.0.1:4173';
const pages=['home-current.html','index.html','about.html','team.html','team-founder.html','team-jasmine-wilson.html','services.html','adult-therapy.html','adolescent-therapy.html','individual-therapy.html','couples-therapy.html','family-therapy.html','parent-support.html','group-therapy.html','fees-insurance.html','for-clinicians.html','portal.html','contact.html','privacy-information.html','careers.html','new-clients.html','assessment.html','forensic.html','bcbs-therapy-illinois.html','adolescent-therapy-illinois.html','trauma-therapy-illinois.html'];
fs.mkdirSync('artifacts/careers',{recursive:true});
async function groupedHeader(page,width,path){const header=page.locator('header.sb8-header');assert.equal(await header.count(),1,path);const compact=width<=1200,outer=header.locator('.compact'),nav=compact?outer.locator('nav'):header.locator('.desktop-nav');assert.equal(await outer.isVisible(),compact,path+' breakpoint');if(compact&&(await outer.getAttribute('open'))===null){await outer.locator(':scope > summary').focus();await page.keyboard.press('Enter');assert.equal(await outer.getAttribute('open'),'');}const expected=['/services.html','/new-clients','/fees-insurance.html','/contact.html#inquiry-form','/team.html#clinicians','/team-founder.html','/team-jasmine-wilson.html','/for-clinicians.html','/forensic.html','/about.html','/education-training.html','/careers.html','/privacy-information.html','/portal.html'];const pageExpected=path==='fees-insurance.html'?expected.filter(h=>!['/team-founder.html','/team-jasmine-wilson.html'].includes(h)):expected;assert.deepEqual((await nav.locator('a').evaluateAll(es=>es.map(e=>e.getAttribute('href')))).slice(0,pageExpected.length),pageExpected,path);for(const [label,hrefs] of [['Care',['/new-clients']],['Clinicians',path==='fees-insurance.html'?['/team.html#clinicians']:['/team-founder.html','/team-jasmine-wilson.html']],['Professionals',['/for-clinicians.html','/forensic.html']],['Practice',['/education-training.html','/careers.html']]]){const d=nav.locator('.nav-group').filter({has:page.locator('summary',{hasText:label})}),summary=d.locator('summary');await summary.focus();await page.keyboard.press('Enter');assert.equal(await d.getAttribute('open'),'');for(const href of hrefs){const a=d.locator('a[href="'+href+'"]');await a.scrollIntoViewIfNeeded();await a.focus();assert.ok(await a.isVisible(),path+' '+href);assert.ok(await a.evaluate(e=>{const r=e.getBoundingClientRect(),x=r.left+r.width/2,y=r.top+r.height/2;return r.left>=-1&&r.right<=innerWidth+1&&e.contains(document.elementFromPoint(x,y));}),path+' '+href+' unobstructed');if(href==='/'+path||href==='/new-clients'&&path==='new-clients.html')assert.equal(await a.getAttribute('aria-current'),'page');}await page.keyboard.press('Escape');assert.equal(await d.getAttribute('open'),null);assert.ok(await summary.evaluate(e=>document.activeElement===e));}if(compact){await outer.locator(':scope > summary').focus();await page.keyboard.press('Escape');assert.equal(await outer.getAttribute('open'),null);}assert.equal(await page.locator('footer a[href="careers.html"]').count(),1,path+' footer');assert.equal(await page.locator('footer a[href="for-clinicians.html"]').innerText(),'Professional Services');assert.equal(await page.locator('footer a[href="forensic.html"]').innerText(),'Forensic Services');assert.ok(await header.evaluate(h=>h.scrollWidth<=innerWidth+1),path+' header overflow');assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),path+' page overflow');const axe=await new AxeBuilder({page}).include('header.sb8-header').withTags(['wcag2a','wcag2aa','wcag21a','wcag21aa']).analyze();assert.deepEqual(axe.violations.map(v=>({id:v.id,nodes:v.nodes.map(n=>n.target)})),[],path+' header axe');}

for(const [name,engine] of Object.entries({chromium,firefox,webkit})){
 const browser=await engine.launch();
 try {
  for(const width of [1880,1440,1439,1280,1081,1080,768,390,320]){
   const ctx=await browser.newContext({viewport:{width,height:900}});
   await ctx.route('**/*',route=>route.request().url().startsWith(base+'/')?route.continue():route.abort());
   const page=await ctx.newPage();
   await page.goto(base+'/careers.html',{waitUntil:'load'});
   await page.locator('header.sb8-header,header .menu a[href="careers.html"]').first().waitFor({state:'attached'});
   await page.waitForFunction(()=>document.querySelector('footer a[href="careers.html"]') && document.getElementById('stonebridge-script-core'));
   await page.evaluate(()=>document.fonts.ready);
   const heading=await page.locator('#current-opening .team-intro h2').evaluate(el=>({
    lines:Math.round(el.getBoundingClientRect().height/parseFloat(getComputedStyle(el).lineHeight)),
    width:el.getBoundingClientRect().width,
    available:el.closest('.team-shell').getBoundingClientRect().width,
    overflow:el.scrollWidth>el.clientWidth+1
   }));
   assert.equal(heading.overflow,false,name+' recruitment heading overflow at '+width);
   if(width>=1080){
    assert.ok(heading.width>=heading.available-2,name+' narrow recruitment heading at '+width);
    assert.ok(heading.lines<=2,name+' recruitment heading wraps to '+heading.lines+' lines at '+width);
   }
   const role=page.locator('.careers-position');
   assert.equal(await role.count(),1);
   const apply=role.getByRole('link',{name:'View Full Position & Apply on Indeed'});
   assert.equal(await apply.count(),1);
   assert.equal(await apply.getAttribute('href'),'https://www.indeed.com/viewjob?jk=c611e2a12b9f6895&from=shareddesktop_copy');
   assert.equal(await apply.getAttribute('target'),'_blank');
   assert.match(await apply.getAttribute('rel'),/noopener noreferrer/);
   assert.equal(await apply.isEnabled(),true);
   assert.equal(await role.getAttribute('data-application-status'),'open');
   if(width===1440||width===390){
    await ctx.route('https://www.indeed.com/viewjob?jk=c611e2a12b9f6895&from=shareddesktop_copy',route=>route.fulfill({status:200,contentType:'text/html',body:'<h1>Mock Indeed destination — no application submitted</h1>'}));
    const [popup]=await Promise.all([page.waitForEvent('popup'),apply.click()]);
    await popup.waitForLoadState('domcontentloaded');
    assert.equal(popup.url(),'https://www.indeed.com/viewjob?jk=c611e2a12b9f6895&from=shareddesktop_copy');
    await popup.close();
   }
   assert.equal(await page.locator('main form').count(),0);
   assert.equal(await page.locator('main h1').count(),1);
   const title=page.locator('#lcpc-position-title');
   await title.scrollIntoViewIfNeeded();
   const img=role.locator('img');await img.scrollIntoViewIfNeeded();await img.evaluate(async e=>{await e.decode()});
   const failures=await page.locator('main').evaluate(main=>{
    const errors=[];
    for(const el of main.querySelectorAll('.careers-position .clinician-details h3,.careers-position .clinician-focus li,.careers-position .clinician-details p,.careers-application a,.careers-future h2,.careers-future li,.careers-future p')){
     const r=el.getBoundingClientRect(); const panel=el.closest('.careers-position,.careers-future').getBoundingClientRect();
     if(r.width<=0||r.height<=0||r.left<panel.left-1||r.right>panel.right+1||r.top<panel.top-1||r.bottom>panel.bottom+1||el.scrollWidth>el.clientWidth+2) errors.push(el.textContent.trim().slice(0,80));
    }
    if(document.documentElement.scrollWidth>innerWidth+1) errors.push('page horizontal overflow');
    return errors;
   });
   assert.deepEqual(failures,[],name+' '+width+' careers clipping');
   await page.evaluate(()=>scrollTo(0,0));
   if(await page.locator('header.sb8-header').count()){await groupedHeader(page,width,'careers.html');assert.equal(await page.locator('header.sb8-header .button').count(),0);}else{
    const menu=page.locator('header .menu a[href="careers.html"]');
    const toggle=page.locator('header .mobile-toggle');
   if(await toggle.isVisible()){await toggle.click();await menu.scrollIntoViewIfNeeded();}
   assert.equal(await menu.count(),1);
   assert.equal(await menu.isVisible(),true);
   assert.equal(await menu.getAttribute('aria-current'),'page');
   assert.equal(await page.locator('footer a[href="careers.html"]').count(),1);
   assert.equal(await page.locator('header .header-cta').count(),0);
   if(await toggle.isVisible()) await page.keyboard.press('Escape');
   else {
    const out=await page.locator('header').evaluate(header=>Array.from(header.querySelectorAll('.menu>a, .brand-link')).filter(e=>e.getClientRects().length&& (e.getBoundingClientRect().left<0||e.getBoundingClientRect().right>innerWidth+1)).map(e=>e.textContent));
    assert.deepEqual(out,[],name+' '+width+' header clipping');
   }
   }
   if(width===1440||width===390){
    const axe=await new AxeBuilder({page}).withTags(['wcag2a','wcag2aa','wcag21a','wcag21aa']).analyze();
    assert.deepEqual(axe.violations.map(v=>({id:v.id,nodes:v.nodes.map(n=>n.target)})),[],name+' '+width+' axe');
    await page.screenshot({path:'artifacts/careers/'+name+'-'+width+'.png',fullPage:true});
   }
   console.log('PASS careers '+name+' '+width);
   await ctx.close();
  }
  // Phase 2: exercise the actual shared navigation in every supported engine.
  const expected=['index.html','about.html','team.html','services.html','new-clients.html','fees-insurance.html','for-clinicians.html','forensic.html','careers.html','portal.html'];
  for(const width of [1880,1440,1439,1280,1081,768,390,320]){
   const ctx=await browser.newContext({viewport:{width,height:width===390?844:width===320?568:900}});
   await ctx.route('**/*',route=>route.request().url().startsWith(base+'/')?route.continue():route.abort());
   const page=await ctx.newPage();
   for(const path of ['education-training.html','home-current.html','for-clinicians.html','forensic.html','new-clients.html']){
    const response=await page.goto(base+'/'+path,{waitUntil:'load'});
    assert.equal(response.status(),200,path);
    if(path==='education-training.html'){
     assert.ok(await page.locator('main h1').isVisible());
     assert.equal(await page.locator('main a[href="#practicum"]').count(),1);
     assert.equal(await page.locator('#practicum').count(),1);
     assert.equal(await page.locator('main a[href="/for-clinicians.html#peer-groups"]').count(),1);
     assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),path+' overflow '+width);
    }
    if(await page.locator('header.sb8-header').count()){await groupedHeader(page,width,path);continue;}
     await page.waitForFunction(()=>document.getElementById('stonebridge-script-core')&&document.querySelector('header .menu > a[href="forensic.html"]'));
    await page.evaluate(()=>document.fonts.ready);
    const header=page.locator('header.site-header');
    const links=header.locator('.menu > a');
    assert.deepEqual(await links.evaluateAll(es=>es.map(e=>e.getAttribute('href'))),expected,path);
    assert.equal(await header.locator('.menu > a[href="for-clinicians.html"]').innerText(),'Professional Services');
    assert.equal(await header.locator('.menu > a[href="forensic.html"]').innerText(),'Forensic Services');
    assert.equal(await page.locator('footer a[href="for-clinicians.html"]').innerText(),'Professional Services');
    assert.equal(await page.locator('footer a[href="forensic.html"]').innerText(),'Forensic Services');
    if(path==='home-current.html')assert.equal(await page.locator('.home-professional-services').count(),1);
    else {
      assert.equal(await header.locator('.menu > a[aria-current="page"]').count(),1);
      assert.equal(await header.locator('.menu > a[aria-current="page"]').getAttribute('href'),path);
    }
    const toggle=header.locator('.mobile-toggle');
    const compact=width<1440;
    assert.equal(await toggle.isVisible(),compact,name+' '+width+' breakpoint');
    if(compact){
      await toggle.focus();await page.keyboard.press('Enter');
      assert.equal(await toggle.getAttribute('aria-expanded'),'true');
      const controlled=await toggle.getAttribute('aria-controls');
      assert.equal(await header.locator('#'+controlled).count(),1);
    }
    const geometry=await header.evaluate(el=>{
      const links=[...el.querySelectorAll('.menu > a,.brand-link,.header-cta a,.mobile-toggle')].filter(a=>a.getClientRects().length&&getComputedStyle(a).visibility!=='hidden');
      const rects=links.map(a=>({name:a.textContent.trim()||a.getAttribute('aria-label'),r:a.getBoundingClientRect()}));
      const bad=rects.filter(x=>x.r.left<0||x.r.right>innerWidth+1||x.r.width<=0||x.r.height<=0).map(x=>x.name);
      if(document.documentElement.scrollWidth>innerWidth+1)bad.push('page overflow');
      if(innerWidth>=1440){
       for(let i=0;i<rects.length;i++)for(let j=i+1;j<rects.length;j++){
        const a=rects[i].r,b=rects[j].r;
        if(Math.min(a.right,b.right)-Math.max(a.left,b.left)>1&&Math.min(a.bottom,b.bottom)-Math.max(a.top,b.top)>1)bad.push(rects[i].name+' overlaps '+rects[j].name);
       }
      }
      return bad;
    });
    assert.deepEqual(geometry,[],name+' '+path+' '+width+' geometry');
    for(const href of ['for-clinicians.html','forensic.html','careers.html','portal.html','new-clients.html']){
      const a=header.locator('.menu > a[href="'+href+'"]');
      await a.scrollIntoViewIfNeeded();await a.focus();
      assert.equal(await a.evaluate(e=>document.activeElement===e),true);
      assert.ok(await a.evaluate(e=>{const r=e.getBoundingClientRect();const x=Math.max(0,Math.min(innerWidth-1,r.left+r.width/2)),y=Math.max(0,Math.min(innerHeight-1,r.top+r.height/2));return e.contains(document.elementFromPoint(x,y));}),name+' '+path+' '+width+' '+href+' unobstructed');
    }
    if(path==='home-current.html'&&[1440,1280,390].includes(width)){
      await page.evaluate(()=>{document.activeElement?.blur();scrollTo(0,0);const m=document.querySelector('header .menu-wrap');if(m)m.scrollTop=0;});
      const axe=await new AxeBuilder({page}).include('header.site-header').withTags(['wcag2a','wcag2aa','wcag21a','wcag21aa']).analyze();
      assert.deepEqual(axe.violations.map(v=>({id:v.id,nodes:v.nodes.map(n=>n.target)})),[],name+' '+width+' navigation accessibility');
      await page.screenshot({path:'artifacts/careers/phase2-nav-'+name+'-'+width+'.png',animations:'disabled'});
    }
    if(compact){
      await page.keyboard.press('Escape');
      assert.equal(await toggle.getAttribute('aria-expanded'),'false');
      assert.equal(await toggle.evaluate(e=>document.activeElement===e),true);
      assert.equal(await header.locator('.menu > a[href="forensic.html"]').isVisible(),false);
    }
    console.log('PASS phase2 navigation '+name+' '+path+' '+width);
   }
   // Prove both new navigation routes work, rather than checking only hrefs.
   await page.goto(base+'/home-current.html',{waitUntil:'load'});
   async function visitProfessional(href){const h=page.locator('header.sb8-header');if(await h.count()){const compact=h.locator('.compact');const nav=await compact.isVisible()?compact.locator('nav'):h.locator('.desktop-nav');if(await compact.isVisible())await compact.locator(':scope > summary').click();await nav.locator('.nav-group').filter({has:page.locator('summary',{hasText:'Professionals'})}).locator('summary').click();await nav.locator('a[href="/'+href+'"]').click();}else{const toggle=page.locator('header .mobile-toggle');if(await toggle.isVisible())await toggle.click();await page.locator('header .menu > a[href="'+href+'"]').click();}}
   await visitProfessional('for-clinicians.html');
   await page.waitForURL('**/for-clinicians.html');
   await visitProfessional('forensic.html');
   await page.waitForURL('**/forensic.html');
   await ctx.close();
  }
  if(name==='chromium'){
   for(const width of [1440,1081,390]){
    const ctx=await browser.newContext({viewport:{width,height:900}});
    await ctx.route('**/*',route=>route.request().url().startsWith(base+'/')?route.continue():route.abort());
    const page=await ctx.newPage();
    for(const path of pages){
     const response=await page.goto(base+'/'+path,{waitUntil:'load'});
     assert.equal(response.status(),200,path);
     const menu=page.locator('header .menu a[href="careers.html"]');
     // Paid campaign pages intentionally have a minimal logo/appointment header.
     // Their permanent Careers access belongs in the Practice footer.
     if(await page.locator('header.paid-search-header').count()){
      assert.equal(await menu.count(),0,path+' preserved campaign header');
      assert.equal(await page.locator('footer a[href="careers.html"]').count(),1,path+' footer');
      console.log('PASS campaign footer '+path+' '+width);
      continue;
     }
     if(await page.locator('header.sb8-header').count()){await groupedHeader(page,width,path);console.log('PASS grouped nav/footer '+path+' '+width);continue;}
     await menu.waitFor({state:'attached'});
     await page.waitForFunction(()=>document.getElementById('stonebridge-script-core'));
     assert.equal(await menu.count(),1,path);
     assert.equal(await page.locator('footer a[href="careers.html"]').count(),1,path+' footer');
     const toggle=page.locator('header .mobile-toggle');
     if(await toggle.isVisible()){await toggle.click();await menu.scrollIntoViewIfNeeded();}
     assert.equal(await menu.isVisible(),true,path+' '+width+' link');
     assert.deepEqual(await page.locator('header .menu > a').evaluateAll(es=>es.map(e=>e.getAttribute('href'))),expected,path);
     assert.equal(await page.locator('footer a[href="for-clinicians.html"]').innerText(),'Professional Services');
     assert.equal(await page.locator('footer a[href="forensic.html"]').innerText(),'Forensic Services');
     const overflow=await page.locator('header').evaluate(header=>Array.from(header.querySelectorAll('.menu>a, .brand-link, .header-cta a')).filter(e=>e.getClientRects().length&&(e.getBoundingClientRect().left<0||e.getBoundingClientRect().right>innerWidth+1)).map(e=>e.textContent));
     assert.deepEqual(overflow,[],path+' '+width+' header overflow');
     console.log('PASS nav/footer '+path+' '+width);
    }
    await page.locator('footer a[href="careers.html"]').click();
    await page.waitForURL('**/careers.html');
    assert.equal(await page.locator('#lcpc-position-title').count(),1);
    await page.locator('.careers-future a[href="for-clinicians.html"]').click();
    await page.waitForURL('**/for-clinicians.html');
    await ctx.close();
   }
  }
 }finally{await browser.close();}
}
