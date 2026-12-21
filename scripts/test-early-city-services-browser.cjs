'use strict';
const fs=require('node:fs'),path=require('node:path'),os=require('node:os'),assert=require('node:assert/strict');
const pw=require(path.join(os.homedir(),'.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright'));
const {earlyTowns}=require('./city-interior-catalog.cjs');
process.env.PORT='43484';const server=process.env.LIVE?null:require('./serve.cjs'),base=process.env.LIVE||'http://127.0.0.1:43484/';
const ck='sgk-swallow-xuzhou-story-v1',pk='sgk-swallow-interface-preview-v1';
(async()=>{const browser=await pw.chromium.launch({channel:'msedge',headless:true}),results=[];try{
 const c=await browser.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true,serviceWorkers:'block'}),p=await c.newPage(),errors=[];
 p.on('pageerror',e=>errors.push(e.message));p.setDefaultTimeout(12000);
 await p.goto(base+'swallow/index.html');await p.evaluate(save=>{for(const[k,v]of Object.entries(save))localStorage.setItem(k,v);},await require('./city-interior-test-fixture.cjs')());
 const point=n=>p.locator('#hotspots [data-name="'+n+'"]'),menu=n=>p.locator('#menu[open] button').getByText(n,{exact:true});
 async function jump(name){await p.evaluate(({ck,name})=>{const s=JSON.parse(localStorage.getItem(ck));s.scene=name;s.active=null;localStorage.setItem(ck,JSON.stringify(s));},{ck,name});await p.goto(base+'swallow/'+encodeURI('徐州劇情.html'));await p.locator('#place').getByText(name,{exact:true}).waitFor();}
 const profileBefore=await p.evaluate(k=>JSON.parse(localStorage.getItem(k)).storyEvents,pk);
 for(const d of process.env.GUIDE_ONLY?[]:earlyTowns){
  await jump(d.name);assert(await p.evaluate(n=>CityInteriorUI.ownsScene(n),d.name));
  for(const [label,x,y,target]of d.points){
   await point(label).tap();const expected=Object.keys(d.aliases||{}).find(k=>d.aliases[k]===target)||d.name+'・'+target;
   await p.locator('#place').getByText(expected,{exact:true}).waitFor();await p.locator('#backdrop').evaluate(i=>i.decode());
   await p.reload();await p.locator('#place').getByText(expected,{exact:true}).waitFor();
   await point(Object.hasOwn(d.aliases||{},expected)?'離開':'回城內').tap();await p.locator('#place').getByText(d.name,{exact:true}).waitFor();
   const coordinates=await point(label).evaluate(e=>[parseFloat(e.style.left),parseFloat(e.style.top)]);assert.deepEqual(coordinates,[x,y]);
  }
  if(d.positions)for(const[label,xy]of Object.entries(d.positions))assert.deepEqual(await point(label).evaluate(e=>[parseFloat(e.style.left),parseFloat(e.style.top)]),xy);
  await p.locator('#backdrop').evaluate(i=>i.decode());await p.screenshot({path:'.tmp-early-'+d.cityId+'-390.png'});
  await point('道具店').tap();await point('雜貨掌櫃').tap();await p.locator('#nextLine').tap();
  const before=await p.evaluate(()=>({coins:FiveVFiveGame.read().coins,pills:FiveVFiveGame.read().items.redHeartPill||0}));
  await p.locator('#menu[open] button').filter({hasText:/^赤心丹\s/}).tap();await menu('購買1個（30金幣）').tap();await p.reload();
  assert.deepEqual(await p.evaluate(()=>({coins:FiveVFiveGame.read().coins,pills:FiveVFiveGame.read().items.redHeartPill||0})),{coins:before.coins-30,pills:before.pills+1});
  await jump(Object.keys(d.aliases||{}).find(k=>d.aliases[k]==='客棧')||d.name+'・客棧');const coins=await p.evaluate(()=>FiveVFiveGame.read().coins),cost=await p.evaluate(id=>TownLodging.quote(id).total,d.cityId);
  await point('客棧掌櫃').tap();await menu('是').tap();await p.waitForFunction(()=>!document.querySelector('main').inert);await p.waitForTimeout(500);assert.equal(await p.evaluate(()=>FiveVFiveGame.read().coins),coins-cost);await p.reload();assert.equal(await p.evaluate(()=>FiveVFiveGame.read().coins),coins-cost);
  await jump(d.name);await point('役所').tap();await point('書吏').tap();await menu('編籍室').tap();await p.locator('#place').getByText(d.name+'・編輯所',{exact:true}).waitFor();await point('編籍吏').tap();await menu('進入編輯候選隊伍').tap();await p.waitForURL(u=>!decodeURI(u.pathname).endsWith('徐州劇情.html'));await p.goto(base+'swallow/'+encodeURI('徐州劇情.html'));await p.locator('#place').getByText(d.name+'・編輯所',{exact:true}).waitFor();
  results.push({city:d.name,rooms:d.points.length,roundtrip:true,saveResume:true,buy:true,innOnce:true,editor:true});console.log('PASS formal',d.name);
 }
 assert.deepEqual(await p.evaluate(k=>JSON.parse(localStorage.getItem(k)).storyEvents,pk),profileBefore,'services must not change quest phases');
 const storageBefore=await p.evaluate(()=>JSON.stringify({...localStorage}));
 await p.goto(base+'swallow/guide/'+encodeURI('泗水撤民互動模擬.html'));
 for(const d of earlyTowns){
  await p.evaluate(place=>{s.place=place;render();},d.guidePlace);
  for(const [label,,,target]of d.points){
   const button=p.locator('#choices button').filter({hasText:new RegExp('^(?:'+d.name.replace('城內','')+')?'+label.replace('店','(?:店|鋪)')+'$')}).first();await button.tap();try{await p.locator('#art').evaluate(i=>i.decode());}catch(e){console.error(d.name,label,await p.locator('#art').getAttribute('src'),errors);throw e;}
   const back=p.locator('#choices button').filter({hasText:/^回(?:北平|平原|小沛)城內$/});await back.tap();
   assert.equal(await p.locator('body').getAttribute('data-scene'),d.guidePlace);
  }
  console.log('PASS guide',d.name,'all facility images and return paths');
 }
 assert.equal(await p.evaluate(()=>JSON.stringify({...localStorage})),storageBefore,'guide does not write saves');assert.deepEqual(errors,[]);
 fs.writeFileSync('.tmp-early-city-results.json',JSON.stringify({base,results,guide:true,questFlagsUnchanged:true,errors},null,2));
 }finally{await browser.close();server?.close();}})().catch(e=>{console.error(e);server?.close();process.exitCode=1;});
