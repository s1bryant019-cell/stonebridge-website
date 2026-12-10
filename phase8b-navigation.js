(()=>{for(const nav of document.querySelectorAll('.sb8-header .desktop-nav,.sb8-header .compact nav')){const items=[...nav.querySelectorAll('.nav-group')];for(const item of items)item.addEventListener('toggle',()=>{if(item.open)for(const other of items)if(other!==item)other.open=false})}document.addEventListener('keydown',e=>{if(e.key!=='Escape')return;const open=[...document.querySelectorAll('.sb8-header details[open]')].filter(x=>x.contains(document.activeElement)).reverse();if(open.length){open[0].open=false;open[0].querySelector('summary').focus();e.preventDefault()}});document.addEventListener('click',e=>{for(const item of document.querySelectorAll('.sb8-header details[open]'))if(!item.contains(e.target))item.open=false});})();
// Exact current-route link, independently in desktop and compact navigation.
(()=>{const path=location.pathname.replace(/\/$/,'')||'/';const normalize=p=>p.replace(/\.html$/,'').replace(/\/$/,'')||'/';const current=normalize(path);for(const nav of document.querySelectorAll('.sb8-header .desktop-nav,.sb8-header .compact nav')){for(const link of nav.querySelectorAll('a:not(.button)')){const u=new URL(link.href,location.href);if(u.origin===location.origin&&normalize(u.pathname)===current){link.setAttribute('aria-current','page');break;}}}})();

// Represent parent-section location on detail pages, not an inaccurate current-page link.
(()=>{const path=location.pathname.replace(/\.html$/,'');const professional=['/assessment-report-support','/external-clinical-supervision','/individual-clinical-consultation','/academic-scholarly-review','/professional-education-speaking'];const care=['/adult-therapy','/adolescent-therapy','/individual-therapy','/couples-therapy','/family-therapy','/parent-support','/group-therapy','/assessment'];const href=professional.includes(path)?'/for-clinicians.html':care.includes(path)?'/services.html':null;if(href)for(const a of document.querySelectorAll('.sb8-header a[href="'+href+'"]'))if(!a.hasAttribute('aria-current'))a.setAttribute('aria-current','location')})();

// W-01 / W-03: one shared clearance and native disclosure focus departure.
(()=>{
 const header=document.querySelector('.sb8-header');
 if(!header)return;
 const updateClearance=()=>document.documentElement.style.setProperty('--sb-anchor-clearance',Math.ceil(header.getBoundingClientRect().height)+13+'px');
 updateClearance();
 if('ResizeObserver' in window)new ResizeObserver(updateClearance).observe(header);
 else window.addEventListener('resize',updateClearance,{passive:true});
 // Reconcile after native focus traversal, including nested WebKit details.
 // Never intercept Tab or move focus; Escape retains its existing restoration.
 let pending=0;
 const reconcileFocus=()=>{
  const active=document.activeElement;
  for(const disclosure of [...header.querySelectorAll('details[open]')].reverse())
   if(!disclosure.contains(active))disclosure.open=false;
 };
 const scheduleFocusCheck=()=>{
  clearTimeout(pending);
  pending=setTimeout(reconcileFocus,0);
 };
 header.addEventListener('focusout',scheduleFocusCheck);
 document.addEventListener('focusin',scheduleFocusCheck,true);
 document.addEventListener('keyup',event=>{
  if(event.key==='Tab'&&header.querySelector('details[open]'))scheduleFocusCheck();
 });
})();
