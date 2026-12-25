'use strict';
const assert=require('node:assert/strict'),crypto=require('node:crypto'),fs=require('node:fs'),path=require('node:path'),os=require('node:os');
let playwright;try{playwright=require('playwright');}catch{const user=path.join(os.homedir(),'.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright');playwright=require(fs.existsSync(user)?user:'/opt/codex/runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright');}
const PORT=process.env.PORT||'42843';process.env.PORT=PORT;
const server=require('./serve.cjs');
const main='sgk-swallow-interface-preview-v1',city='sgk-swallow-xuzhou-story-v1',party='sgk-swallow-party-v1',peach='sgk-swallow-taoyuan-dialogue-v1',defense='three-kingdoms-interface-preview-v1';
const prefix='http://127.0.0.1:'+PORT+'/swallow/';
const bin=process.env.BROWSER_EXECUTABLE;
const hash=b=>crypto.createHash('sha256').update(b).digest('hex');
function verifyPack(){
 const dist=path.resolve(__dirname,'../dist'),game=path.join(dist,'swallow');
 const assets=JSON.parse(fs.readFileSync(path.join(game,'offline-manifest.json'))).assets;
 const scenes={'徐州外驛-v1.webp':'1a8dc14b83d7a0ce79852505bb1bcd4250b6208be4487e9d4975eef603d8e280','徐州分道劇情.js':null};
 for(const [name,expected] of Object.entries(scenes)){
  const data=fs.readFileSync(path.join(game,name)),entry=assets.find(a=>a.file===name);
  assert.equal(entry.bytes,data.length);assert.equal(entry.hash,hash(data));if(expected)assert.equal(entry.hash,expected);
 }
 assert(assets.every(a=>!/^徐州外驛.*\.png$/.test(a.file)));
 const defense=JSON.parse(fs.readFileSync(path.join(dist,'offline-manifest.json'))).assets;
 assert(defense.every(a=>!Object.hasOwn(scenes,a.file)));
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
 const progress=async()=> ((await profile()).storyEvents.xuzhouSplit||{});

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
 const seed=async (change={})=>{
  await page.evaluate(({main,city,party,peach,defense,coal,relief,sishui,hulao,rewards,change})=>{
   localStorage.setItem(defense,JSON.stringify({sentinel:'other edition'}));
   localStorage.setItem(main,JSON.stringify({version:1,mode:'story',storyFaction:change.faction===undefined?'蜀':change.faction,tutorial:{status:'skipped'},teams:{},unlocks:{story:{heroes:['劉備','關羽','張飛'],letters:[]},battle:{heroes:[],letters:[]}},storyEvents:{dongCoalition:coal,dongRelief:relief,dongSishui:sishui,dongHulao:{...hulao,...change.hulao},existing:{keep:true},dongFinale:{phase:change.finale===undefined?"departed":change.finale},northLetter:{phase:'routed'},northEscort:{wonRun:'old-52',checked:true,reported:true,...change.escort},pingyuanFarewell:{phase:change.phase||'heard'},xuzhouRelief:{phase:change.reliefPhase||'listed'},xuzhouEvacuation:{handed:true,placed:true,scouted:true,checked:true,wonRun:'old-62',last:{runId:'old-62',outcome:'victory'},...change.evac},xuzhouSeal:{phase:change.seal||'news'},xiaopeiStay:{phase:change.pei||'routed'},...change.storyEvents},rewards,chests:{story:{trainingXP:120}}}));
   localStorage.setItem(city,JSON.stringify({scene:change.scene||'小沛至下邳交界',flags:{introduced:true,accepted:true,oldQuest:true},history:[]}));
   localStorage.setItem(peach,JSON.stringify({party:['關羽','張飛']}));
   localStorage.setItem(party,JSON.stringify({version:1,scene:'陳留',world:{current:'徐州'},progress:{routeKnown:true},coins:43210,villageCoinsReceived:43210,items:{protectionSmoke:2,revivalPill:3},party:['劉備','關羽','張飛'].map(name=>({name,hp:150,max:150,attack:80,speed:10,xp:0})),battle:null,formation:'front3',formationOrder:[1,0,2]}));
  },{main,city,party,peach,defense,coal,relief,sishui,hulao,rewards,change});

 };
 const gate={lantern:true,prepared:true,checked:true,wonRun:'prior-watergate',last:{runId:'prior-watergate',outcome:'victory'}};
 const post='徐州外驛',road='徐州方向驛道';
 const flags={xiapiWatergate:gate,xiapiHandover:{phase:'closed'},xuduPlum:{phase:'routed'},xuduPassage:{phase:'warned'}};
 const travel=async (label,dest)=>{await speak(label);await stage(dest);};
 const asset=async image=>{const el=page.locator('#backdrop');assert.equal(await el.getAttribute('src'),image);await el.evaluate(i=>i.decode());};
 const enter=async expected=>{await go('index.html');await page.locator('[data-page="journey"]').first().tap();await page.locator('#depart').tap();await stage(expected);};
 const shot=async name=>{if(!offline&&process.env.DONG_83_DIR)await page.screenshot({path:path.join(process.env.DONG_83_DIR,name)});};
 const no=async label=>assert.equal(await point(label).count(),0,label);
 const battle=()=>page.evaluate(()=>FiveVFiveGame.read().battle);
 const composition=()=>page.evaluate(()=>{const s=FiveVFiveGame.read();return {party:s.party.map(x=>x.name),reserves:Object.keys(s.reserves||{}),formation:s.formation,order:s.formationOrder,slots:s.formationCells};});
 const open=async()=>{await speak('迎敵');await pick('開始作戰');await page.waitForURL('**/battle.html?campaign=1');await page.waitForFunction(()=>!!window.FiveVFiveGame?.read().battle?.xuzhouSplit);return battle();};
 const back=async place=>{await page.reload();assert.equal(await page.locator('#returnBattle').textContent(),'返回'+place);await page.locator('#returnBattle').tap();await page.waitForURL(u=>decodeURI(u.pathname).endsWith('/徐州劇情.html'));await stage(place);};
 await go('index.html');
 if(offline){
  await page.evaluate(()=>navigator.serviceWorker.ready);
  await page.waitForFunction(()=>!!navigator.serviceWorker.controller,null,{timeout:65000});await context.setOffline(true);
 }else for(const [newFlags,scene,expected] of [
  [{...flags,xuduPassage:{phase:'passed'}},road,road],
  [{...flags,xuduPassage:{phase:'passed'},xuzhouSplit:{arrived:true,briefed:true,routed:true}},post,'徐州城'],
  [flags,post,'徐州城']
 ]){
  await seed({scene,storyEvents:newFlags});await enter(expected);await no('往外驛');await no('迎敵');await no('古城去向');
 }
 await seed({scene:road,storyEvents:flags});await enter(road);
 const baseline=await composition();await no('古城去向');
 await travel('往外驛',post);await asset('徐州外驛-v1.webp');await shot('徐州外驛-手機驗證.png');
 await no('迎敵');await no('集結岔路');await no('進城內');await travel('原路退出',road);await no('古城去向');
 await travel('往外驛',post);await speak('車冑');assert.match(await page.locator('#line').textContent(),/文書只許過驛/);
 await page.locator('#nextLine').tap();await page.reload();await stage(post);assert.equal((await progress()).briefed,undefined);await finish();
 assert.equal((await progress()).briefed,true);await speak('迎敵');await pick('稍作整備');assert.equal(await battle(),null);
 let b=await open();assert.equal(b.terrain,'plain');assert.deepEqual(b.enemies.map(x=>[x.name,x.level]),[['封門盾兵',14],['封門槍兵',14],['車冑',16],['封門弓兵',13],['封門步卒',13]]);
 assert.equal(b.noInstantDeath,true);assert.equal(b.returnPage,'徐州劇情.html');assert(b.enemies.every(x=>x.hp===x.max&&x.hp>1));
 const first=b.xuzhouSplit.runId;
 if(!offline){
  await page.reload();assert.equal((await battle()).id,b.id);
  assert.equal(await page.evaluate(()=>XuzhouSplit.settle('fake','victory',999999)),false);
  await page.locator('#retreat').tap();await back(road);
  assert.equal((await progress()).briefed,true);assert.equal((await progress()).last.outcome,'retreat');assert.equal((await progress()).routed,undefined);await no('古城去向');
  await travel('往外驛',post);b=await open();assert.notEqual(b.xuzhouSplit.runId,first);
  assert.equal(await page.evaluate(id=>XuzhouSplit.settle(id,'victory',999999),first),false);
  await page.evaluate(()=>{const g=FiveVFiveGame;g.setMode('auto');const s=g.read();s.party.forEach(u=>u.hp=0);localStorage.setItem(g.key,JSON.stringify(s));g.step();});
  await back(road);assert.equal((await progress()).last.outcome,'defeat');assert.equal((await progress()).briefed,true);await no('古城去向');
  await page.evaluate(()=>{const g=FiveVFiveGame,s=g.read();s.party.forEach(u=>u.hp=u.max);localStorage.setItem(g.key,JSON.stringify(s));});
  await travel('往外驛',post);b=await open();assert.notEqual(b.xuzhouSplit.runId,first);
 }
 await shot('徐州分道原生戰-手機驗證.png');
 const won=await page.evaluate(()=>{
  const g=FiveVFiveGame,initial=g.read();g.setMode('charge');let ticks=0;
  while(!g.read().battle.outcome&&ticks++<2000)g.step();
  const next=g.read(),b=next.battle;return {outcome:b.outcome,run:b.xuzhouSplit.runId,coins:next.coins,reward:b.reward,round:b.round,enemyMax:initial.battle.enemies.map(e=>e.max),loot:b.officerLootNames||[]};
 });
 assert.equal(won.outcome,'victory');assert.equal(won.coins,43210+won.reward.coins);assert(won.reward.xp>0);assert.deepEqual(won.loot,[]);assert(won.enemyMax.every(x=>x>1));
 console.log('native battle '+(offline?'offline':'online')+' enemy HP '+won.enemyMax.join(',')+' round '+won.round+' normal gold/xp '+won.reward.coins+'/'+won.reward.xp);
 await back(post);assert.equal((await progress()).wonRun,won.run);assert.equal((await progress()).routed,undefined);
 await no('迎敵');await no('進城內');await shot('徐州外驛-集結岔路-手機驗證.png');
 await speak('集結岔路');await pick('稍候再走');await stage(post);assert.equal((await progress()).routed,undefined);
 await travel('原路退出',road);await no('古城去向');assert.equal((await progress()).routed,undefined);await page.reload();await stage(road);
 await travel('往外驛',post);await speak('集結岔路');await pick('確認撤離');await stage(road);assert.equal((await progress()).routed,true);
 assert.match(await page.locator('#line').textContent(),/敗報當死訊/);await page.reload();await stage(road);await finish();
 assert.equal(await page.evaluate(()=>XuzhouSplitUI.completed()),true);assert.equal((await progress()).fivePassesVersion,1);await no('古城去向');await speak('關羽去向');await pick('稍後再去');await stage(road);
 for(const n of ['進徐州','進古城','赴古城','前往第九章'])await no(n);
 await travel('往外驛',post);await no('集結岔路');await no('迎敵');await travel('原路退出',road);await travel('回許都','許都外驛');
 const p=await profile();assert.deepEqual(p.rewards,{...rewards,wallet:{...rewards.wallet,coins:won.coins}});
 assert.deepEqual(p.storyEvents.xuduPassage,{phase:'warned'});assert.deepEqual(p.storyEvents.xiapiHandover,{phase:'closed'});
 assert.deepEqual(p.unlocks.story,{heroes:['劉備','關羽','張飛'],letters:[]});assert.deepEqual(p.chests,{story:{trainingXP:120}});
 assert.deepEqual(await composition(),baseline);
 assert.deepEqual(Object.keys(p.storyEvents).sort(),['dongCoalition','dongFinale','dongHulao','dongRelief','dongSishui','existing','northEscort','northLetter','pingyuanFarewell','xiaopeiStay','xiapiHandover','xiapiWatergate','xuduPassage','xuduPlum','xuzhouEvacuation','xuzhouRelief','xuzhouSeal','xuzhouSplit']);
 assert.equal(await page.evaluate(k=>localStorage.getItem(k),defense),'{"sentinel":"other edition"}');
 assert.equal(await page.evaluate(()=>FiveVFiveGame.worldCurrent()),'徐州');assert.deepEqual(bad,[]);
 await context.close();console.log('PASS '+(offline?'完全斷網':'真首頁 390×844 舊8-2、退敗重試、封門拒絕、原生勝利')+' 勝仍回徐州外驛，普通離場不記分道；勝後選岔路撤才記走散並接關羽五關，古城暫不直通；不動主編制、收錄、生死、共用地圖或固定獎');
}
(async()=>{let b;try{verifyPack();b=await playwright.chromium.launch(bin?{executablePath:bin,args:['--no-sandbox']}:{channel:'msedge'});await run(b,false);await run(b,true);}finally{await b?.close();server.close();}})().catch(e=>{console.error(e);process.exitCode=1;});
