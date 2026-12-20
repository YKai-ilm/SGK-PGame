'use strict';
const assert=require('node:assert/strict'),crypto=require('node:crypto'),fs=require('node:fs'),path=require('node:path'),os=require('node:os');
let playwright;try{playwright=require('playwright');}catch{const user=path.join(os.homedir(),'.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright');playwright=require(fs.existsSync(user)?user:'/opt/codex/runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright');}
const PORT=process.env.PORT||'43283';process.env.PORT=PORT;
const server=require('./serve.cjs');
const main='sgk-swallow-interface-preview-v1',city='sgk-swallow-xuzhou-story-v1',party='sgk-swallow-party-v1',peach='sgk-swallow-taoyuan-dialogue-v1',defense='three-kingdoms-interface-preview-v1';
const prefix='http://127.0.0.1:'+PORT+'/swallow/';
const bin=process.env.BROWSER_EXECUTABLE;
const hash=b=>crypto.createHash('sha256').update(b).digest('hex');
function verifyPack(){
 const dist=path.resolve(__dirname,'../dist'),game=path.join(dist,'swallow'),source=path.join(__dirname,'handbook-world-scenes');
 const assets=JSON.parse(fs.readFileSync(path.join(game,'offline-manifest.json'))).assets;
 const scenes={'漢中陽平谷口-v1.webp':'yangping-valley.webp','陽平守糧劇情.js':null};
 for(const [name,src] of Object.entries(scenes)){
  const data=fs.readFileSync(path.join(game,name)),entry=assets.find(a=>a.file===name);
  assert.equal(entry.bytes,data.length);assert.equal(entry.hash,hash(data));if(src)assert.equal(entry.hash,hash(fs.readFileSync(path.join(source,src))));
 }
 assert.equal(assets.find(a=>a.file==='漢中陽平谷口-v1.webp').hash,'8f38a978fb48d32dcad4d592b1a692e784fb979de1cab40a714c2d3f7ba4a71a');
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
 const progress=async()=> ((await profile()).storyEvents.yangpingFreight||{});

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
   const names=change.size===5?['劉備','關羽','張飛','糜竺','糜芳']:change.size===4?['劉備','關羽','張飛','糜竺']:['劉備','關羽','張飛'];
   localStorage.setItem(party,JSON.stringify({version:1,scene:'陳留',world:{current:'徐州'},progress:{routeKnown:true},coins:43210,villageCoinsReceived:43210,combatSuppliesV2:change.weak||undefined,items:change.weak?{}:{protectionSmoke:2,revivalPill:3},party:names.map((name,i)=>({name,hp:change.weak?(i===0?1:0):150,max:150,attack:80,speed:10,xp:0})),officers:Object.fromEntries(names.map(name=>[name,{level:change.weak?1:13,stars:1,xp:0}])),battle:null,formation:'free',formationOrder:names.map((_,i)=>i)}));
  },{main,city,party,peach,defense,coal,relief,sishui,hulao,rewards,change});

 };
 const water={lantern:true,prepared:true,checked:true,wonRun:'prior-watergate',last:{runId:'prior-watergate',outcome:'victory'}};
 const split={arrived:true,briefed:true,wonRun:'prior-split',last:{runId:'prior-split',outcome:'victory'},routed:true};
 const drums={clerk:true,guanSeen:true,drums:3,wonRun:'prior-drums',last:{runId:'prior-drums',outcome:'victory'},zhangSeen:true,reunited:true,listed:true};
 const road='新野鄉路',xinyeFront='新野南道',rally='南道外・收隊處';
 const flags={xiapiWatergate:water,xiapiHandover:{phase:'closed'},xuduPlum:{phase:'routed'},xuduPassage:{phase:'warned'},xuzhouSplit:split,guchengLead:{phase:'warned'},guchengDrums:drums,runanSupport:{phase:'heard'},xinyeRelief:{phase:'heard'},longzhongVisits:{phase:'promised'}};
 const travel=async (label,dest)=>{await speak(label);await stage(dest);};
 const asset=async image=>{const el=page.locator('#backdrop');assert.equal(await el.getAttribute('src'),image);await el.evaluate(i=>i.decode());};
 const enter=async expected=>{await go('index.html');await page.locator('[data-page="journey"]').first().tap();await page.locator('#depart').tap();await stage(expected);await page.waitForFunction(()=>!!window.FiveVFiveGame&&!!window.YangpingFreightUI);};
 const shot=async name=>{if(!offline&&process.env.YANGPING_EVIDENCE)await page.screenshot({path:path.join(process.env.YANGPING_EVIDENCE,name)});};
 const no=async label=>assert.equal(await point(label).count(),0,label);
 const dismiss=async()=>{if(await menu('關閉').count())await pick('關閉');};











 const jiameng='葭萌關道',mountain='雒城山徑';
 const consent={arrived:true,briefed:true,terms:true,prepared:true,wonRun:'old-133',last:{runId:'old-133',outcome:'victory'},huangAgreed:true,weiAgreed:true,closed:true};
 const prior={...flags,xinyeRetreat:{arrived:true,briefed:true,prepared:true,wonRun:'old-103',last:{runId:'old-103',outcome:'victory'},escorted:true,reported:true},fanchengEvacuation:{phase:'missing'},changbanRescue:{arrived:true,scattered:true,detour:true,fence:true,checked:true,wonRun:'old-112',last:{runId:'old-112',outcome:'victory'},reached:true,childDelivered:true},changbanRollCall:{phase:'heard'},chaisangCouncil:{phase:'ready'},redCliffsEscort:{arrived:true,briefed:true,prepared:true,wonRun:'old-122',last:{runId:'old-122',outcome:'victory'},checked:true,reported:true},huarongRelief:{phase:'closed'},jianglingCouncil:{phase:'filed',readReplies:{武陵:true,長沙:true,桂陽:true,零陵:true}},southernValley:{arrived:true,briefed:true,noticeArranged:true,noticeDelivered:true,guardChecked:true,wonRun:'old-132',last:{runId:'old-132',outcome:'victory'},grainReturned:true,ferryLedgerRecorded:true,reported:true}};

 const ready={...prior,changshaNegotiation:consent,guiyangSettlement:{phase:'filed'}};

 const sealed={...ready,jiangkouAlliance:{phase:'sealed'}}, closed={...ready,jiangkouAlliance:{phase:'recorded'}};

 const pre={...closed,fuchengGarrison:{phase:'accepted'}};

 const supplyWin={arrived:true,briefed:true,warned:true,guardChecked:true,wonRun:'old-142',last:{runId:'old-142',outcome:'victory'},folkChecked:true,crossingReported:true};
 const storyEvents={...pre,jiamengRelief:{...supplyWin,closed:true}};
 const tent='雒城軍帳',front='成都城郊',run='old-143',eastRun='old-151',size=offline?5:4;
 const confirmed={arrived:true,briefed:true,guardChecked:true,wonRun:run,last:{runId:run,outcome:'victory'},medicBriefed:true,fate:'recovering',fateRun:run,route:'rescue',treatedRun:run};
 const conference={arrived:true,briefed:true,ordered:true,northSent:true,eastSent:true,closed:true};
 const east={arrived:true,frontEntered:true,briefed:true,warned:true,prepared:true,wonRun:eastRun,last:{runId:eastRun,outcome:'victory'},released:true,assured:true,agreed:true,reported:true};
 const north={arrived:true,briefed:true,heard:true,signed:true,horsesLogged:true,agreed:true,northReport:true};
 const seal={arrived:true,heard:true,briefed:true,marketMarked:true,granaryMarked:true,wonRun:'old-153',last:{runId:'old-153',outcome:'victory'},witnessed:true,sealPlaced:true,closed:true};
 const depart=async(change={},scene=tent,weak=false)=>{await seed({scene,size,weak,storyEvents:{...storyEvents,luochengSignal:confirmed,luochengConference:conference,...(offline?{machaoLetter:north,bajunParley:east}:{bajunParley:east,machaoLetter:north}),chengduSeal:seal,...change}});await enter(scene===front?'徐州城':scene);};
 const travelChengdu=async()=>{await speak('赴城郊');await pick('確認赴城郊');await stage(front);};
 const valley='漢中陽平谷口';
 const close=()=>page.evaluate(()=>YangpingFreightUI.completed());
 const battle=()=>page.evaluate(()=>FiveVFiveGame.read().battle);
 const open=async()=>{await speak('迎敵');await pick('開始作戰');await page.waitForURL('**/battle.html?campaign=1');await page.waitForFunction(()=>!!window.FiveVFiveGame?.read().battle?.yangpingFreight);return battle();};
 const back=async place=>{await page.reload();assert.equal(await page.locator('#returnBattle').textContent(),'返回'+place);await page.locator('#returnBattle').tap();await page.waitForURL(u=>decodeURI(u.pathname).endsWith('/徐州劇情.html'));await stage(place);};
 const travelValley=async()=>{await speak('赴陽平');await pick('確認赴陽平谷口');await stage(valley);};
 await go('index.html');if(offline){await page.waitForFunction(()=>!!navigator.serviceWorker.controller,null,{timeout:65000});await context.setOffline(true);}
 await depart({chengduSeal:{...seal,closed:false}});await travelChengdu();await no('赴陽平');
 if(!offline){
  await depart({},tent,true);await travelChengdu();await travelValley();
  await speak('軍糧官');await finish();await speak('斥候');await finish();await open();
  const defeated=await page.evaluate(()=>{const g=FiveVFiveGame;g.setMode('auto');let n=0;while(!g.read().battle.outcome&&n++<2000)g.step();return g.read().battle.outcome;});
  assert.equal(defeated,'defeat');await back(front);assert.equal((await progress()).last.outcome,'defeat');await travelValley();assert.equal(await point('迎敵').count(),1);
 }
 await depart(offline?{}:{chengduSeal:{}});await travelChengdu();
 if(!offline){
  await no('赴陽平');await speak('劉璋');await finish();await speak('府吏');await finish();
  for(const mark of ['劃民市','劃官倉']){await speak(mark);await finish();}
  await speak('迎敵');await pick('開始作戰');await page.waitForURL('**/battle.html?campaign=1');
  const outcome=await page.evaluate(()=>{const g=FiveVFiveGame;g.setMode('auto');let n=0;while(!g.read().battle.outcome&&n++<2000)g.step();return g.read().battle.outcome;});
  assert.equal(outcome,'victory');await back(front);await no('赴陽平');
  for(const label of ['核公簿','劉璋']){await speak(label);await finish();await no('赴陽平');}
  await speak('劉備');await page.locator('#nextLine').tap();await no('赴陽平');await finish();await dismiss();
 }
 const before=await profile();
 await speak('赴陽平');await pick('稍後再去');await stage(front);assert.deepEqual(await progress(),{});
 await travelValley();await asset('漢中陽平谷口-v1.webp');await shot('陽平谷口-初見.png');await no('迎敵');await no('核梁燈');await no('參軍');
 await speak('軍糧官');await finish();await no('迎敵');await speak('斥候');await finish();
 let b=await open();assert.equal(b.terrain,'rock');assert.equal(b.noInstantDeath,true);
 assert.deepEqual(b.enemies.map(x=>[x.name,x.level,x.weapon]),[['谷口刀卒',17,'刀'],['張郃',20,'槍'],['谷口槍卒',17,'槍'],['徐晃',20,'斧'],['谷口弓卒',17,'弓']]);
 await shot('陽平谷口-原生岩地戰.png');
 const id=b.yangpingFreight.runId,hp=b.enemies.map(u=>u.hp);assert.deepEqual(hp,b.enemies.map(u=>u.max));
 await page.locator('#retreat').tap();await back(front);assert.equal((await progress()).last.outcome,'retreat');await travelValley();b=await open();
 assert.notEqual(b.yangpingFreight.runId,id);assert.deepEqual(b.enemies.map(u=>u.hp),hp);
 const result=await page.evaluate(()=>{const g=FiveVFiveGame;g.setMode('auto');let n=0;while(!g.read().battle.outcome&&n++<2000)g.step();const s=g.read(),b=s.battle;return {outcome:b.outcome,coins:s.coins,round:b.round,reward:b.reward,loot:b.officerLootNames||[]};});
 assert.equal(result.outcome,'victory');assert.deepEqual(result.loot,[]);assert.deepEqual(result.reward,{coins:213,xp:954});
 await page.evaluate(()=>{const g=FiveVFiveGame;SwallowCampaign.settle();const s=g.read();s.villageCoinsReceived=s.coins-s.battle.reward.coins;localStorage.setItem(g.key,JSON.stringify(s));});
 await page.reload();assert.equal(await page.evaluate(()=>FiveVFiveGame.read().coins),result.coins,'partial settlement reload must not pay twice');
 await back(valley);assert.equal(await close(),false);await no('核梁燈');await no('參軍');
 await speak('核後車');await finish();assert.equal((await progress()).convoyChecked,true);await no('參軍');
 await speak('核梁燈');await finish();assert.equal(await close(),false);await travel('入關覆核','陽平關關內');await travel('守備署','陽平關守備署');await speak('參軍');await page.locator('#nextLine').tap();await page.reload();await stage('陽平關守備署');assert.equal(await close(),false);await no('上定軍山');await finish();await dismiss();assert.equal(await close(),true);await travel('回關內','陽平關關內');await travel('返回關外',valley);assert.equal(await point('上定軍山').count(),1);await shot('陽平谷口-正式覆命.png');
 for(const label of ['迎敵','核後車','核梁燈','赴定軍山','領獎'])await no(label);
 await travel('回城郊',front);await travelValley();await speak('軍糧官');await finish();assert.equal(await close(),true);
 const after=await profile();assert.deepEqual(after.storyEvents,{...before.storyEvents,yangpingFreight:await progress()});assert.deepEqual(after.unlocks,before.unlocks);assert.deepEqual(after.chests,before.chests);assert.deepEqual(after.rewards,{...before.rewards,wallet:{...before.rewards.wallet,coins:result.coins}});
 assert.deepEqual(bad,[]);assert.equal(await page.evaluate(k=>localStorage.getItem(k),defense),'{"sentinel":"other edition"}');
 console.log('PASS 390×844 '+(offline?'offline':'online')+' native battle, retreat/retry, convoy/lamp/final report, unchanged roster unlocks and voluntary next stage only after final report');
 await context.close();
}
(async()=>{try{verifyPack();for(const offline of [false,true]){const b=await playwright.chromium.launch(bin?{executablePath:bin,args:['--no-sandbox']}:{channel:'msedge'});try{await run(b,offline);}finally{await b.close();}}}finally{server.close();}})().catch(e=>{console.error(e);process.exitCode=1;});
