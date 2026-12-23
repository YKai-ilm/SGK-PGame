'use strict';
const assert=require('node:assert/strict'),crypto=require('node:crypto'),fs=require('node:fs'),path=require('node:path'),os=require('node:os');
let playwright;try{playwright=require('playwright');}catch{const user=path.join(os.homedir(),'.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright');playwright=require(fs.existsSync(user)?user:'/opt/codex/runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright');}
const PORT=process.env.PORT||'42834';process.env.PORT=PORT;
const server=require('./serve.cjs');
const main='sgk-swallow-interface-preview-v1',city='sgk-swallow-xuzhou-story-v1',party='sgk-swallow-party-v1',peach='sgk-swallow-taoyuan-dialogue-v1',defense='three-kingdoms-interface-preview-v1';
const prefix='http://127.0.0.1:'+PORT+'/swallow/';
const bin=process.env.BROWSER_EXECUTABLE;
const hash=b=>crypto.createHash('sha256').update(b).digest('hex');
function verifyPack(){
 const game=path.resolve(__dirname,'../dist/swallow'),m=JSON.parse(fs.readFileSync(path.join(game,'offline-manifest.json')));
 const water='下邳水門-v1.webp',town='下邳城內-v1.webp',src=path.join(__dirname,'handbook-world-scenes/xiapi-watergate.webp');
 for(const file of [water,town,'白門樓-v1.webp','下邳水門劇情.js']){
  const data=fs.readFileSync(path.join(game,file)),a=m.assets.find(x=>x.file===file);
  assert.equal(a.hash,hash(data));assert.equal(a.bytes,data.length);
  if(file===water){assert.equal(a.hash,hash(fs.readFileSync(src)));assert.equal(a.hash,'640dcb96caf7cab7aba38c9ca6af0e9914ac48b77300a0063ddf4cd1d4a8abda');}
 }
 assert.notEqual(hash(fs.readFileSync(path.join(game,water))),hash(fs.readFileSync(path.join(game,'小沛至下邳交界-v1.webp'))));
 assert.equal(hash(fs.readFileSync(path.join(game,'白門樓-v1.webp'))),'0b7930e10ad9cb3292ed12621811b27abfbd948c855e67c439e89b7a944f82eb');
 assert.deepEqual(fs.readFileSync(path.join(game,'白門樓-v1.webp')),fs.readFileSync(path.join(game,'guide/shu-scenes/baimen-tower.webp')));
 assert(!m.assets.some(a=>/^(白門樓|下邳).*\.png$/.test(a.file)));
 const tower=JSON.parse(fs.readFileSync(path.resolve(__dirname,'../dist/offline-manifest.json')));
 assert(!tower.assets.some(x=>/^下邳水門|^下邳城內-v1|^白門樓-v1/.test(x.file)));
}
async function run(browser,offline){
 const context=await browser.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true,serviceWorkers:offline?'allow':'block'});
 const page=await context.newPage();page.setDefaultTimeout(15000);
 const bad=[];page.on('pageerror',e=>bad.push(e.message));
 page.on('response',r=>{if(r.status()>=400)bad.push(r.status()+' '+decodeURI(r.url()));});
 const go=name=>page.goto(prefix+encodeURI(name));
 const point=n=>page.locator('#hotspots [data-name="'+n+'"]');
 const menu=n=>page.locator('#menu[open] #menuButtons button').filter({hasText:n});
 const absent=async n=>assert.equal(await menu(n).count(),0,'unexpected option '+n);
 const speak=n=>point(n).tap(),pick=n=>menu(n).tap();
 const stage=name=>page.locator('#place').getByText(name,{exact:true}).waitFor({state:'visible'});
 const progress=()=>page.evaluate(()=>XiapiGate.progress());

 const profile=()=>page.evaluate(k=>JSON.parse(localStorage.getItem(k)),main);
 async function finish(){
  for(let i=0;i<20;i++){
   let active;try{active=await page.evaluate(k=>JSON.parse(localStorage.getItem(k)||'{}').active,city);}catch(error){if(/Execution context was destroyed/.test(error.message))return;throw error;}
   if(!active)return;
   if(await page.locator('#dialogue').isHidden()&&await page.locator('#resume').isVisible())await page.locator('#resume').tap();
   await page.locator('#nextLine').tap();
  }throw Error('dialogue stuck');
 }

 const coal={ordered:true,registered:true,introduced:true,briefed:true,completed:true};
 const relief={ordered:true,briefed:true,won:true,wonRun:'old-42',handedOver:true,completed:true};
 const sishui={ordered:true,briefed:true,challenged:true,wonRun:'old-43',checked:true,reported:true};
 const hulao={ordered:true,briefed:true,challenged:true,wonRun:'old-44',last:{runId:'old-44',outcome:'victory'},checked:true,reported:true};
 const rewards={wallet:{coins:43210,diamonds:32},history:[{unique:'old-achievement'}]};
 const completedPei={phase:'routed',yuanmenVersion:1,yuanmenReceipts:require('../variants/five-v-five/轅門經典資料.js').steps.map(x=>x.id)};
 const seed=async (change={})=>{
  if(offline)change={...change,storyEvents:{...change.storyEvents,xiaopeiStay:completedPei}};
  await page.evaluate(({main,city,party,peach,defense,coal,relief,sishui,hulao,rewards,change})=>{
   localStorage.setItem(defense,JSON.stringify({sentinel:'other edition'}));
   localStorage.setItem(main,JSON.stringify({version:1,mode:'story',storyFaction:change.faction===undefined?'蜀':change.faction,tutorial:{status:'skipped'},teams:{},unlocks:{story:{heroes:['劉備','關羽','張飛'],letters:[]},battle:{heroes:[],letters:[]}},storyEvents:{dongCoalition:coal,dongRelief:relief,dongSishui:sishui,dongHulao:{...hulao,...change.hulao},existing:{keep:true},dongFinale:{phase:change.finale===undefined?"departed":change.finale},northLetter:{phase:'routed'},northEscort:{wonRun:'old-52',checked:true,reported:true,...change.escort},pingyuanFarewell:{phase:change.phase||'heard'},xuzhouRelief:{phase:change.reliefPhase||'listed'},xuzhouEvacuation:{handed:true,placed:true,scouted:true,checked:true,wonRun:'old-62',last:{runId:'old-62',outcome:'victory'},...change.evac},xuzhouSeal:{phase:change.seal||'news'},xiaopeiStay:{phase:change.pei||'routed'},...change.storyEvents},rewards,chests:{story:{trainingXP:120}}}));
   localStorage.setItem(city,JSON.stringify({scene:change.scene||'小沛至下邳交界',flags:{introduced:true,accepted:true,oldQuest:true},history:[]}));
   localStorage.setItem(peach,JSON.stringify({party:['關羽','張飛']}));
   localStorage.setItem(party,JSON.stringify({version:1,scene:'陳留',world:{current:'徐州'},progress:{routeKnown:true},coins:43210,villageCoinsReceived:43210,items:{protectionSmoke:2,revivalPill:3},party:['劉備','關羽','張飛'].map(name=>({name,hp:150,max:150,attack:80,speed:10,xp:0})),battle:null,formation:'front3'}));
  },{main,city,party,peach,defense,coal,relief,sishui,hulao,rewards,change});
  await go('徐州劇情.html');await stage(change.expected||'小沛至下邳交界');
 };






 const edge='小沛至下邳交界',outside='下邳城外',water='下邳水門',town='下邳城內';
 const show=async name=>{if(!offline&&process.env.DONG_72_SCREENSHOT)await page.screenshot({path:path.join(path.dirname(process.env.DONG_72_SCREENSHOT),name),fullPage:false});};
 const asset=async name=>{const el=page.locator('#backdrop');assert.equal(await el.getAttribute('src'),name);await el.evaluate(i=>i.decode());};
 const enterOuter=async()=>{await speak('赴城外');await stage(outside);};
 const enterWater=async()=>{await speak('往水門');await stage(water);};
 const exitWater=async()=>{await speak('回城外');await stage(outside);};
 const battle=()=>page.evaluate(()=>FiveVFiveGame.read().battle);
 const open=async()=>{await speak('迎敵');await pick('開始作戰');await page.waitForURL('**/battle.html?campaign=1');await page.waitForFunction(()=>!!window.FiveVFiveGame?.read().battle?.xiapiGate);return battle();};
 const back=async place=>{await page.reload();assert.equal(await page.locator('#returnBattle').textContent(),'返回'+place);await page.locator('#returnBattle').tap();await page.waitForURL(u=>decodeURI(u.pathname).endsWith('/徐州劇情.html'));await stage(place);};
 const dismiss=async()=>{if(await menu('關閉').count())await pick('關閉');};
 await go('index.html');
 if(offline){
  await page.evaluate(()=>navigator.serviceWorker.ready);
  await page.waitForFunction(()=>!!navigator.serviceWorker.controller,null,{timeout:65000});
  await context.setOffline(true);
 }
 if(!offline)for(const change of [
  {pei:'briefed',scene:edge,expected:'徐州城'},
  {seal:'sealed',scene:water,expected:'徐州城'},
  {faction:'吳',scene:outside,expected:'徐州城'},
  {scene:water,expected:'徐州城'},
  {scene:'白門樓',expected:'徐州城',storyEvents:{xiapiHandover:{phase:'closed'}}},
  {scene:'白門樓',expected:'徐州城',storyEvents:{xiapiWatergate:{lantern:true,prepared:true,wonRun:'prior-win'},xiapiHandover:{phase:'closed'}}}
 ]){
  await seed(change);assert.equal(await point('赴城外').count(),0);assert.equal(await point('陳登').count(),0);
 }
 await seed(offline?{}:{faction:null});
 await go('index.html');await page.locator('[data-page="journey"]').first().tap();await page.locator('#depart').tap();await stage(edge);
 await enterOuter();assert.equal(await point('進城內').count(),0);assert.equal(await point('往水門').count(),0);
 await speak('回交界');await stage(edge);await enterOuter();
 await speak('問燈號');await page.locator('#nextLine').tap();await page.reload();await stage(outside);assert.deepEqual(await progress(),{});
 await finish();assert.equal((await progress()).lantern,true);await enterWater();await asset('下邳水門-v1.webp');
 assert.equal(await point('迎敵').count(),0);
 await speak('陳登');await page.locator('#nextLine').tap();await page.reload();assert.equal((await progress()).prepared,undefined);
 await finish();assert.equal((await progress()).prepared,true);await show('下邳水門-手機驗證.png');
 await speak('迎敵');await pick('稍作準備');assert.equal(await battle(),null);await exitWater();await enterWater();
 let b=await open();assert.equal(b.terrain,'river');assert.deepEqual(b.enemies.map(u=>u.name),['水門盾兵','高順','水門槍兵','張遼','水門弓兵']);
 assert.deepEqual(b.enemies.map(u=>u.level),[13,15,12,14,12]);assert(b.enemies.every(u=>u.hp>0&&u.attack>0));assert.equal(b.returnPage,'徐州劇情.html');
 await page.reload();assert.equal((await battle()).id,b.id);const first=b.xiapiGate.runId;
 if(!offline){
  assert.equal(await page.evaluate(()=>XiapiGate.settle('fake','victory',999999)),false);
  await page.locator('#retreat').tap();await back(outside);assert((await progress()).prepared);assert(!(await progress()).wonRun);
  assert.equal((await progress()).last.outcome,'retreat');await enterWater();b=await open();assert.notEqual(b.xiapiGate.runId,first);
  assert.equal(await page.evaluate(id=>XiapiGate.settle(id,'victory',999999),first),false);
  await page.evaluate(()=>{const g=FiveVFiveGame;g.setMode('auto');const s=g.read();s.party.forEach(u=>u.hp=0);localStorage.setItem(g.key,JSON.stringify(s));g.step();});
  await back(outside);assert((await progress()).prepared);assert(!(await progress()).wonRun);
  assert.equal((await progress()).last.outcome,'defeat');assert.equal(await point('進城內').count(),0);
  await page.evaluate(()=>{const g=FiveVFiveGame,s=g.read();s.party.forEach(u=>u.hp=u.max);localStorage.setItem(g.key,JSON.stringify(s));});
  await enterWater();b=await open();
 }
 const won=await page.evaluate(()=>{
  const g=FiveVFiveGame,s=g.read();s.battle.enemies.forEach(u=>{u.hp=1;u.def=0;});
  s.party.forEach(u=>{u.hp=u.max;});localStorage.setItem(g.key,JSON.stringify(s));g.setMode('auto');
  let ticks=0;while(!g.read().battle.outcome&&ticks++<300)g.step();
  const v=g.read();return {outcome:v.battle.outcome,coins:v.coins,run:v.battle.xiapiGate.runId,loot:v.battle.officerLootNames||[]};
 });
 assert.equal(won.outcome,'victory');assert(won.coins>43210);assert.deepEqual(won.loot,[]);
 await back(water);assert.equal((await progress()).wonRun,won.run);assert.equal(await point('迎敵').count(),0);
 await exitWater();assert.equal(await point('進城內').count(),0);assert.equal(await point('赴白門樓').count(),0);await enterWater();
 await speak('陳登');assert.match(await page.locator('#line').textContent(),/船已夠數.*傷者/);
 await page.locator('#nextLine').tap();await page.reload();assert(!(await progress()).checked);
 await finish();await dismiss();assert((await progress()).checked);await exitWater();
 await speak('進城內');await stage(town);await asset('下邳城內-v1.webp');await show('下邳城內-手機驗證.png');
 for(const n of ['曹操','呂布','糜竺'])assert.equal(await point(n).count(),0);
 await speak('赴白門樓');await stage('白門樓');await asset('白門樓-v1.webp');await show('白門樓-手機驗證.png');
 assert.equal(await point('糜竺').count(),0);assert.equal(await point('迎敵').count(),0);
 await speak('回城內');await stage(town);await page.reload();await speak('赴白門樓');
 await speak('曹操');await page.locator('#nextLine').tap();await page.reload();
 assert.equal((await profile()).storyEvents.xiapiHandover,undefined);await finish();
 assert.deepEqual((await profile()).storyEvents.xiapiHandover,{phase:'heard'});
 assert.equal(await battle(),null);await speak('回城內');await stage(town);await speak('赴白門樓');
 await speak('糜竺');await page.locator('#nextLine').tap();await page.reload();
 assert.deepEqual((await profile()).storyEvents.xiapiHandover,{phase:'heard'});await finish();await dismiss();
 assert.deepEqual((await profile()).storyEvents.xiapiHandover,{phase:'closed'});await page.reload();
 await speak('糜竺');assert.match(await page.locator('#line').textContent(),/已有交接紀錄/);await finish();
 await speak('曹操');assert.match(await page.locator('#line').textContent(),/已議過/);await finish();
 assert.deepEqual((await profile()).storyEvents.xiapiHandover,{phase:'closed'});
 for(const n of ['許都','赴許都','迎敵','呂布'])assert.equal(await point(n).count(),0);
 assert.equal(await battle(),null);await speak('回城內');await stage(town);
 await speak('回城外');await stage(outside);await enterWater();await speak('陳登');await finish();assert((await progress()).checked);
 const p=await profile();assert.deepEqual(p.rewards,{...rewards,wallet:{...rewards.wallet,coins:won.coins}});
 assert.deepEqual(p.storyEvents.xiaopeiStay,offline?completedPei:{phase:'routed'});assert.deepEqual(p.storyEvents.xuzhouSeal,{phase:'news'});
 assert.deepEqual(p.unlocks.story.heroes,['劉備','關羽','張飛']);assert.deepEqual(p.chests,{story:{trainingXP:120}});
 assert.deepEqual(Object.keys(p.storyEvents).sort(),['dongCoalition','dongFinale','dongHulao','dongRelief','dongSishui','existing','northEscort','northLetter','pingyuanFarewell','xiaopeiStay','xiapiHandover','xiapiWatergate','xuzhouEvacuation','xuzhouRelief','xuzhouSeal']);
 assert.equal(await page.evaluate(k=>localStorage.getItem(k),defense),'{"sentinel":"other edition"}');
 assert.equal(await page.evaluate(()=>FiveVFiveGame.worldCurrent()),'徐州');assert.equal(await page.evaluate(()=>FiveVFiveGame.read().coins),won.coins);
 assert.equal(await page.evaluate(()=>WorldTravel.unlocked('下邳')),false);assert.deepEqual(bad,[]);
 await context.close();console.log('PASS '+(offline?'completely offline service worker':'390×844 true Swallow home, fail/retry')+' 下邳城外交接→水門準備→玩家迎敵→回水門核船人傷者→原路入下邳→白門樓議事、糜竺一次性交接→原路折返，無許都/新戰/固定獎');
}
(async()=>{let b;try{verifyPack();b=await playwright.chromium.launch(bin?{executablePath:bin,args:['--no-sandbox']}:{channel:'msedge'});await run(b,false);await run(b,true);}finally{await b?.close();server.close();}})().catch(e=>{console.error(e);process.exitCode=1;});
