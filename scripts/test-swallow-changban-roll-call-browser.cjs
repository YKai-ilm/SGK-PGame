'use strict';
const assert=require('node:assert/strict'),crypto=require('node:crypto'),fs=require('node:fs'),path=require('node:path'),os=require('node:os');
let playwright;try{playwright=require('playwright');}catch{const user=path.join(os.homedir(),'.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright');playwright=require(fs.existsSync(user)?user:'/opt/codex/runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright');}
const PORT=process.env.PORT||'43133';process.env.PORT=PORT;
const server=require('./serve.cjs');
const main='sgk-swallow-interface-preview-v1',city='sgk-swallow-xuzhou-story-v1',party='sgk-swallow-party-v1',peach='sgk-swallow-taoyuan-dialogue-v1',defense='three-kingdoms-interface-preview-v1';
const prefix='http://127.0.0.1:'+PORT+'/swallow/';
const bin=process.env.BROWSER_EXECUTABLE;
const D=require('../variants/five-v-five/長坂經典資料.js');
const hash=b=>crypto.createHash('sha256').update(b).digest('hex');
function verifyPack(){
 const dist=path.resolve(__dirname,'../dist'),game=path.join(dist,'swallow'),source=path.join(__dirname,'handbook-world-scenes');
 const assets=JSON.parse(fs.readFileSync(path.join(game,'offline-manifest.json'))).assets;
 const scenes={'長坂橋頭-v1.webp':'changban-bridgehead.webp','橋頭點名劇情.js':null,'長坂經典資料.js':null,'經典事件演出.js':null,'經典事件演出.css':null,...Object.fromEntries(require('./prepare-classic-assets.cjs').names.map(n=>['經典場景/'+n+'.webp',null]))};
 for(const [name,src] of Object.entries(scenes)){
  const data=fs.readFileSync(path.join(game,name)),entry=assets.find(a=>a.file===name);
  assert.equal(entry.bytes,data.length);assert.equal(entry.hash,hash(data));if(src)assert.equal(entry.hash,hash(fs.readFileSync(path.join(source,src))));
 }
 assert.equal(assets.find(a=>a.file==='長坂橋頭-v1.webp').hash,'72e54fa72dbc03678f14493e9dec2da875c765dda53caf0c354cd04eabef4a8c');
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
 let receipts=[];const rec=phase=>({phase,standVersion:1,standReceipts:[...receipts]});
 const progress=async()=> ((await profile()).storyEvents.changbanRollCall||{});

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
 const enter=async expected=>{await go('index.html');await page.locator('[data-page="journey"]').first().tap();await page.locator('#depart').tap();await stage(expected);await page.waitForFunction(()=>!!window.FiveVFiveGame&&!!window.ChangbanRollCallUI);};
 const shot=async name=>{if(!offline&&process.env.DONG_113_DIR)await page.screenshot({path:path.join(process.env.DONG_113_DIR,name)});};
 const no=async label=>assert.equal(await point(label).count(),0,label);
 const dismiss=async()=>{if(await menu('關閉').count())await pick('關閉');};


 const gate='樊城南門外',slope='長坂坡下',rear='坡下後隊',bridge='長坂橋頭';
 const prior={...flags,xinyeRetreat:{arrived:true,briefed:true,prepared:true,wonRun:'old-103',last:{runId:'old-103',outcome:'victory'},escorted:true,reported:true},fanchengEvacuation:{phase:'missing'}};
 const rescued={arrived:true,scattered:true,detour:true,fence:true,checked:true,wonRun:'old-112',last:{runId:'old-112',outcome:'victory'},reached:true};
 const depart=async()=>{await speak('赴長坂橋頭');await pick('確認赴長坂橋頭');await stage(bridge);};
 const continuity=()=>page.evaluate(()=>{const s=FiveVFiveGame.read();return {party:s.party,reserves:s.reserves,support:s.support,formation:s.formation,order:s.formationOrder,slots:s.formationCells,battle:s.battle,coins:s.coins,items:s.items,shop:s.shop,world:FiveVFiveGame.worldCurrent(),zhao:window.SwallowGrowth.storyOnly('趙雲',s)};});
 await go('index.html');
 if(offline){await page.waitForFunction(()=>!!navigator.serviceWorker.controller,null,{timeout:65000});await context.setOffline(true);}
 const guard=async (scene,rescue,expected)=>{await seed({scene,storyEvents:{...prior,changbanRescue:rescue,changbanRollCall:{phase:'heard'}}});await enter(expected);await no('驛使');await no('赴長坂橋頭');};
 await guard(bridge,rescued,'徐州城');
 await guard(bridge,{...rescued,reached:false,childDelivered:true},'徐州城');
 await guard(slope,{...rescued,reached:false},slope);
 await seed({scene:rear,storyEvents:{...prior,changbanRescue:rescued}});await enter(rear);await no('赴長坂橋頭');
 await speak('交接孩子');await page.locator('#nextLine').tap();await page.reload();await stage(rear);await no('赴長坂橋頭');
 await finish();await dismiss();await point('赴長坂橋頭').waitFor();
 // A separate old save which actually finished 11-2 starts with no bridge state.
 await seed({scene:rear,storyEvents:{...prior,changbanRescue:{...rescued,childDelivered:true}}});await enter(rear);
 const game=await continuity(),before=await profile();
 await speak('赴長坂橋頭');await pick('稍後再去');await stage(rear);assert.deepEqual(await progress(),{});
 await depart();await asset('長坂橋頭-v1.webp');await shot('長坂橋頭-初到手機驗證.png');
 await no('劉備');await no('驛使');await no('看木板');
 await speak('橋頭軍士');assert.match(await page.locator('#line').textContent(),/鄉民已出了橋/);
 await page.locator('#nextLine').tap();await page.reload();await stage(bridge);assert.deepEqual(await progress(),rec('arrived'));
 if(await page.locator('#resume').isVisible())await page.locator('#resume').tap();
 await page.locator('#closeTalk').tap();await travel('回後隊',rear);await depart();
 await speak('橋頭軍士');await finish();assert.deepEqual(await progress(),rec('warned'));await no('驛使');
 await speak('看木板');await finish();await stage(bridge);assert.deepEqual(await progress(),rec('warned'));
 await no('劉備');
 for(const step of D.steps){
  await speak(step.label);
  if(step.art){await page.locator('#classicStoryArt').waitFor({state:'visible'});await page.locator('#classicStoryArt img').evaluate(i=>i.decode());const rect=await page.evaluate(()=>({art:document.getElementById('classicStoryArt').getBoundingClientRect().toJSON(),dialogue:document.getElementById('dialogue').getBoundingClientRect().toJSON()}));assert(rect.art.bottom<=rect.dialogue.top);}
  if(step.id==='second'){await page.locator('#nextLine').tap();await page.reload();await stage(bridge);if(await page.locator('#resume').isVisible())await page.locator('#resume').tap();await page.locator('#classicStoryArt').waitFor({state:'visible'});assert.equal((await progress()).standReceipts.length,3);}
  if(step.id==='third'){await page.locator('#nextLine').tap();await page.locator('#nextLine').tap();await page.waitForFunction(()=>document.querySelector('#classicStoryArt img').getAttribute('src').includes('長坂退兵'));await shot('長坂退兵-手機驗證.png');}
  await finish();receipts.push(step.id);assert.deepEqual(await progress(),rec('warned'));await page.locator('#classicStoryArt').waitFor({state:'hidden'});
 }
 await asset(D.broken);
 await speak('劉備');await page.locator('#nextLine').tap();await page.locator('#nextLine').tap();await page.locator('#nextLine').tap();assert.match(await page.locator('#line').textContent(),/失聯.*不能寫成沒救/);await finish();
 assert.deepEqual(await progress(),rec('listed'));await speak('看名冊');assert.match(await page.locator('#line').textContent(),/失聯/);await finish();
 await travel('回後隊',rear);await depart();assert.deepEqual(await progress(),rec('listed'));
 await speak('驛使');assert.match(await page.locator('#line').textContent(),/江夏可收容/);await page.locator('#nextLine').tap();assert.match(await page.locator('#line').textContent(),/魯子敬.*過江/);
 await page.reload();await stage(bridge);await no('赴柴桑');assert.equal(await page.evaluate(()=>ChangbanRollCallUI.completed()),false);
 await finish();await dismiss();assert.equal(await page.evaluate(()=>ChangbanRollCallUI.completed()),true);
 await speak('赴柴桑');await pick('稍後再去');await stage(bridge);assert.equal((await profile()).storyEvents.chaisangCouncil,undefined);
 await shot('長坂橋頭-完成後手機驗證.png');
 for(const n of ['過橋','渡江','赴江夏','江夏','柴桑','張飛','糜夫人','迎敵','領獎'])await no(n);
 await travel('回後隊',rear);await depart();assert.deepEqual(await progress(),rec('heard'));await speak('驛使');await finish();
 await travel('回後隊',rear);await travel('回坡下',slope);await travel('回樊城南門',gate);
 const after=await profile();assert.deepEqual(after.storyEvents,{...before.storyEvents,changbanRollCall:rec('heard')});
 for(const k of ['unlocks','rewards','chests','storyFaction'])assert.deepEqual(after[k],before[k]);
 assert.deepEqual(await continuity(),game);assert.deepEqual(bad,[]);
 assert.equal(await page.evaluate(k=>localStorage.getItem(k),defense),'{"sentinel":"other edition"}');
 for(const oldPhase of ['warned','heard']){
  await seed({scene:bridge,storyEvents:{...prior,changbanRescue:{...rescued,childDelivered:true},changbanRollCall:{phase:oldPhase,legacy:true}}});await enter(bridge);await asset('長坂橋頭-v1.webp');await no('張飛');assert.deepEqual(await progress(),{phase:oldPhase,legacy:true});
  if(oldPhase==='warned'){await speak('劉備');await finish();assert.deepEqual(await progress(),{phase:'listed',legacy:true});}
 }
 assert.deepEqual(bad,[]);await context.close();console.log('PASS '+(offline?'SW完全斷網':'真首頁390×844觸控')+'：未交接不開橋／舊檔可暫緩／軍士→佯伏／三喝／斷橋→失聯名冊→口信；舊檔延續／可回樊城／無渡橋、戰鬥、獎、新章和人物異動。');
}
(async()=>{try{verifyPack();for(const offline of [false,true]){const b=await playwright.chromium.launch(bin?{executablePath:bin,args:['--no-sandbox']}:{channel:'msedge'});try{await run(b,offline);}finally{await b.close();}}}finally{server.close();}})().catch(e=>{console.error(e);process.exitCode=1;});
