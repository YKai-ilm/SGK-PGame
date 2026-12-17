'use strict';
const assert=require('node:assert/strict'),crypto=require('node:crypto'),fs=require('node:fs'),path=require('node:path'),os=require('node:os');
let playwright;try{playwright=require('playwright');}catch{const user=path.join(os.homedir(),'.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright');playwright=require(fs.existsSync(user)?user:'/opt/codex/runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright');}
const PORT=process.env.PORT||'42912';process.env.PORT=PORT;
const server=require('./serve.cjs');
const main='sgk-swallow-interface-preview-v1',city='sgk-swallow-xuzhou-story-v1',party='sgk-swallow-party-v1',peach='sgk-swallow-taoyuan-dialogue-v1',defense='three-kingdoms-interface-preview-v1';
const prefix='http://127.0.0.1:'+PORT+'/swallow/';
const bin=process.env.BROWSER_EXECUTABLE;
const hash=b=>crypto.createHash('sha256').update(b).digest('hex');
function verifyPack(){
 const dist=path.resolve(__dirname,'../dist'),game=path.join(dist,'swallow');
 const assets=JSON.parse(fs.readFileSync(path.join(game,'offline-manifest.json'))).assets;
 const scenes={'古城西門前庭-v1.webp':'4ecefa1ee5fed47ea063304721176d74543099052650040d096cf3f4b65e2586','城門三聲劇情.js':null};
 for(const [name,expected] of Object.entries(scenes)){
  const data=fs.readFileSync(path.join(game,name)),entry=assets.find(a=>a.file===name);
  assert.equal(entry.bytes,data.length);assert.equal(entry.hash,hash(data));if(expected)assert.equal(entry.hash,expected);
 }
 assert(assets.every(a=>!/^古城.*\.png$/.test(a.file)));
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
 const progress=async()=> ((await profile()).storyEvents.guchengDrums||{});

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
 const water={lantern:true,prepared:true,checked:true,wonRun:'prior-watergate',last:{runId:'prior-watergate',outcome:'victory'}};
 const split={arrived:true,briefed:true,wonRun:'prior-split',last:{runId:'prior-split',outcome:'victory'},routed:true};
 const west='古城西門外',road='古城驛道',court='古城西門前庭';
 const flags={xiapiWatergate:water,xiapiHandover:{phase:'closed'},xuduPlum:{phase:'routed'},xuduPassage:{phase:'warned'},xuzhouSplit:split,guchengLead:{phase:'warned'}};
 const travel=async (label,dest)=>{await speak(label);await stage(dest);};
 const asset=async image=>{const el=page.locator('#backdrop');assert.equal(await el.getAttribute('src'),image);await el.evaluate(i=>i.decode());};
 const enter=async expected=>{await go('index.html');await page.locator('[data-page="journey"]').first().tap();await page.locator('#depart').tap();await stage(expected);};
 const shot=async name=>{if(!offline&&process.env.DONG_92_DIR)await page.screenshot({path:path.join(process.env.DONG_92_DIR,name)});};
 const no=async label=>assert.equal(await point(label).count(),0,label);
 const dismiss=async()=>{if(await menu('關閉').count())await pick('關閉');};
 const battle=()=>page.evaluate(()=>FiveVFiveGame.read().battle);
 const composition=()=>page.evaluate(()=>{const s=FiveVFiveGame.read();return {party:s.party.map(x=>x.name),reserves:Object.keys(s.reserves||{}),formation:s.formation,order:s.formationOrder,slots:s.formationCells};});
 const open=async()=>{await speak('迎追兵');await pick('開始作戰');await page.waitForURL('**/battle.html?campaign=1');await page.waitForFunction(()=>!!window.FiveVFiveGame?.read().battle?.guchengDrums);return battle();};
 const back=async place=>{await page.reload();assert.equal(await page.locator('#returnBattle').textContent(),'返回'+place);await page.locator('#returnBattle').tap();await page.waitForURL(u=>decodeURI(u.pathname).endsWith('/徐州劇情.html'));await stage(place);};
 const resumeIfHidden=async()=>{if(await page.locator('#resume').isVisible())await page.locator('#resume').tap();};
 await go('index.html');
 if(offline){
  await page.evaluate(()=>navigator.serviceWorker.ready);
  await page.waitForFunction(()=>!!navigator.serviceWorker.controller,null,{timeout:65000});await context.setOffline(true);
 }else for(const [newFlags,scene,expected] of [
  [{...flags,guchengLead:{phase:'heard'}},west,west],
  [{...flags,guchengLead:{phase:'heard'},guchengDrums:{drums:3,guanSeen:true}},court,'徐州城'],
  [{...flags,guchengDrums:{drums:3,guanSeen:true}},court,'徐州城'],
  [flags,court,'徐州城']
 ]){
  await seed({scene,storyEvents:newFlags});await enter(expected);await no('城門軍吏');await no('入前庭');await no('第三聲');await no('迎追兵');
 }
 await seed({scene:west,storyEvents:flags});await enter(west);
 const baseline=await composition(),existing=await profile();
 assert.deepEqual(existing.unlocks.story.heroes,['劉備','關羽','張飛']);
 assert.deepEqual(await progress(),{});await no('關羽');await no('第一聲');await no('迎追兵');await no('入前庭');
 await speak('城門軍吏');await finish();assert.equal((await progress()).clerk,true);
 await speak('關羽');await page.locator('#nextLine').tap();await page.reload();await stage(west);
 assert.equal((await progress()).guanSeen,undefined);await resumeIfHidden();await page.locator('#closeTalk').tap();
 await travel('回驛道',road);await travel('往西門',west);await no('第一聲');await speak('關羽');await finish();assert.equal((await progress()).guanSeen,true);
 await no('迎追兵');await speak('第一聲');await dismiss();assert.equal((await progress()).drums,1);
 await no('迎追兵');await no('第三聲');await page.reload();await stage(west);await speak('第二聲');await dismiss();assert.equal((await progress()).drums,2);
 await no('第三聲');await no('入前庭');await speak('看鼓台');await finish();assert.equal((await progress()).drums,2);
 await speak('迎追兵');await pick('稍作整備');assert.equal(await battle(),null);
 let b=await open();assert.equal(b.terrain,'plain');assert.deepEqual(b.enemies.map(x=>[x.name,x.level]),[['追兵盾衛',15],['追兵槍兵',15],['蔡陽',17],['追兵弓兵',14],['追兵後衛',14]]);
 assert.equal(b.noInstantDeath,true);assert.equal(b.returnPage,'徐州劇情.html');assert(b.enemies.every(x=>x.hp===x.max&&x.hp>1));
 const first=b.guchengDrums.runId;
 if(!offline){
  await page.reload();assert.equal((await battle()).id,b.id);
  assert.equal(await page.evaluate(()=>GuchengDrums.settle('fake','victory',999999)),false);
  await page.locator('#retreat').tap();await back(road);
  assert.equal((await progress()).drums,2);assert.equal((await progress()).last.outcome,'retreat');assert.equal((await progress()).reunited,undefined);
  await travel('往西門',west);await no('第三聲');b=await open();assert.notEqual(b.guchengDrums.runId,first);
  assert.equal(await page.evaluate(id=>GuchengDrums.settle(id,'victory',999999),first),false);
  await page.evaluate(()=>{const g=FiveVFiveGame;g.setMode('auto');const s=g.read();s.party.forEach(u=>u.hp=0);localStorage.setItem(g.key,JSON.stringify(s));g.step();});
  await back(road);assert.equal((await progress()).last.outcome,'defeat');assert.equal((await progress()).drums,2);
  await page.evaluate(()=>{const g=FiveVFiveGame,s=g.read();s.party.forEach(u=>u.hp=u.max);localStorage.setItem(g.key,JSON.stringify(s));});
  await travel('往西門',west);b=await open();assert.notEqual(b.guchengDrums.runId,first);
 }
 await shot('城門三聲原生戰-手機驗證.png');
 const won=await page.evaluate(()=>{
  const g=FiveVFiveGame,initial=g.read();g.setMode('charge');let ticks=0;
  while(!g.read().battle.outcome&&ticks++<2000)g.step();
  const next=g.read(),b=next.battle;return {outcome:b.outcome,run:b.guchengDrums.runId,coins:next.coins,reward:b.reward,round:b.round,enemyMax:initial.battle.enemies.map(e=>e.max),loot:b.officerLootNames||[]};
 });
 assert.equal(won.outcome,'victory');assert.equal(won.coins,43210+won.reward.coins);assert(won.reward.xp>0);assert.deepEqual(won.loot,[]);assert(won.enemyMax.every(x=>x>1));
 console.log('native battle '+(offline?'offline':'online')+' enemy HP '+won.enemyMax.join(',')+' round '+won.round+' normal gold/xp '+won.reward.coins+'/'+won.reward.xp);
 await back(west);assert.equal((await progress()).wonRun,won.run);assert.equal((await progress()).drums,2);await no('入前庭');await no('張飛');
 await shot('古城西門外-第三聲-手機驗證.png');await speak('第三聲');await dismiss();await stage(west);assert.equal((await progress()).drums,3);
 assert.equal((await progress()).reunited,undefined);assert.equal((await progress()).listed,undefined);await no('迎追兵');
 await travel('回驛道',road);await travel('往西門',west);await travel('入前庭',court);await asset('古城西門前庭-v1.webp');await shot('古城西門前庭-手機驗證.png');
 assert.equal((await progress()).zhangSeen,undefined);await no('相認');await no('點名');
 await speak('張飛');await finish();assert.equal((await progress()).zhangSeen,true);await no('點名');await travel('返西門外',west);await travel('入前庭',court);
 await speak('相認');await page.locator('#nextLine').tap();await page.reload();await stage(court);assert.equal((await progress()).reunited,undefined);
 await finish();assert.equal((await progress()).reunited,true);assert.equal((await progress()).listed,undefined);await shot('古城西門前庭-點名-手機驗證.png');
 await speak('點名');assert.match(await page.locator('#line').textContent(),/劉備、關羽、張飛/);await finish();await dismiss();await page.reload();await stage(court);
 assert.equal(await page.evaluate(()=>GuchengDrumsUI.completed()),true);
 await speak('點名');assert.match(await page.locator('#line').textContent(),/不再重列/);await finish();
 for(const n of ['進古城內城','趙雲','迎追兵','第四聲'])await no(n);
 await speak('赴汝南');await pick('稍後再去');await stage(court);
 await travel('返西門外',west);await travel('回驛道',road);await travel('回徐州路','徐州方向驛道');await travel('回許都','許都外驛');
 const p=await profile();assert.deepEqual(p.rewards,{...rewards,wallet:{...rewards.wallet,coins:won.coins}});
 assert.deepEqual(p.storyEvents.xuzhouSplit,split);assert.deepEqual(p.storyEvents.guchengLead,{phase:'warned'});
 assert.deepEqual(p.unlocks.story,{heroes:['劉備','關羽','張飛'],letters:[]});assert.deepEqual(p.chests,{story:{trainingXP:120}});
 assert.deepEqual(await composition(),baseline);
 assert.deepEqual(Object.keys(p.storyEvents).sort(),['dongCoalition','dongFinale','dongHulao','dongRelief','dongSishui','existing','guchengDrums','guchengLead','northEscort','northLetter','pingyuanFarewell','xiaopeiStay','xiapiHandover','xiapiWatergate','xuduPassage','xuduPlum','xuzhouEvacuation','xuzhouRelief','xuzhouSeal','xuzhouSplit']);
 assert.equal(await page.evaluate(k=>localStorage.getItem(k),defense),'{"sentinel":"other edition"}');
 assert.equal(await page.evaluate(()=>FiveVFiveGame.worldCurrent()),'徐州');assert.deepEqual(bad,[]);
 await context.close();console.log('PASS '+(offline?'完全斷網':'真首頁 390×844 舊9-1、前置拒絕、退敗重試')+' 舊約→一、二聲→單場原生蔡陽→第三聲不自動進門→實際遇張飛及相認→另行登名；可原路回許都，無9-3、改編、卡或固定獎');
}
(async()=>{let b;try{verifyPack();b=await playwright.chromium.launch(bin?{executablePath:bin,args:['--no-sandbox']}:{channel:'msedge'});await run(b,false);await run(b,true);}finally{await b?.close();server.close();}})().catch(e=>{console.error(e);process.exitCode=1;});
