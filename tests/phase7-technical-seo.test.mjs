import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,existsSync,readdirSync} from 'node:fs';
const root='https://stonebridgepsychgroup.com',read=p=>readFileSync(new URL('../'+p,import.meta.url),'utf8');
const attr=(tag,k)=>tag.match(new RegExp('\\b'+k+'=["\\x27]([^"\\x27]*)["\\x27]','i'))?.[1];
const locs=[...read('sitemap.xml').matchAll(/<loc>([^<]+)<\/loc>/g)].map(m=>m[1]);
const file=url=>url===root+'/'?'home-current.html':url.slice(root.length+1)+(url.endsWith('.html')?'':'.html');
test('Phase 7 canonical inventory, social metadata and indexing eligibility',()=>{
 assert.equal(locs.length,28);assert.equal(new Set(locs).size,28);
 const titles=new Set();
 for(const url of locs){
  const path=file(url),h=read(path).split('</head>')[0],tags=[...h.matchAll(/<(?:meta|link)\b[^>]*>/gi)].map(m=>m[0]);
  const one=(k,v)=>{const a=tags.filter(t=>attr(t,k)===v);assert.equal(a.length,1,path+' '+v);return a[0];};
  const title=h.match(/<title>([^<]+)<\/title>/)?.[1];assert.ok(title);assert.ok(!titles.has(title),path);titles.add(title);
  const desc=attr(one('name','description'),'content');assert.ok(desc?.trim(),path);
  assert.equal(attr(one('rel','canonical'),'href'),url,path);
  assert.doesNotMatch(tags.filter(t=>attr(t,'name')==='robots').map(t=>attr(t,'content')).join(','),/noindex/i);
  const expected={'og:title':title,'og:description':desc,'og:url':url,'og:type':'website','og:site_name':'Stonebridge Psychological Group','twitter:card':'summary_large_image','twitter:title':title,'twitter:description':desc};
  for(const [k,v] of Object.entries(expected))assert.equal(attr(one(k.startsWith('twitter:')?'name':'property',k),'content'),v,path+' '+k);
  const image=attr(one('property','og:image'),'content');assert.ok(image.startsWith(root+'/'));assert.ok(existsSync(new URL('../'+image.slice(root.length+1),import.meta.url)),path+' image');
  assert.equal(attr(one('name','twitter:image'),'content'),image);
 }
 assert.equal(readdirSync(new URL('../',import.meta.url)).filter(x=>x.endsWith('.html')).length,33);
 for(const path of ['assessment.html','forensic.html','fit-safety-check.html','psychotherapy.html']){assert.match(read(path),/name="robots" content="noindex/);assert.ok(!locs.includes(root+'/'+path));}
 assert.match(read('robots.txt'),/Sitemap: https:\/\/stonebridgepsychgroup\.com\/sitemap\.xml/);
});
test('Phase 7 root factual schema and optimized image variants, preserved redirects',()=>{
 for(const path of ['index.html','home-current.html']){
  const h=read(path),ld=[...h.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)];assert.equal(ld.length,1);
  const j=JSON.parse(ld[0][1]);assert.deepEqual(j['@graph'].map(x=>x['@type']),['Organization','WebSite']);assert.equal(j['@graph'][0].name,'Stonebridge Psychological Group');assert.equal(j['@graph'][0].url,root+'/');assert.equal(j['@graph'][1].publisher['@id'],root+'/#organization');assert.doesNotMatch(ld[0][1],/aggregateRating|openingHours|address|priceRange|review|MedicalBusiness/);
  for(const name of ['thoughtful_man_in_cozy_home_office','focused_study_in_a_cozy_bedroom','couples_teletherapy_in_a_cozy_living_room','cozy_family_telehealth_session','cozy_home_office_video_call'])assert.match(h,new RegExp('<source[^>]+srcset="[^"]*'+name+'-640\\.webp'));
 }
 const cfg=JSON.parse(read('vercel.json'));assert.deepEqual(cfg.redirects.find(r=>r.source==='/psychotherapy.html'),{source:'/psychotherapy.html',destination:'/services.html',permanent:true});
 for(const path of ['/fit-safety-check','/fit-safety-check.html'])assert.deepEqual(cfg.redirects.find(r=>r.source===path),{source:path,destination:'/new-clients.html',permanent:false});
 for(const path of ['/new-clients','/bcbs-therapy-illinois','/adolescent-therapy-illinois','/trauma-therapy-illinois'])assert.ok(cfg.rewrites.some(r=>r.source===path&&r.destination===path+'.html'));
});
