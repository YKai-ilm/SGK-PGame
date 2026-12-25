'use strict';
const assert=require('node:assert/strict'),crypto=require('node:crypto'),fs=require('node:fs'),path=require('node:path'),os=require('node:os');
let playwright;try{playwright=require('playwright');}catch{const user=path.join(os.homedir(),'.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright');playwright=require(fs.existsSync(user)?user:'/opt/codex/runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright');}
const PORT=process.env.PORT||'43013';process.env.PORT=PORT;
const server=require('./serve.cjs');
const main='sgk-swallow-interface-preview-v1',city='sgk-swallow-xuzhou-story-v1',party='sgk-swallow-party-v1',peach='sgk-swallow-taoyuan-dialogue-v1',defense='three-kingdoms-interface-preview-v1';
const prefix='http://127.0.0.1:'+PORT+'/swallow/';
const bin=process.env.BROWSER_EXECUTABLE;
const hash=b=>crypto.createHash('sha256').update(b).digest('hex');
function verifyPack(){
 const dist=path.resolve(__dirname,'../dist'),game=path.join(dist,'swallow'),source=path.join(__dirname,'handbook-world-scenes');
 const assets=JSON.parse(fs.readFileSync(path.join(game,'offline-manifest.json'))).assets;
 const scenes={'新野南道-v1.webp':'xinye-south-road.webp','新野南道收隊處-v1.webp':'xinye-south-rally.webp','新野退路劇情.js':null};
 for(const [name,src] of Object.entries(scenes)){
  const data=fs.readFileSync(path.join(game,name)),entry=assets.find(a=>a.file===name);
  assert.equal(entry.bytes,data.length);assert.equal(entry.hash,hash(data));if(src)assert.equal(entry.hash,hash(fs.readFileSync(path.join(source,src))));
 }
 assert.equal(assets.find(a=>a.file==='新野南道-v1.webp').hash,'a5a6736b8c1994d05d8a2e7c01115a1aa10a8b9aedfa4652d7523e9a29dfca62');
 assert.equal(assets.find(a=>a.file==='新野南道收隊處-v1.webp').hash,'82dbc0b53c60355cf5e3bae249d578743a360cc35ea0d5a045bb339be6602026');
 assert.notEqual(assets.find(a=>a.file==='新野南道-v1.webp').hash,assets.find(a=>a.file==='新野南道收隊處-v1.webp').hash);
 assert(assets.every(a=>!/^新野南道.*\.png$/.test(a.file)));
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
 const progress=async()=> ((await profile()).storyEvents.xinyeRetreat||{});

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
   const names=change.size===5?['劉備','關羽','張飛','糜竺','糜芳']:['劉備','關羽','張飛'];
   localStorage.setItem(party,JSON.stringify({version:1,scene:'陳留',world:{current:'徐州'},progress:{routeKnown:true},coins:43210,villageCoinsReceived:43210,items:{protectionSmoke:2,revivalPill:3},party:names.map(name=>({name,hp:150,max:150,attack:80,speed:10,xp:0})),officers:Object.fromEntries(names.map(name=>[name,{level:8,stars:1,xp:0}])),battle:null,formation:'free',formationOrder:names.map((_,i)=>i)}));
  },{main,city,party,peach,defense,coal,relief,sishui,hulao,rewards,change});

 };
 const water={lantern:true,prepared:true,checked:true,wonRun:'prior-watergate',last:{runId:'prior-watergate',outcome:'victory'}};
 const split={arrived:true,briefed:true,wonRun:'prior-split',last:{runId:'prior-split',outcome:'victory'},routed:true};
 const drums={clerk:true,guanSeen:true,drums:3,wonRun:'prior-drums',last:{runId:'prior-drums',outcome:'victory'},zhangSeen:true,reunited:true,listed:true};
 const road='新野鄉路',front='新野南道',rally='南道外・收隊處';
 const flags={xiapiWatergate:water,xiapiHandover:{phase:'closed'},xuduPlum:{phase:'routed'},xuduPassage:{phase:'warned'},xuzhouSplit:split,guchengLead:{phase:'warned'},guchengDrums:drums,runanSupport:{phase:'heard'},xinyeRelief:{phase:'heard'},longzhongVisits:{phase:'promised'}};
 const travel=async (label,dest)=>{await speak(label);await stage(dest);};
 const asset=async image=>{const el=page.locator('#backdrop');assert.equal(await el.getAttribute('src'),image);await el.evaluate(i=>i.decode());};
 const enter=async expected=>{await go('index.html');await page.locator('[data-page="journey"]').first().tap();await page.locator('#depart').tap();await stage(expected);await page.waitForFunction(()=>!!window.FiveVFiveGame&&!!window.XinyeRetreatUI);};
 const shot=async name=>{if(!offline&&process.env.DONG_103_DIR)await page.screenshot({path:path.join(process.env.DONG_103_DIR,name)});};
 const no=async label=>assert.equal(await point(label).count(),0,label);
 const dismiss=async()=>{if(await menu('關閉').count())await pick('關閉');};
 const battle=()=>page.evaluate(()=>FiveVFiveGame.read().battle);
 const composition=()=>page.evaluate(()=>{const s=FiveVFiveGame.read();return {party:s.party.map(x=>x.name),reserves:Object.keys(s.reserves||{}),formation:s.formation,order:s.formationOrder,slots:s.formationCells,zhaoStoryOnly:!!window.SwallowGrowth?.storyOnly('趙雲',s)};});
 const open=async()=>{await speak('迎敵');await pick('開始作戰');await page.waitForURL('**/battle.html?campaign=1');await page.waitForFunction(()=>!!window.FiveVFiveGame?.read().battle?.xinyeRetreat);return battle();};
 const back=async place=>{await page.reload();assert.equal(await page.locator('#returnBattle').textContent(),'返回'+place);await page.locator('#returnBattle').tap();await page.waitForURL(u=>decodeURI(u.pathname).endsWith('/徐州劇情.html'));await stage(place);};
 const depart=async()=>{await speak('赴南道');await pick('確認赴南道');await stage(front);};
 const resumeIfHidden=async()=>{if(await page.locator('#resume').isVisible())await page.locator('#resume').tap();};
 await go('index.html');
 if(offline){
  await page.evaluate(()=>navigator.serviceWorker.ready);
  await page.waitForFunction(()=>!!navigator.serviceWorker.controller,null,{timeout:65000});await context.setOffline(true);
 }else for(const [newFlags,scene,expected] of [
  [{...flags,longzhongVisits:{phase:'invited'}},road,road],
  [{...flags,longzhongVisits:{phase:'invited'},xinyeRetreat:{arrived:true,briefed:true,prepared:true}},front,'徐州城'],
  [{...flags,xinyeRetreat:{arrived:true,briefed:true,prepared:true,wonRun:'actual-win',last:{runId:'actual-win',outcome:'victory'}}},rally,'徐州城'],
  [flags,front,'徐州城']
 ]){
  await seed({scene,storyEvents:newFlags});await enter(expected);await no('赴南道');await no('迎敵');await no('斥候');
 }
 await seed({scene:road,size:offline?5:3,storyEvents:flags});await enter(road);
 const baseline=await composition();assert.equal(baseline.party.length,offline?5:3);await no('迎敵');await no('南側出口');
 await speak('赴南道');await pick('稍後再去');await stage(road);assert.deepEqual(await progress(),{});
 await depart();await asset('新野南道-v1.webp');await shot('新野南道-手機驗證.png');await no('劉備');await no('迎敵');
 await speak('看北岔');await finish();assert.equal((await progress()).briefed,undefined);
 await speak('諸葛亮');assert.match(await page.locator('#line').textContent(),/北道.*試探.*南邊/);
 await page.locator('#nextLine').tap();await page.reload();await stage(front);assert.equal((await progress()).briefed,undefined);
 await resumeIfHidden();await page.locator('#closeTalk').tap();await travel('回鄉路',road);await depart();await no('劉備');
 await speak('諸葛亮');await finish();assert.equal((await progress()).briefed,true);await no('迎敵');
 await speak('劉備');assert.match(await page.locator('#line').textContent(),/村民過路後再收陣/);await finish();assert.equal((await progress()).prepared,true);
 await speak('迎敵');await pick('稍作整備');assert.equal(await battle(),null);
 let b=await open();assert.equal(b.terrain,'plain');assert.deepEqual(b.enemies.map(x=>[x.name,x.level]),[['前哨刀兵',15],['曹仁',16],['前哨槍兵',15],['李典',15],['前哨弓兵',14]]);
 assert.equal(b.noInstantDeath,true);assert.equal(b.returnPage,'徐州劇情.html');assert(b.enemies.every(x=>x.hp===x.max&&x.hp>1));
 const first=b.xinyeRetreat.runId;
 if(!offline){
  await page.reload();assert.equal((await battle()).id,b.id);
  assert.equal(await page.evaluate(()=>XinyeRetreat.settle('fake','victory',999999)),false);
  await page.locator('#retreat').tap();await back(road);assert.equal((await progress()).prepared,true);assert.equal((await progress()).last.outcome,'retreat');await no('南側出口');
  await depart();b=await open();assert.notEqual(b.xinyeRetreat.runId,first);
  assert.equal(await page.evaluate(id=>XinyeRetreat.settle(id,'victory',999999),first),false);
  await page.evaluate(()=>{const g=FiveVFiveGame;g.setMode('auto');const s=g.read();s.party.forEach(u=>u.hp=0);localStorage.setItem(g.key,JSON.stringify(s));g.step();});
  await back(road);assert.equal((await progress()).last.outcome,'defeat');assert.equal((await progress()).prepared,true);
  await page.evaluate(()=>{const g=FiveVFiveGame,s=g.read();s.party.forEach(u=>u.hp=u.max);localStorage.setItem(g.key,JSON.stringify(s));});
  await depart();b=await open();
 }
 await shot('新野退路原生戰-手機驗證.png');
 const won=await page.evaluate(()=>{
  const g=FiveVFiveGame,initial=g.read();g.setMode('charge');let ticks=0;
  while(!g.read().battle.outcome&&ticks++<2000)g.step();
  const next=g.read(),b=next.battle;return {outcome:b.outcome,run:b.xinyeRetreat.runId,coins:next.coins,reward:b.reward,round:b.round,enemyMax:initial.battle.enemies.map(e=>e.max),size:next.party.length,loot:b.officerLootNames||[]};
 });
 assert.equal(won.outcome,'victory');assert.equal(won.coins,43210+won.reward.coins);assert(won.reward.xp>0);assert.deepEqual(won.loot,[]);assert(won.enemyMax.every(x=>x>1));
 console.log('native battle '+(offline?'offline':'online')+' '+won.size+' hero enemy HP '+won.enemyMax.join(',')+' round '+won.round+' normal gold/xp '+won.reward.coins+'/'+won.reward.xp);
 await back(front);assert.equal((await progress()).wonRun,won.run);assert.equal((await progress()).escorted,undefined);await no('斥候');await no('迎敵');
 await shot('新野南道-南側出口-手機驗證.png');
 await speak('南側出口');await pick('稍候再走');await stage(front);assert.equal((await progress()).escorted,undefined);
 await travel('回鄉路',road);await no('斥候');assert.equal((await progress()).escorted,undefined);
 await depart();await speak('南側出口');await pick('護送撤出');await stage(rally);await asset('新野南道收隊處-v1.webp');await shot('南道收隊處-手機驗證.png');
 assert.equal((await progress()).escorted,true);assert.equal((await progress()).reported,undefined);await no('赴樊城南門');await speak('看橋');await finish();await stage(rally);
 await speak('斥候');assert.match(await page.locator('#line').textContent(),/劉琮已降/);await page.locator('#nextLine').tap();await page.reload();await stage(rally);
 assert.equal((await progress()).reported,undefined);await resumeIfHidden();await page.locator('#closeTalk').tap();await travel('回南道',front);
 await travel('南側出口',rally);await speak('斥候');await finish();await dismiss();assert.equal((await progress()).reported,true);
 await page.reload();await stage(rally);assert.equal(await page.evaluate(()=>XinyeRetreatUI.completed()),true);
 await speak('斥候');assert.match(await page.locator('#line').textContent(),/只供收隊/);await finish();
 await speak('赴樊城南門');await pick('稍後再去');await stage(rally);assert.equal((await profile()).storyEvents.fanchengEvacuation,undefined);
 for(const n of ['進襄陽','赴樊城','去長坂','糜夫人','阿斗','迎敵'])await no(n);
 await travel('回南道',front);await travel('回鄉路',road);await travel('回汝南','汝南營地');
 const p=await profile();assert.deepEqual(p.rewards,{...rewards,wallet:{...rewards.wallet,coins:won.coins}});assert.deepEqual(p.storyEvents.longzhongVisits,{phase:'promised'});assert.deepEqual(p.storyEvents.runanSupport,{phase:'heard'});
 assert.deepEqual(p.unlocks.story,{heroes:['劉備','關羽','張飛'],letters:[]});assert.deepEqual(p.chests,{story:{trainingXP:120}});assert.deepEqual(await composition(),baseline);
 assert.equal(await page.evaluate(k=>localStorage.getItem(k),defense),'{"sentinel":"other edition"}');
 assert.equal(await page.evaluate(()=>FiveVFiveGame.worldCurrent()),'徐州');assert.deepEqual(bad,[]);
 await context.close();console.log('PASS '+(offline?'完全斷網／真5人':'真首頁390×844 舊10-2／退敗重試／真3人')+' 諸葛亮→劉備→單戰曹仁李典→勝仍在南道→另選護送才到收隊處→才聽荊襄消息；可返原路，不開後續、不改收藏/編隊或發固定獎');
}
(async()=>{let b;try{verifyPack();b=await playwright.chromium.launch(bin?{executablePath:bin,args:['--no-sandbox']}:{channel:'msedge'});await run(b,false);await run(b,true);}finally{await b?.close();server.close();}})().catch(e=>{console.error(e);process.exitCode=1;});
