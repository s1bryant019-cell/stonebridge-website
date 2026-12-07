import assert from 'node:assert/strict';
import { chromium } from 'playwright';
import { mkdir } from 'node:fs/promises';
const base = 'http://127.0.0.1:4173';
const booking = 'https://www.therapyportal.com/p/stonebridge60634/appointments/availability/';
const professional = 'mailto:info@stonebridgepsychgroup.com?subject=Professional%20Services%20Inquiry';
const browser = await chromium.launch({headless:true});
await mkdir('artifacts/group-practice', {recursive:true});
try {
  for (const viewport of [{width:1440,height:900},{width:390,height:844},{width:320,height:568}]) {
    const context = await browser.newContext({viewport});
    // No live portal, tracking, email delivery or real patient information.
    await context.route('**/*', route => route.request().url().startsWith(base + '/') ? route.continue() : route.abort());
    const page = await context.newPage();
    const visit = async path => { await page.goto(base + '/' + path, {waitUntil:'load'}); };
    const href = (sel) => page.locator(sel).first().getAttribute('href');
    const shot = async name => page.screenshot({path:'artifacts/group-practice/'+name+'-'+viewport.width+'.png',fullPage:true});
    await visit('team-founder.html');
    await page.waitForFunction(() => document.querySelector('.header-cta a')?.textContent === 'Explore Care at Stonebridge');
    assert.equal(await page.locator('main a[href="'+booking+'"]').count(),0);
    assert.equal(await href('.header-cta a'),'team.html#clinicians');
    assert.equal(await href('.sb-mobile-consultation-cta'),'team.html#clinicians');
    await shot('founder');
    for (const label of ['Explore Care at Stonebridge','Explore Professional Services','Client Portal']) {
      assert.equal(await page.locator('section[aria-labelledby="founder-psychotherapy-availability-title"]').getByRole('link',{name:label,exact:true}).isVisible(),true);
    }
    assert.equal(await page.locator('main').getByText('Psychotherapy Caseload Currently Full',{exact:true}).count(),2);
    assert.equal(await page.locator('body').evaluate(e=>e.scrollWidth <= innerWidth+1),true,'founder horizontal overflow');
    await shot('founder');
    await page.locator('section[aria-labelledby="founder-psychotherapy-availability-title"]').getByRole('link',{name:'Explore Care at Stonebridge',exact:true}).click();
    await page.waitForURL('**/team.html#clinicians');
    assert.equal(await page.locator('[data-clinician="bryant"]').isVisible(),true);
    assert.equal(await page.locator('[data-clinician="wilson"]').isVisible(),true);
    await shot('team');
    await page.locator('main a[href="team-jasmine-wilson.html"]').first().click();
    await page.waitForURL('**/team-jasmine-wilson.html');
    assert.equal(await page.locator('main a[href="'+booking+'"]').count()>0,true);
    await visit('home-current.html');
    assert.equal(await page.locator('[data-clinician="bryant"]').isVisible(),true);
    assert.equal(await page.locator('main a[href="'+booking+'"]').count()>0,true);
    await shot('home');
    await visit('new-clients.html');
    assert.equal(await page.locator('main a[href="'+booking+'"]').count()>0,true);
    assert.equal(await page.locator('main a[href="team.html#clinicians"]').count()>0,true);
    await visit('for-clinicians.html');
    await page.waitForFunction(() => document.querySelector('.header-cta a')?.textContent === 'Professional Services Inquiry');
    assert.equal(await href('.header-cta a'),professional);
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
