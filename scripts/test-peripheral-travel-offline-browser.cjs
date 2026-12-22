'use strict';
const assert=require('assert/strict'),fs=require('fs'),path=require('path'),os=require('os');
const {chromium}=require(path.join(os.homedir(),'.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright'));
const D=require('../周邊城池資料.js');process.env.PORT='43523';const server=require('./serve.cjs'),origin='http://127.0.0.1:43523/';
async function seed(p,swallow,city){
 await p.goto(origin+'404.html');const fixture=await require('./city-interior-test-fixture.cjs')();
 await p.evaluate(({fixture,swallow,city})=>{for(const [k,v]of Object.entries(fixture))localStorage.setItem(k,v);const key=(swallow?'sgk-swallow-':'three-kingdoms-')+'interface-preview-v1',s=JSON.parse(localStorage.getItem(key)||'{}');s.mode='story';s.storyFaction='蜀';s.storyEvents??={};s.storyEvents.grainRoute={...s.storyEvents.grainRoute,armyFormed:true};s.worldTravel={current:city};s.storyEvents.peripheralTestSentinel={unchanged:true};s.rewards??={};s.rewards.wallet={coins:10000,diamonds:4};localStorage.setItem(key,JSON.stringify(s));},{fixture,swallow,city});
 if(swallow){await p.goto(origin+'swallow/'+encodeURI('主介面流程預覽.html'));await p.evaluate(city=>{const g=FiveVFiveGame,s=g.read();s.world={...s.world,current:city};s.active=null;s.battle=null;s.journey=null;s.coins=10000;s.fieldEffects={...s.fieldEffects,smoke:3};localStorage.setItem(g.key,JSON.stringify(s));},city);}
}
(async()=>{const b=await chromium.launch({channel:'msedge',headless:true}),results=[];try{
 // Use real road movement and destination handlers; only the test clock is advanced.
 for(const swallow of [false,true]){
  const p=await b.newPage({viewport:{width:390,height:844}}),errors=[];p.on('pageerror',e=>errors.push(e.message));await p.addInitScript(()=>{delete Navigator.prototype.serviceWorker;window.GameAudioShell=true;});const base=origin+(swallow?'swallow/':''),d=D.byId('beihai'),from=d.route.at(-2);
  await seed(p,swallow,from);await p.goto(base+encodeURI('三國大地圖.html'));await p.evaluate(()=>WorldTravel.travel('北海'));
  if(swallow)await p.evaluate(()=>{const g=FiveVFiveGame,s=g.read();s.journey.endsAt=Date.now()-1;localStorage.setItem(g.key,JSON.stringify(s));});
  else await p.evaluate(()=>{const j=WorldJourney.pending();j.endsAt=Date.now()-1;localStorage.setItem(WorldJourney.key,JSON.stringify(j));});
  if(swallow){await p.waitForFunction(()=>!FiveVFiveGame.read().journey&&FiveVFiveGame.worldCurrent()==='北海');await p.locator('#returnTown').click();}
  await p.waitForURL(u=>u.searchParams.get('city')==='beihai');await p.waitForFunction(()=>document.querySelector('#hotspots button'));
  assert.equal(await p.locator('#place').textContent(),'北海城內');
  await p.locator('#hotspots button').getByText('驛站',{exact:true}).click();await p.locator('#hotspots button').getByText('驛丞',{exact:true}).click();
  if(!swallow){await p.locator('#menu button').getByText('驛站傳送',{exact:true}).click();await p.waitForURL(u=>decodeURI(u.pathname).endsWith('驛站傳送.html'));const amount=await p.evaluate(()=>{const q=WorldTravel.fare('北海','壽春'),s=JSON.parse(localStorage.getItem('three-kingdoms-interface-preview-v1'));return {cost:q.coins,coins:SharedWallet.init(s).coins};});await p.evaluate(()=>WorldTravel.travel('壽春',true,'北海'));await p.waitForURL(u=>u.searchParams.get('city')==='shouchun');assert.equal(await p.evaluate(()=>SharedWallet.init(PeripheralTownServices.profile()).coins),amount.coins-amount.cost);}
  else await p.locator('#menu button').getByText('留下',{exact:true}).click();
  const name=await p.locator('#place').textContent();await p.locator('#homeLink').click();await p.waitForLoadState('domcontentloaded');
  if(swallow){await p.locator('[data-page="journey"]').first().click();await p.locator('#depart').click();}
  else await p.evaluate(()=>location.href=WorldTravel.resumeUrl());
  await p.waitForURL(u=>u.pathname.includes(encodeURIComponent('周邊城池')));assert.equal(await p.locator('#place').textContent(),name);
  assert.equal(await p.evaluate(()=>PeripheralTownServices.profile().storyEvents.peripheralTestSentinel.unchanged),true);assert.deepEqual(errors,[]);results.push({edition:swallow?'swallow':'defense',roadArrival:true,stationCharge:!swallow,resume:true});console.log('PASS real movement',results.at(-1));await p.close();
 }
 // Real workers, complete downloads, then network offline and first visits to every new city.
 for(const swallow of [false,true]){
  const c=await b.newContext({viewport:{width:390,height:844},serviceWorkers:'allow'}),p=await c.newPage(),errors=[];p.on('pageerror',e=>errors.push(e.message));const base=origin+(swallow?'swallow/':'');
  await p.addInitScript(()=>{navigator.serviceWorker.addEventListener('message',e=>{if(e.data?.type==='OFFLINE_STATUS')window.__packStatus=e.data;});});
  await seed(p,swallow,'北海');await p.goto(base+encodeURI('周邊城池.html?city=beihai'));
  console.log('Downloading full offline assets',swallow?'swallow':'defense');
  assert.equal(await p.evaluate(async()=>{const r=await navigator.serviceWorker.ready;return r.scope;}),base);
  await p.waitForFunction(base=>navigator.serviceWorker.controller?.scriptURL===base+'sw.js',base,{timeout:240000});
  if(!swallow)await p.waitForFunction(()=>window.__packStatus?.completedPacks?.includes('peripheral-towns')&&window.__packStatus?.completedPacks?.includes('xuzhou'),{},{timeout:240000});
  if(swallow)console.log('Swallow offline cache',await p.evaluate(async()=>{const names=await caches.keys(),target=new URL('周邊城池.html',location.href).href;return {url:location.href,controller:navigator.serviceWorker.controller?.scriptURL,target,registrations:(await navigator.serviceWorker.getRegistrations()).map(r=>({scope:r.scope,active:r.active?.state})),caches:await Promise.all(names.map(async name=>({name,hit:!!await(await caches.open(name)).match(target),count:(await(await caches.open(name)).keys()).length})))}}));
  await c.setOffline(true);
  for(const d of D.towns){await p.evaluate(({id,name,swallow})=>{const key=(swallow?'sgk-swallow-':'three-kingdoms-')+'interface-preview-v1',s=JSON.parse(localStorage.getItem(key));s.worldTravel={current:name};s.peripheralTown={cityId:id,room:'city'};localStorage.setItem(key,JSON.stringify(s));if(swallow){const g=FiveVFiveGame,a=g.read();a.world={...a.world,current:name};localStorage.setItem(g.key,JSON.stringify(a));}},{...d,swallow});await p.goto(base+encodeURI('周邊城池.html?city='+d.id));await p.locator('#backdrop').evaluate(i=>i.decode());assert.equal(await p.locator('#hotspots button').count(),10);}
  for(const [label,,,room]of D.towns.at(-1).points.filter(a=>a[3]!=='exit')){await p.locator('#hotspots button').getByText(label,{exact:true}).click();await p.locator('#backdrop').evaluate(i=>i.decode());assert.match(await p.locator('#place').textContent(),new RegExp(label));await p.locator('#hotspots button').getByText('離開',{exact:true}).click();}
  assert.deepEqual(errors,[]);results.push({edition:swallow?'swallow':'defense',realServiceWorker:true,all25CitiesOffline:true,all9RoomsOffline:true});console.log('PASS actual offline',results.at(-1));await c.close();
 }
 fs.writeFileSync('.tmp-peripheral-travel-offline-results.json',JSON.stringify(results,null,2));
}finally{await b.close();server.close();}})().catch(e=>{console.error(e);server.close();process.exitCode=1;});

