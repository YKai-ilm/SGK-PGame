'use strict';
const assert=require('node:assert/strict'),crypto=require('node:crypto'),fs=require('node:fs'),path=require('node:path'),os=require('node:os');
let playwright;try{playwright=require('playwright');}catch{const user=path.join(os.homedir(),'.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright');playwright=require(fs.existsSync(user)?user:'/opt/codex/runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright');}
const PORT=process.env.PORT||'42842';process.env.PORT=PORT;
const server=require('./serve.cjs');
const main='sgk-swallow-interface-preview-v1',city='sgk-swallow-xuzhou-story-v1',party='sgk-swallow-party-v1',peach='sgk-swallow-taoyuan-dialogue-v1',defense='three-kingdoms-interface-preview-v1';
const prefix='http://127.0.0.1:'+PORT+'/swallow/';
const bin=process.env.BROWSER_EXECUTABLE;
const hash=b=>crypto.createHash('sha256').update(b).digest('hex');
function verifyPack(){
 const dist=path.resolve(__dirname,'../dist'),game=path.join(dist,'swallow');
 const assets=JSON.parse(fs.readFileSync(path.join(game,'offline-manifest.json'))).assets;
 const scenes={'許都外驛-v1.webp':'c866e45a1dce97a9f27140a93ac5d203cbf45d8329b6656dc0bdb7f166683e77','共用室內場景/驛站-v1.webp':'ca2524df45be7d7b78979f02510b904f5cdab014d05d2f628bb0d170b3f56db8','衣帶出關劇情.js':null};
 for(const [name,expected] of Object.entries(scenes)){
  const data=fs.readFileSync(path.join(game,name)),entry=assets.find(a=>a.file===name);
  assert.equal(entry.bytes,data.length);assert.equal(entry.hash,hash(data));if(expected)assert.equal(entry.hash,expected);
 }
 assert(assets.every(a=>!/^(許都外驛.*\.png|徐州外驛-v1\.)/.test(a.file)));
 const defense=JSON.parse(fs.readFileSync(path.join(dist,'offline-manifest.json'))).assets;
 assert(defense.every(a=>!['許都外驛-v1.webp','衣帶出關劇情.js'].includes(a.file)));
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
 const progress=async()=> (await profile()).storyEvents.xuduPassage;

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
   localStorage.setItem(party,JSON.stringify({version:1,scene:'陳留',world:{current:'徐州'},progress:{routeKnown:true},coins:43210,villageCoinsReceived:43210,items:{protectionSmoke:2,revivalPill:3},party:['劉備','關羽','張飛'].map(name=>({name,hp:150,max:150,attack:80,speed:10,xp:0})),battle:null,formation:'front3'}));
  },{main,city,party,peach,defense,coal,relief,sishui,hulao,rewards,change});

 };
 const gate={lantern:true,prepared:true,checked:true,wonRun:'prior-watergate',last:{runId:'prior-watergate',outcome:'victory'}};
 const court='許都青梅庭',post='許都外驛',room='許都外驛驛舍',road='徐州方向驛道';
 const flags={xiapiWatergate:gate,xiapiHandover:{phase:'closed'},xuduPlum:{phase:'routed'}};
 const travel=async (label,dest)=>{await speak(label);await stage(dest);};
 const asset=async image=>{const el=page.locator('#backdrop');assert.equal(await el.getAttribute('src'),image);await el.evaluate(i=>i.decode());};
 const enter=async expected=>{await go('index.html');await page.locator('[data-page="journey"]').first().tap();await page.locator('#depart').tap();await stage(expected);};
 const shot=async name=>{if(!offline&&process.env.DONG_82_DIR)await page.screenshot({path:path.join(process.env.DONG_82_DIR,name)});};
 const close=()=>page.locator('#closeTalk').tap();
 const dismiss=async()=>{if(await menu('關閉').count())await pick('關閉');};
 const phase=async label=>assert.deepEqual(await progress(),label?{phase:label}:undefined);
 const no=async label=>assert.equal(await point(label).count(),0,label);
 const assertNoNewBattle=async()=>assert.equal(await page.evaluate(()=>FiveVFiveGame.read().battle),null);
 await go('index.html');
 if(offline){
  await page.evaluate(()=>navigator.serviceWorker.ready);
  await page.waitForFunction(()=>!!navigator.serviceWorker.controller,null,{timeout:65000});await context.setOffline(true);
 }else for(const [newFlags,scene,expected] of [
  [{...flags,xuduPlum:{phase:'heard'}},court,court],
  [{...flags,xuduPlum:{phase:'heard'},xuduPassage:{phase:'warned'}},post,'徐州城'],
  [{...flags,xuduPassage:{phase:'heard'}},road,'徐州城'],
  [{...flags,xuduPassage:{phase:'checked'}},road,'徐州城']
 ]){
  await seed({scene,storyEvents:newFlags});await enter(expected);await no('往東廊');await no('問驛卒');
 }
 await seed({scene:court,storyEvents:flags});await enter(court);await phase();
 const existingItems=await page.evaluate(()=>FiveVFiveGame.read().items);
 await speak('點名廊');await finish();await stage(court);await phase();
 await travel('往東廊',post);await asset('許都外驛-v1.webp');await phase('arrived');await no('走驛道');
 await speak('驗文書');await finish();await phase('arrived');await no('走驛道');await shot('許都外驛-手機驗證.png');
 await travel('回庭院',court);await travel('往東廊',post);
 await travel('入驛舍',room);await asset('共用室內場景/驛站-v1.webp');await shot('外驛驛舍-手機驗證.png');
 for(const n of ['驛丞','傳送','購買','走驛道','驗文書'])await no(n);
 await speak('內侍');assert.match(await page.locator('#line').textContent(),/衣中有信/);await page.locator('#nextLine').tap();await page.reload();await stage(room);await phase('arrived');
 if(await page.locator('#resume').isVisible())await page.locator('#resume').tap();await close();await travel('回外驛',post);await phase('arrived');
 await travel('入驛舍',room);await speak('內侍');await finish();await phase('heard');
 await travel('回外驛',post);await no('走驛道');await speak('驗文書');assert.match(await page.locator('#line').textContent(),/通行文書/);
 await page.locator('#nextLine').tap();await page.reload();await stage(post);await phase('heard');
 if(await page.locator('#resume').isVisible())await page.locator('#resume').tap();await close();await travel('回庭院',court);await phase('heard');
 await travel('往東廊',post);await no('走驛道');await speak('驗文書');await finish();await phase('checked');
 await stage(post);await assertNoNewBattle();await shot('外驛驗文後-手機驗證.png');
 await travel('回庭院',court);await travel('往東廊',post);await phase('checked');await travel('走驛道',road);await phase('passed');
 await asset('平原驛道-v1.webp');await shot('徐州方向驛道-手機驗證.png');await no('徐州外驛');
 await travel('回許都',post);await travel('走驛道',road);await speak('問驛卒');assert.match(await page.locator('#line').textContent(),/車冑.*封徐州城門/);
 await page.locator('#nextLine').tap();await page.reload();await stage(road);await phase('passed');await finish();await dismiss();
 await phase('warned');await speak('問驛卒');assert.match(await page.locator('#line').textContent(),/先前已說明/);await finish();
 for(const n of ['徐州外驛','進徐州','車冑','迎敵','許都驛站'])await no(n);
 await assertNoNewBattle();await travel('回許都',post);await travel('入驛舍',room);await speak('內侍');
 assert.match(await page.locator('#line').textContent(),/並未登入公簿/);await finish();await phase('warned');
 await travel('回外驛',post);await speak('驗文書');assert.match(await page.locator('#line').textContent(),/文書已驗/);await finish();
 await travel('回庭院',court);await travel('回官署','許都官署門前');await travel('回城內','許昌城內');await travel('回驛路','赴許都驛路');await travel('回下邳','下邳城外');
 const p=await profile();assert.deepEqual(p.rewards,rewards);assert.deepEqual(p.storyEvents.xiapiWatergate,gate);
 assert.deepEqual(p.storyEvents.xiapiHandover,{phase:'closed'});assert.deepEqual(p.storyEvents.xuduPlum,{phase:'routed'});
 assert.deepEqual(p.unlocks.story,{heroes:['劉備','關羽','張飛'],letters:[]});assert.deepEqual(p.chests,{story:{trainingXP:120}});
 assert.deepEqual(Object.keys(p.storyEvents).sort(),['dongCoalition','dongFinale','dongHulao','dongRelief','dongSishui','existing','northEscort','northLetter','pingyuanFarewell','xiaopeiStay','xiapiHandover','xiapiWatergate','xuduPassage','xuduPlum','xuzhouEvacuation','xuzhouRelief','xuzhouSeal']);
 assert.equal(await page.evaluate(k=>localStorage.getItem(k),defense),'{"sentinel":"other edition"}');
 assert.equal(await page.evaluate(()=>FiveVFiveGame.worldCurrent()),'徐州');assert.deepEqual(await page.evaluate(()=>FiveVFiveGame.read().items),existingItems);
 assert.equal(await page.evaluate(()=>WorldTravel.unlocked('許昌')),false);assert.deepEqual(bad,[]);
 await context.close();console.log('PASS '+(offline?'完全斷網':'真首頁 390×844 舊8-1、前置拒絕、問話中斷／退出／重載')+' 青梅庭東廊→外驛→驛舍密信→另驗原文書→自選出關→驛道問封門→可返原路；無8-3戰、物品、分隊、固定獎或共享直連');
}
(async()=>{let b;try{verifyPack();b=await playwright.chromium.launch(bin?{executablePath:bin,args:['--no-sandbox']}:{channel:'msedge'});await run(b,false);await run(b,true);}finally{await b?.close();server.close();}})().catch(e=>{console.error(e);process.exitCode=1;});
