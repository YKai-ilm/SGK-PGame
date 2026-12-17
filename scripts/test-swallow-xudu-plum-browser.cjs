'use strict';
const assert=require('node:assert/strict'),crypto=require('node:crypto'),fs=require('node:fs'),path=require('node:path'),os=require('node:os');
let playwright;try{playwright=require('playwright');}catch{const user=path.join(os.homedir(),'.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright');playwright=require(fs.existsSync(user)?user:'/opt/codex/runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright');}
const PORT=process.env.PORT||'42841';process.env.PORT=PORT;
const server=require('./serve.cjs');
const main='sgk-swallow-interface-preview-v1',city='sgk-swallow-xuzhou-story-v1',party='sgk-swallow-party-v1',peach='sgk-swallow-taoyuan-dialogue-v1',defense='three-kingdoms-interface-preview-v1';
const prefix='http://127.0.0.1:'+PORT+'/swallow/';
const bin=process.env.BROWSER_EXECUTABLE;
const hash=b=>crypto.createHash('sha256').update(b).digest('hex');
function verifyPack(){
 const game=path.resolve(__dirname,'../dist/swallow'),m=JSON.parse(fs.readFileSync(path.join(game,'offline-manifest.json'))).assets;
 const scenes={'許昌城內-v1.webp':'42672ec2d6b83aa742ce9cc1fbe57046a0f772b5bd05bc169796ae0dce2ef238','許都青梅庭-v1.webp':'b03bd368dfcd7cf36ca6489478999735887e33ddfab3ee320f0478365a230716','許都官署門前-v1.webp':'5bd03bf1fd0ef99b9835d17491e7e9615d8b0f805b0d3269cdfe44da7989b714','青梅聞雷劇情.js':null,'共用室內場景/武器店-v1.webp':null,'共用室內場景/防具店-v1.webp':null,'共用室內場景/道具店-v1.webp':null};
 for(const [name,expected] of Object.entries(scenes)){
  const data=fs.readFileSync(path.join(game,name)),entry=m.find(a=>a.file===name);
  assert.equal(entry.bytes,data.length);assert.equal(entry.hash,hash(data));if(expected)assert.equal(entry.hash,expected);
 }
 assert(m.every(a=>!/(許都|許昌).*\.png$/.test(a.file)));
 const defense=JSON.parse(fs.readFileSync(path.resolve(__dirname,'../dist/offline-manifest.json'))).assets;
 assert(defense.every(a=>a.file.startsWith('共用室內場景/')||!Object.hasOwn(scenes,a.file)));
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
 const progress=async()=> (await profile()).storyEvents.xuduPlum;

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






 const gate={lantern:true,prepared:true,checked:true,wonRun:'old-win-72',last:{runId:'old-win-72',outcome:'victory'}};
 const outer='下邳城外',road='赴許都驛路',town='許昌城內',office='許都官署門前',court='許都青梅庭';
 const travel=async (label,dest)=>{await speak(label);await stage(dest);};
 const asset=async image=>{const el=page.locator('#backdrop');assert.equal(await el.getAttribute('src'),image);await el.evaluate(i=>i.decode());};
 const enter=async expected=>{await go('index.html');await page.locator('[data-page="journey"]').first().tap();await page.locator('#depart').tap();await stage(expected);};
 const shot=async name=>{if(!offline&&process.env.DONG_81_DIR)await page.screenshot({path:path.join(process.env.DONG_81_DIR,name)});};
 const dismiss=async()=>{if(await menu('關閉').count())await pick('關閉');};
 await go('index.html');
 if(offline){
  await page.evaluate(()=>navigator.serviceWorker.ready);
  await page.waitForFunction(()=>!!navigator.serviceWorker.controller,null,{timeout:65000});await context.setOffline(true);
 }else{
  for(const [flags,scene,expected] of [
   [{xiapiWatergate:gate},outer,outer],
   [{xiapiWatergate:gate,xiapiHandover:{phase:'heard'}},outer,outer],
   [{xiapiWatergate:{...gate,checked:false},xiapiHandover:{phase:'closed'}},outer,outer],
   [{xiapiWatergate:gate,xiapiHandover:{phase:'closed'}},court,'徐州城']
  ]){
   await seed({scene,storyEvents:flags});await enter(expected);
   assert.equal(await point('赴許都').count(),+(expected===outer&&flags.xiapiHandover?.phase==='closed'&&flags.xiapiWatergate.checked));
   assert.equal(await point('曹操').count(),0);assert.equal(await progress(),undefined);
  }
 }
 await seed({scene:'白門樓',storyEvents:{xiapiWatergate:gate,xiapiHandover:{phase:'closed'}}});await enter('白門樓');
 assert.equal(await point('赴許都').count(),0);await travel('回城內','下邳城內');await travel('回城外',outer);
 await page.reload();await stage(outer);assert.equal(await progress(),undefined);
 await speak('赴許都');await pick('稍後再去');await stage(outer);assert.equal(await progress(),undefined);
 await speak('赴許都');await pick('確認赴許都');await stage(road);await asset('平原驛道-v1.webp');
 await travel('回下邳',outer);await speak('赴許都');await pick('確認赴許都');await stage(road);
 await travel('入許昌',town);await asset('許昌城內-v1.webp');await shot('許昌城內-手機驗證.png');
 await speak('市井');assert.match(await page.locator('#line').textContent(),/許昌.*許都/);await finish();
 for(const n of ['驛站','許都外驛','赴徐州'])assert.equal(await point(n).count(),0);
 const walletBefore=await page.evaluate(()=>FiveVFiveGame.read().coins);
 await page.evaluate(()=>{
  const g=FiveVFiveGame,s=g.read();s.equipmentImported=true;
  s.items.xuduTestQuestItem=1;s.equipment??={};s.equipment.story??={items:[],loadouts:{}};
  s.equipment.story.items.push({id:'town-shop-kept-xudu',name:'鐵劍',slot:'weapon',weaponType:'sword'});
  s.equipment.story.loadouts.劉備={...s.equipment.story.loadouts.劉備,weapon:'town-shop-kept-xudu'};
  localStorage.setItem(g.key,JSON.stringify(s));
 });
 for(const [shop,npc] of [['武器店','鐵匠'],['防具店','甲匠'],['道具店','雜貨掌櫃']]){
  const exact=n=>page.locator('#menu[open] #menuButtons').getByRole('button',{name:n,exact:true});
  await travel(shop,'許昌・'+shop);await asset('共用室內場景/'+shop+'-v1.webp');
  await speak(npc);assert.equal(await page.locator('#dialogue').isVisible(),true);
  assert.equal(await page.locator('#menu[open]').count(),0);await finish();
  assert.equal(await page.locator('#menuTitle').textContent(),shop);await absent('查看服務');
  if(shop==='武器店'){
   await pick('出售物品');await absent('鐵劍');await pick('返回武器店');
   await exact('劍').tap();await pick('鐵劍');await pick('購買1件');
   await pick('返回武器分類');await pick('出售物品');await pick('鐵劍');
   await pick('確認出售 1 件');assert.match(await page.locator('#menuText').textContent(),/收到 210 金幣/);
   await pick('返回武器店');
  }else if(shop==='防具店'){
   await pick('硬皮甲');await pick('購買1件');
   await pick('出售物品');await pick('硬皮甲');await pick('確認出售 1 件');
   assert.match(await page.locator('#menuText').textContent(),/收到 200 金幣/);await pick('返回防具店');
  }else{
   await pick('赤心丹');assert.match(await page.locator('#menuText').textContent(),/100點.*15%/);
   await pick('購買1個');await pick('出售物品');await absent('xuduTestQuestItem');
   await pick('赤心丹');await pick('確認出售 1 件');
   assert.match(await page.locator('#menuText').textContent(),/收到 5 金幣/);await pick('返回道具店');
  }
  await exact('離開').tap();await travel('回許昌城內',town);
 }
 await page.reload();await stage(town);assert.deepEqual(await progress(),{phase:'departed'});
 const traded=await page.evaluate(()=>{
  const s=FiveVFiveGame.read(),b=s.equipment.story;
  return [s.coins,s.items.xuduTestQuestItem,b.loadouts.劉備.weapon,b.items.filter(i=>i.name==='鐵劍').map(i=>i.id),b.items.some(i=>i.name==='硬皮甲')];
 });
 assert.deepEqual(traded,[walletBefore-435,1,'town-shop-kept-xudu',['town-shop-kept-xudu'],false]);

 await travel('去官署',office);await asset('許都官署門前-v1.webp');await shot('許都官署-手機驗證.png');
 await travel('回城內',town);await travel('去官署',office);
 await travel('入青梅庭',court);await asset('許都青梅庭-v1.webp');await shot('許都青梅庭-手機驗證.png');
 assert.equal(await point('內侍').count(),0);assert.equal(await point('往東廊').count(),0);
 await speak('點名廊');await finish();assert.deepEqual(await progress(),{phase:'departed'});
 await speak('曹操');await page.locator('#nextLine').tap();await page.reload();await stage(court);
 assert.deepEqual(await progress(),{phase:'departed'});await finish();assert.deepEqual(await progress(),{phase:'heard'});
 await travel('回官署',office);await travel('入青梅庭',court);
 assert.equal(await point('往東廊').count(),0);await shot('青梅庭內侍-手機驗證.png');
 await speak('內侍');await page.locator('#nextLine').tap();await page.reload();await stage(court);
 assert.deepEqual(await progress(),{phase:'heard'});await finish();await dismiss();
 assert.deepEqual(await progress(),{phase:'routed'});assert.equal(await page.evaluate(()=>XuduPlumUI.completed()),true);
 assert.equal(await point('內侍').count(),0);await shot('東廊-手機驗證.png');
 assert.equal(await point('往東廊').count(),1);await stage(court);
 await speak('曹操');assert.match(await page.locator('#line').textContent(),/不再重問/);await finish();
 await travel('回官署',office);await travel('回城內',town);await travel('回驛路',road);await travel('回下邳',outer);
 await speak('赴許都');await pick('確認赴許都');await stage(road);assert.deepEqual(await progress(),{phase:'routed'});
 const p=await profile();assert.deepEqual(p.rewards,rewards);assert.deepEqual(p.storyEvents.xiapiWatergate,gate);
 assert.deepEqual(p.storyEvents.xiapiHandover,{phase:'closed'});assert.deepEqual(p.unlocks.story.heroes,['劉備','關羽','張飛']);
 assert.deepEqual(p.chests,{story:{trainingXP:120}});
 assert.deepEqual(Object.keys(p.storyEvents).sort(),['dongCoalition','dongFinale','dongHulao','dongRelief','dongSishui','existing','northEscort','northLetter','pingyuanFarewell','xiaopeiStay','xiapiHandover','xiapiWatergate','xuduPlum','xuzhouEvacuation','xuzhouRelief','xuzhouSeal']);
 assert.equal(await page.evaluate(k=>localStorage.getItem(k),defense),'{"sentinel":"other edition"}');
 assert.equal(await page.evaluate(()=>FiveVFiveGame.worldCurrent()),'徐州');assert.equal(await page.evaluate(()=>FiveVFiveGame.read().battle),null);
 assert.equal(await page.evaluate(()=>WorldTravel.unlocked('許昌')),false);assert.deepEqual(bad,[]);
 await context.close();console.log('PASS '+(offline?'完全斷網':'真首頁 390×844 觸控 舊7-3存檔、暫緩／未交接或直接落點皆拒絕')+' 下邳城外→驛路→許昌城內→官署→青梅庭兩段→可自行走東廊／返原路；許昌三店共用買賣、原城返回且舊進度不改；無衣帶信、戰、獎或共享直連');
}
(async()=>{let b;try{verifyPack();b=await playwright.chromium.launch(bin?{executablePath:bin,args:['--no-sandbox']}:{channel:'msedge'});await run(b,false);await run(b,true);}finally{await b?.close();server.close();}})().catch(e=>{console.error(e);process.exitCode=1;});
