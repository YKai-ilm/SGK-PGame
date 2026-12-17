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
 const scenes={'成都城郊-v1.webp':'chengdu-outskirts.webp','成都交印劇情.js':null};
 for(const [name,src] of Object.entries(scenes)){
  const data=fs.readFileSync(path.join(game,name)),entry=assets.find(a=>a.file===name);
  assert.equal(entry.bytes,data.length);assert.equal(entry.hash,hash(data));if(src)assert.equal(entry.hash,hash(fs.readFileSync(path.join(source,src))));
 }
 assert.equal(assets.find(a=>a.file==='成都城郊-v1.webp').hash,'8e86619c6f437a772dd7957fd192b2e32062cda5b2eee5e5e1ce165334628d1f');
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
 const progress=async()=> ((await profile()).storyEvents.chengduSeal||{});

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
   localStorage.setItem(party,JSON.stringify({version:1,scene:'陳留',world:{current:'徐州'},progress:{routeKnown:true},coins:43210,villageCoinsReceived:43210,items:{protectionSmoke:2,revivalPill:3},party:names.map(name=>({name,hp:150,max:150,attack:80,speed:10,xp:0})),officers:Object.fromEntries(names.map(name=>[name,{level:8,stars:1,xp:0}])),battle:null,formation:'free',formationOrder:names.map((_,i)=>i)}));
  },{main,city,party,peach,defense,coal,relief,sishui,hulao,rewards,change});

 };
 const water={lantern:true,prepared:true,checked:true,wonRun:'prior-watergate',last:{runId:'prior-watergate',outcome:'victory'}};
 const split={arrived:true,briefed:true,wonRun:'prior-split',last:{runId:'prior-split',outcome:'victory'},routed:true};
 const drums={clerk:true,guanSeen:true,drums:3,wonRun:'prior-drums',last:{runId:'prior-drums',outcome:'victory'},zhangSeen:true,reunited:true,listed:true};
 const road='新野鄉路',xinyeFront='新野南道',rally='南道外・收隊處';
 const flags={xiapiWatergate:water,xiapiHandover:{phase:'closed'},xuduPlum:{phase:'routed'},xuduPassage:{phase:'warned'},xuzhouSplit:split,guchengLead:{phase:'warned'},guchengDrums:drums,runanSupport:{phase:'heard'},xinyeRelief:{phase:'heard'},longzhongVisits:{phase:'promised'}};
 const travel=async (label,dest)=>{await speak(label);await stage(dest);};
 const asset=async image=>{const el=page.locator('#backdrop');assert.equal(await el.getAttribute('src'),image);await el.evaluate(i=>i.decode());};
 const enter=async expected=>{await go('index.html');await page.locator('[data-page="journey"]').first().tap();await page.locator('#depart').tap();await stage(expected);await page.waitForFunction(()=>!!window.FiveVFiveGame&&!!window.ChengduSealUI);};
 const shot=async name=>{if(!offline&&process.env.DONG_153_DIR)await page.screenshot({path:path.join(process.env.DONG_153_DIR,name)});};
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
 const deploy=async(change={},scene=tent)=>{await seed({scene,size,storyEvents:{...storyEvents,luochengSignal:confirmed,luochengConference:conference,...(offline?{machaoLetter:north,bajunParley:east}:{bajunParley:east,machaoLetter:north}),...change}});await enter(scene===front?'徐州城':scene);};
 const travelChengdu=async()=>{await speak('赴城郊');await pick('確認赴城郊');await stage(front);};
 const close=()=>page.evaluate(()=>ChengduSealUI.completed());
 const battle=()=>page.evaluate(()=>FiveVFiveGame.read().battle);
 const continuity=()=>page.evaluate(()=>{const s=FiveVFiveGame.read();return {names:SwallowGrowth.names(s),party:s.party.map(u=>u.name),reserve:Object.keys(s.reserves||{}),collection:s.shop?.heroes,formation:s.formation,order:s.formationOrder,slots:s.formationCells,gear:s.equipment,items:s.items,battle:s.battle,world:FiveVFiveGame.worldCurrent()};});
 const open=async()=>{await speak('迎敵');await pick('開始作戰');await page.waitForURL('**/battle.html?campaign=1');await page.waitForFunction(()=>!!window.FiveVFiveGame?.read().battle?.chengduSeal);return battle();};
 const back=async place=>{await page.reload();assert.equal(await page.locator('#returnBattle').textContent(),'返回'+place);await page.locator('#returnBattle').tap();await page.waitForURL(u=>decodeURI(u.pathname).endsWith('/徐州劇情.html'));await stage(place);};
 await go('index.html');if(offline){await page.waitForFunction(()=>!!navigator.serviceWorker.controller,null,{timeout:65000});await context.setOffline(true);}
 await deploy({machaoLetter:{...north,northReport:false}});await no('赴城郊');
 await deploy({bajunParley:{...east,last:{runId:'forged',outcome:'victory'}}});await no('赴城郊');
 await deploy({machaoLetter:{northReport:true},bajunParley:{reported:true}});await no('赴城郊');
 await deploy({},front);await no('劉璋');
 if(offline){
  await deploy({bajunParley:{...east,reported:false}});await no('赴城郊');
  await speak('赴巴郡');await pick('確認赴江營');await stage('巴郡江營');
  await speak('東路回報');await page.locator('#nextLine').tap();assert.match(await page.locator('#line').textContent(),/北路先前的回報留在另一冊/);
  await finish();await dismiss();await travel('回軍帳',tent);
 }else{
  await deploy({machaoLetter:{...north,northReport:false}});await no('赴城郊');
  await speak('核北路報');await page.locator('#nextLine').tap();await no('赴城郊');await finish();await dismiss();
 }
 assert.equal(await point('赴城郊').count(),1);const before=await profile(),roster=await continuity();
 await speak('赴城郊');await pick('稍後再去');await stage(tent);assert.deepEqual(await progress(),{});
 await travelChengdu();await asset('成都城郊-v1.webp');await shot('成都城郊-劉璋接見手機驗證.png');
 await no('劃民市');await no('迎敵');await speak('劉璋');await finish();await speak('府吏');await finish();
 const first=offline?'劃官倉':'劃民市',second=offline?'劃民市':'劃官倉',flag1=offline?'granaryMarked':'marketMarked',flag2=offline?'marketMarked':'granaryMarked';
 await speak(first);await page.locator('#nextLine').tap();await page.reload();await stage(front);assert.equal((await progress())[flag1],undefined);await finish();
 assert.equal((await progress())[flag1],true);assert.equal((await progress())[flag2],undefined);await no('迎敵');
 await travel('回軍帳',tent);await travelChengdu();await speak(second);await finish();assert.equal((await progress())[flag2],true);
 await speak('迎敵');await pick('稍作整備');assert.equal(await battle(),null);
 let b=await open();assert.equal(b.terrain,'plain');assert.equal(b.noInstantDeath,true);
 assert.deepEqual(b.enemies.map(x=>[x.name,x.level,x.weapon]),[['南倉刀卒',17,'刀'],['南倉槍卒',17,'槍'],['劉循',20,'槍'],['府外刀卒',16,'刀'],['府外弓卒',16,'弓']]);assert.equal(b.enemies[2].hp,1532);
 const hp=b.enemies.map(u=>u.hp);assert.deepEqual(hp,b.enemies.map(u=>u.max));
 await shot('成都城郊-原生平原手機驗證.png');const id=b.chengduSeal.runId;
 await page.locator('#retreat').tap();await back(tent);assert.equal((await progress()).last.outcome,'retreat');
 await travelChengdu();assert.equal((await progress())[flag1],true);assert.equal((await progress())[flag2],true);
 b=await open();assert.notEqual(b.chengduSeal.runId,id);
 if(!offline){
  await page.evaluate(()=>{const g=FiveVFiveGame;g.setMode('auto');const s=g.read();s.party.forEach(u=>u.hp=0);localStorage.setItem(g.key,JSON.stringify(s));g.step();});
  await back(tent);assert.equal((await progress()).last.outcome,'defeat');assert.equal((await progress()).marketMarked,true);assert.equal((await progress()).granaryMarked,true);
  await deploy({chengduSeal:{arrived:true,heard:true,briefed:true,marketMarked:true,granaryMarked:true}});await travelChengdu();b=await open();
 }
 assert.deepEqual(b.enemies.map(u=>u.hp),hp);
 const result=await page.evaluate(()=>{const g=FiveVFiveGame;g.setMode('auto');let n=0;while(!g.read().battle.outcome&&n++<2000)g.step();const s=g.read(),b=s.battle;return {won:b.outcome==='victory',coins:s.coins,round:b.round,reward:b.reward,loot:b.officerLootNames||[]};});
 assert(result.won);assert.deepEqual(result.loot,[]);assert.deepEqual(result.reward,{coins:167,xp:735});assert.equal(result.coins,before.rewards.wallet.coins+167);
 await back(front);
 assert.equal((await progress()).sealPlaced,undefined);await no('劉璋');await no('劉備');await no('迎敵');
 const afterWar=await continuity();
 await speak('核公簿');assert.match(await page.locator('#line').textContent(),/官印還沒交/);await finish();
 await speak('劉璋');await page.locator('#nextLine').tap();assert.match(await page.locator('#line').textContent(),/由我放在公案/);await page.reload();await stage(front);assert.equal((await progress()).sealPlaced,undefined);await no('劉備');await finish();assert.equal(await close(),false);
 await travel('回軍帳',tent);await travelChengdu();await speak('劉備');await page.locator('#nextLine').tap();
 assert.match(await page.locator('#line').textContent(),/不在成都先加新賦/);await page.reload();await stage(front);assert.equal(await close(),false);
 await finish();await dismiss();assert.equal(await close(),true);
 for(const n of ['赴漢中','進成都','領官印','買賣','迎敵','領獎'])await no(n);
 await speak('民市棚');await finish();await stage(front);
 await travel('回軍帳',tent);await travelChengdu();await speak('府吏');assert.match(await page.locator('#line').textContent(),/不再交一次/);await finish();
 await shot('成都城郊-交印後手機驗證.png');
 const after=await profile();assert.deepEqual(after.storyEvents,{...before.storyEvents,chengduSeal:await progress()});assert.deepEqual(after.unlocks,before.unlocks);assert.deepEqual(after.chests,before.chests);assert.deepEqual(after.rewards,{...before.rewards,wallet:{...before.rewards.wallet,coins:result.coins}});
 assert.deepEqual(await continuity(),afterWar);for(const k of ['party','formation','order','slots','gear','world','names','reserve','collection'])assert.deepEqual(afterWar[k],roster[k],k);
 for(const [name,count] of Object.entries(afterWar.items))assert(count<=(roster.items[name]||0),'no battle item gain: '+name);
 const used=Object.entries(roster.items).filter(([id,n])=>afterWar.items[id]<n).map(([id,n])=>id+':'+(n-afterWar.items[id]));
 assert.deepEqual(bad,[]);assert.equal(await page.evaluate(k=>localStorage.getItem(k),defense),'{"sentinel":"other edition"}');
 console.log('PASS '+(offline?'SW完全斷網／北先官倉先／滿隊':'線上真首頁／東先民市先／撤敗重試')+' 390×844，原敵HP='+hp.join('/')+'、'+result.round+'回合、167金735XP；戰中原生消耗 '+(used.join(',')||'無')+'；不自動交印／無官印道具或漢中。');
 await context.close();
}
(async()=>{try{verifyPack();for(const offline of [false,true]){const b=await playwright.chromium.launch(bin?{executablePath:bin,args:['--no-sandbox']}:{channel:'msedge'});try{await run(b,offline);}finally{await b.close();}}}finally{server.close();}})().catch(e=>{console.error(e);process.exitCode=1;});
