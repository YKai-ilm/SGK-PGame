'use strict';
const assert=require('assert/strict'),fs=require('fs'),path=require('path'),os=require('os');
const {chromium}=require(path.join(os.homedir(),'.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright'));
const D=require('../周邊城池資料.js');process.env.PORT=process.env.PORT||'43521';const server=require('./serve.cjs'),origin='http://127.0.0.1:'+process.env.PORT+'/';
(async()=>{const browser=await chromium.launch({channel:'msedge',headless:true});const results=[];try{
 for(const edition of (process.env.EDITION?[process.env.EDITION]:['defense','swallow']))for(const guide of [false,true]){
  const swallow=edition==='swallow',base=origin+(swallow?'swallow/':'')+(guide?'guide/':''),p=await browser.newPage({viewport:{width:390,height:844},hasTouch:true,isMobile:true,serviceWorkers:'block'}),errors=[],bad=[];
  p.on('pageerror',e=>errors.push(e.message));p.on('response',r=>{if(r.status()>=400&&!r.url().includes('favicon'))bad.push(r.url());});
  await p.addInitScript(()=>{delete Navigator.prototype.serviceWorker;window.GameAudioShell=true;});
  await p.goto(origin+'404.html');
  const fixture=await require('./city-interior-test-fixture.cjs')();
  await p.evaluate(({fixture,swallow})=>{localStorage.clear();for(const [k,v]of Object.entries(fixture))localStorage.setItem(k,v);const key=(swallow?'sgk-swallow-':'three-kingdoms-')+'interface-preview-v1',s=JSON.parse(localStorage.getItem(key)||'{}');s.mode='story';s.storyFaction='蜀';s.storyEvents??={};s.storyEvents.grainRoute={...s.storyEvents.grainRoute,armyFormed:true};s.storyEvents.shopSupply={蜀:{chapter:4}};s.worldTravel={current:'北海'};s.teams={'story:蜀':{slots:['劉備','關羽','張飛']}};s.rewards??={};s.rewards.wallet={coins:10000,diamonds:4};localStorage.setItem(key,JSON.stringify(s));}, {fixture,swallow});
  const formalBefore=await p.evaluate(()=>({...localStorage}));
  if(swallow&&!guide){await p.goto(origin+'swallow/'+encodeURI('主介面流程預覽.html'));await p.evaluate(()=>{const g=FiveVFiveGame,s=g.read();s.world={...s.world,current:'北海'};s.coins=10000;s.battle=null;s.journey=null;localStorage.setItem(g.key,JSON.stringify(s));});}
  const click=n=>p.locator('#hotspots button').getByText(n,{exact:true});
  async function decoded(){await p.waitForFunction(()=>{const i=document.getElementById('backdrop');return i&&!i.hidden&&i.complete&&i.naturalWidth>0;});}
  async function clearMenu(){if(await p.locator('#menu[open]').count())await p.evaluate(()=>document.querySelector('#menu').close());}
  for(const d of D.towns){
   if(!guide)await p.evaluate(({d,swallow})=>{const key=(swallow?'sgk-swallow-':'three-kingdoms-')+'interface-preview-v1',s=JSON.parse(localStorage.getItem(key));s.worldTravel={current:d.name};s.peripheralTown={cityId:d.id,room:'city'};localStorage.setItem(key,JSON.stringify(s));if(swallow){const g=FiveVFiveGame,b=g.read();b.world={...b.world,current:d.name};b.journey=null;b.battle=null;localStorage.setItem(g.key,JSON.stringify(b));}}, {d,swallow});
   await p.goto(base+encodeURI('周邊城池.html?city='+d.id)+(guide?'&room=city':''));await decoded();assert.equal(await p.locator('#hotspots button').count(),10);
   assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false);
   const overlap=await p.locator('#hotspots button').evaluateAll(bs=>bs.flatMap((b,i)=>bs.slice(i+1).filter(c=>{const a=b.getBoundingClientRect(),d=c.getBoundingClientRect();return Math.min(a.right,d.right)-Math.max(a.left,d.left)>1&&Math.min(a.bottom,d.bottom)-Math.max(a.top,d.top)>1;}).map(c=>[b.textContent,c.textContent])));assert.deepEqual(overlap,[],d.name+' card overlap');
   for(const [label,,,room]of d.points.filter(x=>x[3]!=='exit')){
    await click(label).click();await decoded();assert.match(await p.locator('#place').innerText(),new RegExp(label));assert.equal(await click('離開').count(),1);
    if(room!=='office'){const npc=p.locator('#hotspots button').filter({hasNotText:'離開'});assert.equal(await npc.count(),1);if(room!=='編輯所'){await npc.click();await p.locator('#menu[open]').waitFor();await clearMenu();}}
    await click('離開').click();await decoded();assert.equal(await p.locator('#place').textContent(),d.name+'城內');
   }
   if(d.id==='shouchun')await p.screenshot({path:'.tmp-peripheral-'+edition+'-'+(guide?'guide':'game')+'.png',fullPage:true});
   await click('離開').click();if(guide){await click('進入城內').click();assert.equal(await p.locator('#place').textContent(),d.name+'城內');}else{await p.waitForURL(u=>decodeURI(u.pathname).endsWith('三國大地圖.html'));await p.locator('#returnTown').click();await p.waitForURL(u=>u.searchParams.get('city')===d.id);await decoded();}
  }
  // UI transactions and persistence on the same shared service implementation.
  const getCoins=()=>p.evaluate(()=>window.SWALLOW_CAMPAIGN?FiveVFiveGame.read().coins:SharedWallet.init(PeripheralTownServices.profile()).coins);
  await click('道具店').click();await p.locator('#hotspots button').getByText('雜貨掌櫃',{exact:true}).click();const before=await getCoins();await p.locator('#menu[open] button').filter({hasText:/^解毒散\s/}).click();await p.locator('#menu[open] button').filter({hasText:/購買1個/}).click();assert.equal(await getCoins(),before-(swallow?10:20));await clearMenu();await p.reload();await decoded();assert.equal(await getCoins(),before-(swallow?10:20));await click('離開').click();
  await click('客棧').click();const cost=await p.evaluate(()=>PeripheralTownServices.quote(new URLSearchParams(location.search).get('city')).total),coins=await getCoins();await click('客棧掌櫃').click();await p.locator('#menu[open] button').getByText('住宿',{exact:true}).click();await p.waitForFunction(()=>!document.body.hasAttribute('aria-busy'));assert.equal(await getCoins(),coins-cost);await click('離開').click();
  await click('編輯所').click();await click('編籍吏').click();
  if(guide){await p.locator('#menu[open] button').getByText('查看編制',{exact:true}).click();await p.locator('#menu[open] button').getByText('交換前兩名',{exact:true}).click();await clearMenu();await click('離開').click();await p.locator('#resetTest').click();assert.equal(await getCoins(),3000);
   await p.goto(origin+'404.html');assert.deepEqual(await p.evaluate(()=>({...localStorage})),formalBefore);
  }else{await p.waitForURL(u=>u.searchParams.get('storyTeam')==='1');await p.waitForLoadState('domcontentloaded');await p.locator(swallow?'#returnOffice':'#peripheralReturn').click();await decoded();assert.match(await p.locator('#place').textContent(),/編輯所/);}
  assert.deepEqual(errors,[],edition+' '+guide);assert.deepEqual(bad,[],edition+' '+guide);results.push({edition,guide,towns:25,rooms:225,phone:true,checks:['doors','room returns','city exit/reentry','buy persistence','inn charge','roster return','storage isolation']});console.log('PASS',edition,guide?'guide':'game',results.at(-1));await p.close();
 }
 fs.writeFileSync('.tmp-peripheral-browser-results'+(process.env.EDITION?'-'+process.env.EDITION:'')+'.json',JSON.stringify(results,null,2));
}finally{await browser.close();server.close();}})().catch(e=>{console.error(e);server.close();process.exitCode=1;});


