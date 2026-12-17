'use strict';
const assert=require('node:assert/strict'),crypto=require('node:crypto'),fs=require('node:fs'),path=require('node:path'),os=require('node:os');
let playwright;try{playwright=require('playwright');}catch{const user=path.join(os.homedir(),'.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright');playwright=require(fs.existsSync(user)?user:'/opt/codex/runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright');}
const PORT=process.env.PORT||'43287';process.env.PORT=PORT;
const server=require('./serve.cjs');
const main='sgk-swallow-interface-preview-v1',city='sgk-swallow-xuzhou-story-v1',party='sgk-swallow-party-v1',peach='sgk-swallow-taoyuan-dialogue-v1',defense='three-kingdoms-interface-preview-v1';
const prefix='http://127.0.0.1:'+PORT+'/swallow/';
const bin=process.env.BROWSER_EXECUTABLE;
const hash=b=>crypto.createHash('sha256').update(b).digest('hex');
function verifyPack(){
 const dist=path.resolve(__dirname,'../dist'),game=path.join(dist,'swallow'),source=path.join(__dirname,'handbook-world-scenes');
 const assets=JSON.parse(fs.readFileSync(path.join(game,'offline-manifest.json'))).assets;
 const scenes={'襄樊外圍-v1.webp':'xiangfan-outskirts.webp','襄樊軍報劇情.js':null};
 for(const [name,src] of Object.entries(scenes)){
  const data=fs.readFileSync(path.join(game,name)),entry=assets.find(a=>a.file===name);
  assert.equal(entry.bytes,data.length);assert.equal(entry.hash,hash(data));if(src)assert.equal(entry.hash,hash(fs.readFileSync(path.join(source,src))));
 }
 assert.equal(assets.find(a=>a.file==='襄樊外圍-v1.webp').hash,'167a3aa2a4d1d496c61931a6b8c2740eba909da233fa4c4ecef88c5f4e229b37');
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
 const progress=async()=> ((await profile()).storyEvents.xiangfanLetters||{});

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
   localStorage.setItem(party,JSON.stringify({version:1,scene:'陳留',world:{current:'徐州'},progress:{routeKnown:true},coins:43210,villageCoinsReceived:43210,items:{protectionSmoke:2,revivalPill:3},party:names.map(name=>({name,hp:150,max:150,attack:80,speed:10,xp:0})),officers:Object.fromEntries(names.map(name=>[name,{level:13,stars:1,xp:0}])),battle:null,formation:'free',formationOrder:names.map((_,i)=>i)}));
  },{main,city,party,peach,defense,coal,relief,sishui,hulao,rewards,change});

 };
 const water={lantern:true,prepared:true,checked:true,wonRun:'prior-watergate',last:{runId:'prior-watergate',outcome:'victory'}};
 const split={arrived:true,briefed:true,wonRun:'prior-split',last:{runId:'prior-split',outcome:'victory'},routed:true};
 const drums={clerk:true,guanSeen:true,drums:3,wonRun:'prior-drums',last:{runId:'prior-drums',outcome:'victory'},zhangSeen:true,reunited:true,listed:true};
 const road='新野鄉路',xinyeFront='新野南道',rally='南道外・收隊處';
 const flags={xiapiWatergate:water,xiapiHandover:{phase:'closed'},xuduPlum:{phase:'routed'},xuduPassage:{phase:'warned'},xuzhouSplit:split,guchengLead:{phase:'warned'},guchengDrums:drums,runanSupport:{phase:'heard'},xinyeRelief:{phase:'heard'},longzhongVisits:{phase:'promised'}};
 const travel=async (label,dest)=>{await speak(label);await stage(dest);};
 const asset=async image=>{const el=page.locator('#backdrop');assert.equal(await el.getAttribute('src'),image);await el.evaluate(i=>i.decode());};
 const enter=async expected=>{await go('index.html');await page.locator('[data-page="journey"]').first().tap();await page.locator('#depart').tap();await stage(expected);await page.waitForFunction(()=>!!window.FiveVFiveGame&&!!window.XiangfanLettersUI);};
 const shot=async name=>{if(!offline&&process.env.DONG_171_DIR)await page.screenshot({path:path.join(process.env.DONG_171_DIR,name)});};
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
 const origin='漢水蜀營',camp='襄樊外圍',yangRun='old-161',dingRun='old-162',waterRun='old-163';
 const freight={arrived:true,heard:true,scouted:true,wonRun:yangRun,last:{runId:yangRun,outcome:'victory'},convoyChecked:true,lampChecked:true,closed:true};
 const record={arrived:true,observed:true,briefed:true,leftOrder:true,rightOrder:true,wonRun:dingRun,last:{runId:dingRun,outcome:'victory'},leftReport:dingRun,rightReport:dingRun,deathReport:dingRun,casualty:{name:'夏侯淵',status:'deadConfirmed',runId:dingRun},closed:dingRun};
 const hanshui={arrived:true,heard:true,ordered:true,frontChecked:true,storesChecked:true,wonRun:waterRun,last:{runId:waterRun,outcome:'victory'},withdrawalReport:waterRun,jingzhouLetter:waterRun};
 const old={...storyEvents,luochengSignal:confirmed,luochengConference:conference,bajunParley:east,machaoLetter:north,chengduSeal:seal,yangpingFreight:freight,dingjunOrders:record};
 const load=async(change={})=>{
  await seed({scene:origin,size,storyEvents:{...old,hanshuiCamp:hanshui,...change}});
  if(offline)await page.evaluate(k=>{const s=JSON.parse(localStorage.getItem(k));s.formation='backwater';localStorage.setItem(k,JSON.stringify(s));},party);
  await enter(origin);
 };
 const depart=async()=>{await speak('赴襄樊');await pick('確認赴襄樊');await stage(camp);};
 const battle=()=>page.evaluate(()=>FiveVFiveGame.read().battle);
 const completed=()=>page.evaluate(()=>XiangfanLettersUI.completed());
 const open=async()=>{await speak('迎敵');await pick('開始作戰');await page.waitForURL('**/battle.html?campaign=1');await page.waitForFunction(()=>!!window.FiveVFiveGame?.read().battle?.xiangfanLetters);return battle();};
 const back=async place=>{await page.reload();assert.equal(await page.locator('#returnBattle').textContent(),'返回'+place);await page.locator('#returnBattle').tap();await page.waitForURL(u=>decodeURI(u.pathname).endsWith('/徐州劇情.html'));await stage(place);};
 const army=()=>page.evaluate(()=>{const s=FiveVFiveGame.read();return {inventory:s.items,party:s.party.map(u=>u.name),reserve:Object.keys(s.reserves||{}),collection:s.shop?.heroes,formation:s.formation,order:s.formationOrder,slots:s.formationCells,gear:s.equipment,world:FiveVFiveGame.worldCurrent()};});
 await go('index.html');if(offline){await page.waitForFunction(()=>!!navigator.serviceWorker.controller,null,{timeout:65000});await context.setOffline(true);}
 await load({hanshuiCamp:{...hanshui,withdrawalReport:'wrong-record'}});await no('赴襄樊');
 await load({hanshuiCamp:{...hanshui,jingzhouLetter:undefined}});await no('赴襄樊');
 await speak('使者');await page.locator('#nextLine').tap();await no('赴襄樊');await finish();await dismiss();
 assert.equal(await point('赴襄樊').count(),1);
 const before=await profile(),beforeArmy=await army();
 await speak('赴襄樊');await pick('暫緩出發');await stage(origin);assert.deepEqual(await progress(),{});
 await depart();await asset('襄樊外圍-v1.webp');await no('掌旗官');await no('迎敵');
 await speak('前哨');await finish();await speak('掌旗官');await finish();
 const first=offline?'核渡口':'核城防',second=offline?'核城防':'核渡口',a=offline?'ferryLetter':'cityLetter',b=offline?'cityLetter':'ferryLetter';
 await speak(first);await page.locator('#nextLine').tap();await page.reload();await stage(camp);assert.equal((await progress())[a],undefined);await finish();await no('迎敵');
 await travel('回蜀營',origin);await depart();assert.equal((await progress())[a],true);
 await speak(second);await finish();assert.equal((await progress())[b],true);
 let enemy=await open();assert.equal(enemy.terrain,'water');assert.equal(enemy.noInstantDeath,true);
 assert.deepEqual(enemy.enemies.map(e=>[e.name,e.level,e.weapon]),[['外圍刀卒',18,'刀'],['于禁',21,'槍'],['曹仁',21,'刀'],['龐德',20,'斧'],['外圍弓卒',18,'弓']]);
 const hp=enemy.enemies.map(e=>e.hp);assert.deepEqual(hp,enemy.enemies.map(e=>e.max));
 assert.equal(await page.evaluate(()=>FiveVFiveGame.retreatBlocked(FiveVFiveGame.read())),false);
 assert.equal(await page.evaluate(()=>FiveVFiveGame.terrainBonus(FiveVFiveGame.read(),'水攻')),1.25);
 if(offline)assert.equal(await page.evaluate(()=>FiveVFiveGame.read().formation),'backwater');
 const firstId=enemy.xiangfanLetters.runId;assert.equal(await page.evaluate(id=>XiangfanLetters.settle(id,'victory',9000),firstId),false);
 await shot('襄樊外圍-水域原生戰手機驗證.png');await page.locator('#retreat').tap();await back(origin);assert.equal((await progress()).last.outcome,'retreat');
 await depart();enemy=await open();assert.notEqual(enemy.xiangfanLetters.runId,firstId);
 if(!offline){
  await page.evaluate(()=>{const g=FiveVFiveGame;g.setMode('auto');const s=g.read();s.party.forEach(u=>u.hp=0);localStorage.setItem(g.key,JSON.stringify(s));g.step();});
  await back(origin);assert.equal((await progress()).last.outcome,'defeat');assert.equal((await progress()).cityLetter,true);assert.equal((await progress()).ferryLetter,true);
  await load({xiangfanLetters:{arrived:true,heard:true,instructed:true,cityLetter:true,ferryLetter:true}});await depart();enemy=await open();
 }
 assert.deepEqual(enemy.enemies.map(e=>e.hp),hp);
 const result=await page.evaluate(()=>{const g=FiveVFiveGame;g.setMode('auto');let n=0;while(!g.read().battle.outcome&&n++<2000)g.step();const s=g.read(),b=s.battle;return {won:b.outcome==='victory',coins:s.coins,round:b.round,reward:b.reward,loot:b.officerLootNames||[]};});
 assert(result.won);assert.deepEqual(result.loot,[]);assert.deepEqual(result.reward,{coins:265,xp:1203});assert.equal(result.coins,before.rewards.wallet.coins+265);
 await page.evaluate(()=>{const g=FiveVFiveGame;SwallowCampaign.settle();const s=g.read();s.villageCoinsReceived=s.coins-s.battle.reward.coins;localStorage.setItem(g.key,JSON.stringify(s));});
 await page.reload();await page.waitForFunction(()=>!!window.FiveVFiveGame);assert.equal(await page.evaluate(()=>FiveVFiveGame.read().coins),result.coins,'partial settlement reload cannot pay twice');
 await back(camp);assert.equal((await progress()).routeReport,undefined);await no('驛卒');await no('迎敵');await no('赴荒渡');
 const afterBattle=await army();
 await speak('核回路');assert.match(await page.locator('#line').textContent(),/不是因此交門/);await page.locator('#nextLine').tap();assert.match(await page.locator('#line').textContent(),/沒有可以走的舊渡口/);
 await page.reload();await stage(camp);assert.equal((await progress()).routeReport,undefined);await no('驛卒');await finish();assert.equal(await completed(),false);
 await travel('回蜀營',origin);await depart();await speak('驛卒');assert.match(await page.locator('#line').textContent(),/樊城並未因此落入我手。吳軍已接下荊州重鎮/);
 await page.locator('#nextLine').tap();assert.match(await page.locator('#line').textContent(),/往麥城走/);await shot('襄樊外圍-駐守及分流戰報手機驗證.png');
 await page.reload();await stage(camp);assert.equal(await completed(),false);await no('赴荒渡');await finish();await dismiss();assert.equal(await completed(),true);assert.equal(await point('赴荒渡').count(),1);
 for(const n of ['入樊城','赴麥城','去荒渡','江口荒渡','領獎','迎敵'])await no(n);
 await shot('襄樊外圍-回路已報手機驗證.png');
 await travel('回蜀營',origin);await depart();await speak('驛卒');assert.match(await page.locator('#line').textContent(),/南面道路要另查/);await finish();
 const after=await profile();assert.deepEqual(after.storyEvents,{...before.storyEvents,xiangfanLetters:await progress()});assert.deepEqual(after.unlocks,before.unlocks);assert.deepEqual(after.chests,before.chests);assert.deepEqual(after.rewards,{...before.rewards,wallet:{...before.rewards.wallet,coins:result.coins}});
 assert.deepEqual(await army(),afterBattle);for(const k of ['party','reserve','collection','formation','order','slots','gear','world'])assert.deepEqual(beforeArmy[k],afterBattle[k],k);
 for(const [n,count] of Object.entries(afterBattle.inventory))assert(count<=(beforeArmy.inventory[n]||0),'no added item '+n);
 await speak('赴荒渡');await pick('確認赴荒渡');await stage('江口荒渡');
 await asset('江口荒渡-v1.webp');await no('迎敵');await no('赴夜渡');await travel('回襄樊',camp);
 assert.deepEqual((await profile()).storyEvents.jiangkouRollCall,{arrived:true},'actual full native predecessor reaches ferry without fates');
 assert.deepEqual(bad,[]);assert.equal(await page.evaluate(k=>localStorage.getItem(k),defense),'{"sentinel":"other edition"}');
 console.log('PASS '+(offline?'SW全斷網／渡口先、舊背水滿隊可退':'真首頁390×844城防先／敗退重試')+'；原敵HP '+hp.join('/')+'、'+result.round+'回合；不佔樊城，驛卒末句後才可自選赴荒渡；不開麥城或人物結局。');await context.close();
}
(async()=>{try{verifyPack();for(const offline of [false,true]){const b=await playwright.chromium.launch(bin?{executablePath:bin,args:['--no-sandbox']}:{channel:'msedge'});try{await run(b,offline);}finally{await b.close();}}}finally{server.close();}})().catch(e=>{console.error(e);process.exitCode=1;});
