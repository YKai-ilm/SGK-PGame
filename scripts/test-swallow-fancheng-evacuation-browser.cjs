'use strict';
const assert=require('node:assert/strict'),crypto=require('node:crypto'),fs=require('node:fs'),path=require('node:path'),os=require('node:os');
let playwright;try{playwright=require('playwright');}catch{const user=path.join(os.homedir(),'.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright');playwright=require(fs.existsSync(user)?user:'/opt/codex/runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright');}
const PORT=process.env.PORT||'43111';process.env.PORT=PORT;
const server=require('./serve.cjs');
const main='sgk-swallow-interface-preview-v1',city='sgk-swallow-xuzhou-story-v1',party='sgk-swallow-party-v1',peach='sgk-swallow-taoyuan-dialogue-v1',defense='three-kingdoms-interface-preview-v1';
const prefix='http://127.0.0.1:'+PORT+'/swallow/';
const bin=process.env.BROWSER_EXECUTABLE;
const hash=b=>crypto.createHash('sha256').update(b).digest('hex');
function verifyPack(){
 const dist=path.resolve(__dirname,'../dist'),game=path.join(dist,'swallow'),source=path.join(__dirname,'handbook-world-scenes');
 const assets=JSON.parse(fs.readFileSync(path.join(game,'offline-manifest.json'))).assets;
 const scenes={'樊城南門外-v1.webp':'fancheng-south-gate.webp','樊城改旗劇情.js':null};
 for(const [name,src] of Object.entries(scenes)){
  const data=fs.readFileSync(path.join(game,name)),entry=assets.find(a=>a.file===name);
  assert.equal(entry.bytes,data.length);assert.equal(entry.hash,hash(data));if(src)assert.equal(entry.hash,hash(fs.readFileSync(path.join(source,src))));
 }
 assert.equal(assets.find(a=>a.file==='樊城南門外-v1.webp').hash,'ecfba402420478c6797d88eedd34ae6981adf1670fa179faa2abe99c48485047');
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
 const progress=async()=> ((await profile()).storyEvents.fanchengEvacuation||{});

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
 const enter=async expected=>{await go('index.html');await page.locator('[data-page="journey"]').first().tap();await page.locator('#depart').tap();await stage(expected);await page.waitForFunction(()=>!!window.FiveVFiveGame&&!!window.FanchengEvacuationUI);};
 const shot=async name=>{if(!offline&&process.env.DONG_111_DIR)await page.screenshot({path:path.join(process.env.DONG_111_DIR,name)});};
 const no=async label=>assert.equal(await point(label).count(),0,label);
 const dismiss=async()=>{if(await menu('關閉').count())await pick('關閉');};

 const gate='樊城南門外',retreat={arrived:true,briefed:true,prepared:true,wonRun:'old-103',last:{runId:'old-103',outcome:'victory'},escorted:true};
 const depart=async()=>{await speak('赴樊城南門');await pick('確認赴樊城南門');await stage(gate);};
 const continuity=()=>page.evaluate(()=>{const s=FiveVFiveGame.read();return {party:s.party,reserves:s.reserves,formation:s.formation,order:s.formationOrder,slots:s.formationCells,battle:s.battle,coins:s.coins,world:FiveVFiveGame.worldCurrent(),zhao:window.SwallowGrowth.storyOnly('趙雲',s)};});
 await go('index.html');
 if(offline){
  await page.waitForFunction(()=>!!navigator.serviceWorker.controller,null,{timeout:65000});await context.setOffline(true);
 }
 await seed({scene:gate,storyEvents:{...flags,xinyeRetreat:retreat,fanchengEvacuation:{phase:'missing'}}});await enter('徐州城');await no('軍士');await no('赴樊城南門');
 await seed({scene:gate,storyEvents:{...flags,xinyeRetreat:{...retreat,reported:true}}});await enter('徐州城');await no('軍士');
 await seed({scene:rally,storyEvents:{...flags,xinyeRetreat:retreat}});await enter(rally);await no('赴樊城南門');
 await speak('斥候');await page.locator('#nextLine').tap();await page.reload();await stage(rally);await no('赴樊城南門');
 await finish();await dismiss();await point('赴樊城南門').waitFor({state:'visible'});assert.deepEqual(await progress(),{});
 // An independent old 10-3 completed save starts without any 11-1 state and can defer.
 await seed({scene:rally,storyEvents:{...flags,xinyeRetreat:{...retreat,reported:true}}});await enter(rally);
 const stable=await continuity(),before=await profile();
 await speak('赴樊城南門');await pick('稍後再去');await stage(rally);assert.deepEqual(await progress(),{});
 await depart();await asset('樊城南門外-v1.webp');await shot('樊城南門外-手機驗證.png');
 assert.deepEqual(await progress(),{phase:'arrived'});await no('劉備');await no('軍士');
 for(const name of ['看閉門與城旗','看河岸']){await speak(name);await finish();await stage(gate);assert.deepEqual(await progress(),{phase:'arrived'});}
 await speak('斥候');assert.match(await page.locator('#line').textContent(),/城頭的旗/);await page.locator('#nextLine').tap();await page.reload();await stage(gate);assert.deepEqual(await progress(),{phase:'arrived'});
 if(await page.locator('#resume').isVisible())await page.locator('#resume').tap();
 await page.locator('#closeTalk').tap();await travel('回收隊處',rally);await depart();await no('劉備');
 await speak('斥候');await finish();assert.deepEqual(await progress(),{phase:'flagged'});await no('軍士');
 await speak('劉備');assert.match(await page.locator('#line').textContent(),/河邊/);await finish();assert.deepEqual(await progress(),{phase:'listed'});
 await speak('軍士');assert.match(await page.locator('#line').textContent(),/糜夫人.*車/);await page.locator('#nextLine').tap();assert.match(await page.locator('#line').textContent(),/坡上.*旗標/);await page.reload();await stage(gate);
 assert.deepEqual(await progress(),{phase:'listed'});await no('赴長坂坡下');assert.equal(await page.evaluate(()=>FanchengEvacuationUI.completed()),false);
 await finish();await dismiss();assert.deepEqual(await progress(),{phase:'missing'});
 await speak('赴長坂坡下');await pick('稍後再去');await stage(gate);assert.equal((await profile()).storyEvents.changbanRescue,undefined);
 await page.reload();await stage(gate);assert.equal(await page.evaluate(()=>FanchengEvacuationUI.completed()),true);
 for(const name of ['進樊城','過河','去長坂','赴長坂','趙雲','糜夫人','阿斗','迎敵'])await no(name);
 await speak('軍士');assert.match(await page.locator('#line').textContent(),/人的下落尚未查明/);await finish();
 await travel('回收隊處',rally);await depart();assert.deepEqual(await progress(),{phase:'missing'});await shot('樊城南門外-完成後手機驗證.png');
 await travel('回收隊處',rally);await travel('回南道',front);await travel('回鄉路',road);await travel('回汝南','汝南營地');
 const after=await profile(),expected={...before.storyEvents,fanchengEvacuation:{phase:'missing'}};
 assert.deepEqual(after.storyEvents,expected);for(const k of ['unlocks','rewards','chests','storyFaction'])assert.deepEqual(after[k],before[k]);
 assert.deepEqual(await continuity(),stable);assert.deepEqual(bad,[]);
 assert.equal(await page.evaluate(k=>localStorage.getItem(k),defense),'{"sentinel":"other edition"}');
 await context.close();console.log('PASS '+(offline?'完全斷網 SW':'真首頁手機390×844觸控')+'：未報不開／舊檔自選／斥候→劉備分冊→軍士缺車線索／可重載可回汝南／無過河進城、長坂、卡、戰鬥或固定獎。');
}
(async()=>{try{verifyPack();for(const offline of [false,true]){const b=await playwright.chromium.launch(bin?{executablePath:bin,args:['--no-sandbox']}:{channel:'msedge'});try{await run(b,offline);}finally{await b.close();}}}finally{server.close();}})().catch(e=>{console.error(e);process.exitCode=1;});
