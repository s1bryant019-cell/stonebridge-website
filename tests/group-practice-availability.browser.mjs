import assert from 'node:assert/strict';
import { chromium } from 'playwright';
import { mkdir } from 'node:fs/promises';
const base = 'http://127.0.0.1:4173';
const booking = 'https://www.therapyportal.com/p/stonebridge60634/appointments/availability/';
const professional = 'mailto:info@stonebridgepsychgroup.com?subject=Professional%20Services%20Inquiry';
const browser = await chromium.launch({headless:true});
await mkdir('artifacts/group-practice', {recursive:true});
try {
  // Check actual rendered containment, not merely visibility: the former fixed
  // 500px panel returned visible links despite clipping them behind adjacent sections.
  for (const width of [1880,1440,1400,1280,1024,901,900,768,390,320]) {
    const context = await browser.newContext({viewport:{width,height:900}});
    await context.route('**/*', route => route.request().url().startsWith(base + '/') ? route.continue() : route.abort());
    const page = await context.newPage();
    await page.goto(base + '/team.html',{waitUntil:'load'});
    await page.evaluate(() => document.fonts.ready);
    // Phase 8C owner explicitly removed the decorative directory figure.
    assert.equal(await page.locator('.clinician-spread .context-photo').count(),0,'No decorative third-column image in clinician directory');
    const portrait=page.locator('.clinician-spread .jasmine-portrait img');
    assert.equal(await portrait.count(),1);
    await portrait.scrollIntoViewIfNeeded();
    await portrait.evaluate(async img=>{await img.decode();});
    assert.equal(await portrait.evaluate(img=>{
      const r=img.getBoundingClientRect(),copy=document.querySelector('.clinician-spread .jasmine-copy').getBoundingClientRect();
      return new URL(img.src).pathname==='/jasmine-wilson-headshot.png' && /^\/jasmine-wilson-headshot(?:\.png|-(?:320|480|720|960|1122)\.webp)$/.test(new URL(img.currentSrc).pathname) && img.naturalWidth>0 && r.width>0 && r.height>0 && r.left>=-1 && r.right<=innerWidth+1 &&
        (r.right<=copy.left+1 || r.bottom<=copy.top+1);
    }),true,'Authentic portrait must load, remain in viewport width, and not overlap profile copy');
    const problems = await page.locator('main .inquiry-section').evaluate(section => {
      const bounds = section.getBoundingClientRect();
      const copy = section.querySelector('.wrap').getBoundingClientRect();
      const result=[];
      for(const el of section.querySelectorAll('h2, p, .actions a')) {
        const r=el.getBoundingClientRect();
        // Existing mobile CTA policy intentionally hides inline appointment buttons.
        if(innerWidth<=760 && el.matches('.team-consultation-actions a') && !el.getClientRects().length) {
          const sticky=document.querySelector('.sb-mobile-consultation-cta');
          if(sticky && sticky.getAttribute('href')==='https://www.therapyportal.com/p/stonebridge60634/appointments/availability/' && sticky.getClientRects().length) continue;
        }
        if(r.top<bounds.top-1 || r.bottom>bounds.bottom+1 || r.left<copy.left-1 || r.right>copy.right+1 || r.width<=0 || r.height<=0) result.push({element:el.className||el.tagName,text:el.textContent.trim().slice(0,60),top:r.top,bottom:r.bottom,left:r.left,right:r.right});
      }
      if(section.scrollWidth>section.clientWidth+1) result.push({sectionOverflow:section.scrollWidth-section.clientWidth});
      if(document.documentElement.scrollWidth>innerWidth+1) result.push({pageOverflow:document.documentElement.scrollWidth-innerWidth});
      return result;
    });
    await page.locator('main .inquiry-section').screenshot({path:'artifacts/group-practice/team-consultation-'+width+'.png'});
    assert.deepEqual(problems,[], 'Team consultation content clipped at '+width+'px');
    console.log('PASS team consultation containment at '+width+'px');
    await context.close();
  }
  for (const viewport of [{width:1440,height:900},{width:390,height:844},{width:320,height:568}]) {
    const context = await browser.newContext({viewport});
    // No live portal, tracking, email delivery or real patient information.
    await context.route('**/*', route => route.request().url().startsWith(base + '/') ? route.continue() : route.abort());
    const page = await context.newPage();
    const visit = async path => { await page.goto(base + '/' + path, {waitUntil:'load'}); };
    const href = (sel) => page.locator(sel).first().getAttribute('href');
    const shot = async name => page.screenshot({path:'artifacts/group-practice/'+name+'-'+viewport.width+'.png',fullPage:true});
    await visit('team-founder.html');
    await page.waitForFunction(() => document.querySelector('.sb8-header .header-action a')?.textContent === 'Explore Care at Stonebridge');
    assert.equal(await page.locator('main a[href="'+booking+'"]').count(),0);
    assert.equal(await href('.sb8-header .header-action a'),'/team.html#clinicians');
    assert.equal(await href('.sb-mobile-consultation-cta'),'team.html#clinicians');
    const working=page.locator('#practical-details');await working.locator('summary').filter({hasText:'Professional working hours'}).click();assert.ok(await working.getByText('10:00 AM–5:00 PM',{exact:true}).isVisible());assert.ok(await working.getByText('10:00 AM–8:00 PM',{exact:true}).isVisible());await working.locator('summary').filter({hasText:'Professional working hours'}).click();await shot('founder');
    for (const [label,destination] of [['Meet Jasmine Wilson','/team-jasmine-wilson.html'],['Explore our clinicians','/team.html#clinicians'],['Explore Professional Services','/for-clinicians.html'],['Explore Forensic Services','/forensic.html'],['Existing client portal','/portal.html']]) {
      const link=working.locator('a[href="'+destination+'"]');
      assert.equal(await link.count(),1,label);assert.equal((await link.innerText()).trim(),label);assert.ok(await link.isVisible(),label);
      await link.focus();assert.ok(await link.evaluate(el=>document.activeElement===el),label);
    }
    assert.equal(await page.locator('main').getByText('Psychotherapy Caseload Currently Full',{exact:true}).count(),1);
    assert.equal(await page.locator('body').evaluate(e=>e.scrollWidth <= innerWidth+1),true,'founder horizontal overflow');
    await shot('founder');
    await working.locator('a[href="/team.html#clinicians"]').click();
    await page.waitForURL('**/team.html#clinicians');
    assert.equal(await page.locator('[data-clinician="bryant"]').isVisible(),true);
    assert.equal(await page.locator('[data-clinician="wilson"]').isVisible(),true);
    await shot('team');
    await page.locator('main a[href="/team-jasmine-wilson.html"]').first().click();
    await page.waitForURL('**/team-jasmine-wilson.html');
    assert.equal(await page.locator('main a[href="'+booking+'"]').count()>0,true);assert.ok(await page.getByText('4:00–6:00 PM CT',{exact:true}).isVisible());assert.ok(await page.getByText('8:00 AM–12:00 PM CT',{exact:true}).isVisible());await shot('jasmine');
    await visit('home-current.html');
    assert.equal(await page.locator('[data-clinician="bryant"]').isVisible(),true);
    assert.equal(await page.locator('main a[href="'+booking+'"]').count()>0,true);
    await shot('home');
    await visit('new-clients.html');
    assert.equal(await page.locator('main a[href="'+booking+'"]').count()>0,true);
    assert.equal(await page.locator('main a[href="team.html#clinicians"]').count()>0,true);
    await visit('for-clinicians.html');
    await page.waitForFunction(() => document.querySelector('.sb8-header .header-action a')?.textContent === 'Professional Services Inquiry');
    assert.equal(await href('.sb8-header .header-action a'),professional);
    assert.equal(await page.locator('main a[href^="mailto:"]').count()>0,true);
    assert.equal(await page.locator('main a[href^="https://www.therapyportal.com/"]').count(),0);
    await shot('professionals');
    await visit('portal.html');
    assert.equal(await page.locator('main a[href="https://www.therapyportal.com/p/stonebridge60634/"]').count()>0,true);
    let submitted;
    await page.route('**/api/consultation-request', async route => {
      submitted=route.request().postDataJSON();
      await route.fulfill({status:200,contentType:'application/json',body:JSON.stringify({submitted:true})});
    });
    await visit('contact.html');
    assert.equal(await page.locator('#consultation-clinician option[value*="Bryant"]').count(),0);
    await page.locator('#consultation-name').fill('Synthetic Test');
    await page.locator('#consultation-email').fill('test@example.invalid');
    await page.locator('details.contact-form-optional summary').click();
    await page.locator('#consultation-clinician').selectOption('Jasmine Wilson, LPC');
    await page.locator('#consultation-submit-button').click();
    await page.locator('#consultation-success').waitFor({state:'visible'});
    assert.equal(submitted.preferredClinician,'Jasmine Wilson, LPC');
    await context.close();
    console.log('PASS group-practice routes at '+viewport.width+'px');
  }
} finally { await browser.close(); }
