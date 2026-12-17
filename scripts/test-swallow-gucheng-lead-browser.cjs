'use strict';
const assert=require('node:assert/strict'),crypto=require('node:crypto'),fs=require('node:fs'),path=require('node:path'),os=require('node:os');
let playwright;try{playwright=require('playwright');}catch{const user=path.join(os.homedir(),'.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright');playwright=require(fs.existsSync(user)?user:'/opt/codex/runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright');}
const PORT=process.env.PORT||'42911';process.env.PORT=PORT;
const server=require('./serve.cjs');
const main='sgk-swallow-interface-preview-v1',city='sgk-swallow-xuzhou-story-v1',party='sgk-swallow-party-v1',peach='sgk-swallow-taoyuan-dialogue-v1',defense='three-kingdoms-interface-preview-v1';
const prefix='http://127.0.0.1:'+PORT+'/swallow/';
const bin=process.env.BROWSER_EXECUTABLE;
const hash=b=>crypto.createHash('sha256').update(b).digest('hex');
function verifyPack(){
 const dist=path.resolve(__dirname,'../dist'),game=path.join(dist,'swallow');
 const assets=JSON.parse(fs.readFileSync(path.join(game,'offline-manifest.json'))).assets;
 const scenes={'古城驛道-v1.webp':'43ed894d1c5c0e96779b0f54ba8418f35a81cb67bf9f00c78867e99b6d51812b','古城西門外-v1.webp':'94008db988971fbae1478f53aa8d641f4306cdeb513e49fb62bc250162ecee2a','前路有故人劇情.js':null};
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
 const progress=async()=> (await profile()).storyEvents.guchengLead;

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
 const split={arrived:true,briefed:true,wonRun:'prior-split',last:{runId:'prior-split',outcome:'victory'},routed:true};
 const prior='徐州方向驛道',road='古城驛道',west='古城西門外';
 const flags={xiapiWatergate:gate,xiapiHandover:{phase:'closed'},xuduPlum:{phase:'routed'},xuduPassage:{phase:'warned'},xuzhouSplit:split};
 const travel=async (label,dest)=>{await speak(label);await stage(dest);};
 const asset=async image=>{const el=page.locator('#backdrop');assert.equal(await el.getAttribute('src'),image);await el.evaluate(i=>i.decode());};
 const enter=async expected=>{await go('index.html');await page.locator('[data-page="journey"]').first().tap();await page.locator('#depart').tap();await stage(expected);};
 const shot=async name=>{if(!offline&&process.env.DONG_91_DIR)await page.screenshot({path:path.join(process.env.DONG_91_DIR,name)});};
 const no=async label=>assert.equal(await point(label).count(),0,label);
 const close=()=>page.locator('#closeTalk').tap();
 const dismiss=async()=>{if(await menu('關閉').count())await pick('關閉');};
 const phase=async label=>assert.deepEqual(await progress(),label?{phase:label}:undefined);
 const composition=()=>page.evaluate(()=>{const s=FiveVFiveGame.read();return {party:s.party.map(x=>x.name),reserves:Object.keys(s.reserves||{}),formation:s.formation,order:s.formationOrder,battle:s.battle,items:s.items};});
 await go('index.html');
 if(offline){
  await page.evaluate(()=>navigator.serviceWorker.ready);
  await page.waitForFunction(()=>!!navigator.serviceWorker.controller,null,{timeout:65000});await context.setOffline(true);
 }else for(const [newFlags,scene,expected] of [
  [{...flags,xuzhouSplit:{...split,routed:false}},prior,prior],
  [{...flags,xuzhouSplit:{...split,routed:false},guchengLead:{phase:'warned'}},road,'徐州城'],
  [{...flags,guchengLead:{phase:'departed'}},west,'徐州城'],
  [flags,road,'徐州城']
 ]){
  await seed({scene,storyEvents:newFlags});await enter(expected);await no('古城去向');await no('守卒');await no('往西門');
 }
 await seed({scene:prior,storyEvents:flags});await enter(prior);
 const baseline=await composition();await phase();
 await speak('古城去向');await pick('稍後再去');await stage(prior);await phase();
 await speak('古城去向');await pick('確認赴古城');await stage(road);await phase('departed');
 await asset('古城驛道-v1.webp');await shot('古城驛道-手機驗證.png');await no('往西門');
 await speak('驛卒');assert.match(await page.locator('#line').textContent(),/不報姓名.*鼓是否還響/);
 await page.locator('#nextLine').tap();await page.reload();await stage(road);await phase('departed');
 if(await page.locator('#resume').isVisible())await page.locator('#resume').tap();await close();await travel('回徐州路',prior);
 await speak('古城去向');await pick('確認赴古城');await stage(road);await no('往西門');
 await speak('驛卒');await finish();await phase('heard');await shot('古城驛道-西門方向-手機驗證.png');
 await travel('往西門',west);await asset('古城西門外-v1.webp');await shot('古城西門外-手機驗證.png');
 await speak('傷者棚');await finish();await speak('看鼓台');assert.match(await page.locator('#line').textContent(),/不自行敲鼓/);await finish();await phase('heard');
 for(const n of ['入古城','進城','關羽','張飛','蔡陽','三鼓','迎敵'])await no(n);
 await speak('守卒');assert.match(await page.locator('#line').textContent(),/追兵.*別先放箭/);
 await page.locator('#nextLine').tap();await page.reload();await stage(west);await phase('heard');
 if(await page.locator('#resume').isVisible())await page.locator('#resume').tap();await close();
 await travel('回驛道',road);await travel('往西門',west);await phase('heard');
 await speak('守卒');await finish();await dismiss();await phase('warned');await page.reload();await stage(west);
 assert.equal(await page.evaluate(()=>GuchengLeadUI.completed()),true);
 await speak('守卒');assert.match(await page.locator('#line').textContent(),/還不能進城/);await finish();await phase('warned');
 for(const n of ['入古城','進城','關羽','張飛','蔡陽','三鼓','迎敵'])await no(n);
 await travel('回驛道',road);await travel('回徐州路',prior);await travel('回許都','許都外驛');
 const p=await profile();assert.deepEqual(p.rewards,rewards);assert.deepEqual(p.storyEvents.xuzhouSplit,split);
 assert.deepEqual(p.storyEvents.xuduPassage,{phase:'warned'});assert.deepEqual(p.storyEvents.xiapiHandover,{phase:'closed'});
 assert.deepEqual(p.unlocks.story,{heroes:['劉備','關羽','張飛'],letters:[]});assert.deepEqual(p.chests,{story:{trainingXP:120}});
 assert.deepEqual(await composition(),baseline);
 assert.deepEqual(Object.keys(p.storyEvents).sort(),['dongCoalition','dongFinale','dongHulao','dongRelief','dongSishui','existing','guchengLead','northEscort','northLetter','pingyuanFarewell','xiaopeiStay','xiapiHandover','xiapiWatergate','xuduPassage','xuduPlum','xuzhouEvacuation','xuzhouRelief','xuzhouSeal','xuzhouSplit']);
 assert.equal(await page.evaluate(k=>localStorage.getItem(k),defense),'{"sentinel":"other edition"}');
 assert.equal(await page.evaluate(()=>FiveVFiveGame.worldCurrent()),'徐州');assert.deepEqual(bad,[]);
 await context.close();console.log('PASS '+(offline?'完全斷網':'真首頁 390×844 舊8-3、未撤前置拒絕、暫緩、兩段中斷／退出／重載')+' 古城驛道先問匿名故人→自選西門外聽守卒勿先放箭→可回許都，不進城/打戰/敲鼓/關張相認/改編制/開9-2');
}
(async()=>{let b;try{verifyPack();b=await playwright.chromium.launch(bin?{executablePath:bin,args:['--no-sandbox']}:{channel:'msedge'});await run(b,false);await run(b,true);}finally{await b?.close();server.close();}})().catch(e=>{console.error(e);process.exitCode=1;});
