'use strict';
const assert=require('node:assert/strict'),crypto=require('node:crypto'),fs=require('node:fs'),path=require('node:path'),os=require('node:os');
let playwright;try{playwright=require('playwright');}catch{const user=path.join(os.homedir(),'.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright');playwright=require(fs.existsSync(user)?user:'/opt/codex/runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright');}
const PORT=process.env.PORT||'43289';process.env.PORT=PORT;
const server=require('./serve.cjs');
const main='sgk-swallow-interface-preview-v1',city='sgk-swallow-xuzhou-story-v1',party='sgk-swallow-party-v1',peach='sgk-swallow-taoyuan-dialogue-v1',defense='three-kingdoms-interface-preview-v1';
const prefix='http://127.0.0.1:'+PORT+'/swallow/';
const bin=process.env.BROWSER_EXECUTABLE;
const hash=b=>crypto.createHash('sha256').update(b).digest('hex');
function verifyPack(){
 const dist=path.resolve(__dirname,'../dist'),game=path.join(dist,'swallow'),source=path.join(__dirname,'handbook-world-scenes');
 const assets=JSON.parse(fs.readFileSync(path.join(game,'offline-manifest.json'))).assets;
 const scenes={'麥城夜渡-v1.webp':'maicheng-night-ford.webp','麥城三路劇情.js':null};
 for(const [name,src] of Object.entries(scenes)){
  const data=fs.readFileSync(path.join(game,name)),entry=assets.find(a=>a.file===name);
  assert.equal(entry.bytes,data.length);assert.equal(entry.hash,hash(data));if(src)assert.equal(entry.hash,hash(fs.readFileSync(path.join(source,src))));
 }
 assert.equal(assets.find(a=>a.file==='麥城夜渡-v1.webp').hash,'5aeae75ef23c27d9818c21010368093f332a6bcb780a3b58ff17cc50975c72b3');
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
 const progress=async()=> ((await profile()).storyEvents.maichengRoutes||{});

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
   localStorage.setItem(party,JSON.stringify({version:1,scene:'陳留',world:{current:'徐州'},progress:{routeKnown:true},coins:43210,villageCoinsReceived:43210,combatSuppliesV2:change.weak||undefined,items:change.weak?{}:{protectionSmoke:2,revivalPill:3},party:names.map((name,i)=>({name,hp:change.weak?(i===0?1:0):150,max:150,attack:80,speed:10,xp:0})),officers:Object.fromEntries(names.map(name=>[name,{level:change.weak?1:16,stars:1,xp:0}])),battle:null,formation:'free',formationOrder:names.map((_,i)=>i)}));
  },{main,city,party,peach,defense,coal,relief,sishui,hulao,rewards,change});

 };
 const water={lantern:true,prepared:true,checked:true,wonRun:'prior-watergate',last:{runId:'prior-watergate',outcome:'victory'}};
 const split={arrived:true,briefed:true,wonRun:'prior-split',last:{runId:'prior-split',outcome:'victory'},routed:true};
 const drums={clerk:true,guanSeen:true,drums:3,wonRun:'prior-drums',last:{runId:'prior-drums',outcome:'victory'},zhangSeen:true,reunited:true,listed:true};
 const road='新野鄉路',xinyeFront='新野南道',rally='南道外・收隊處';
 const flags={xiapiWatergate:water,xiapiHandover:{phase:'closed'},xuduPlum:{phase:'routed'},xuduPassage:{phase:'warned'},xuzhouSplit:split,guchengLead:{phase:'warned'},guchengDrums:drums,runanSupport:{phase:'heard'},xinyeRelief:{phase:'heard'},longzhongVisits:{phase:'promised'}};
 const travel=async (label,dest)=>{await speak(label);await stage(dest);};
 const asset=async image=>{const el=page.locator('#backdrop');assert.equal(await el.getAttribute('src'),image);await el.evaluate(i=>i.decode());};
 const enter=async expected=>{await go('index.html');await page.locator('[data-page="journey"]').first().tap();await page.locator('#depart').tap();await stage(expected);await page.waitForFunction(()=>!!window.FiveVFiveGame&&!!window.MaichengRoutesUI);};
 const shot=async name=>{if(!offline&&process.env.DONG_173_DIR)await page.screenshot({path:path.join(process.env.DONG_173_DIR,name)});};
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
 const origin='襄樊外圍',ferry='江口荒渡',yangRun='old-161',dingRun='old-162',waterRun='old-163',xiangRun='old-171';
 const freight={arrived:true,heard:true,scouted:true,wonRun:yangRun,last:{runId:yangRun,outcome:'victory'},convoyChecked:true,lampChecked:true,closed:true};
 const record={arrived:true,observed:true,briefed:true,leftOrder:true,rightOrder:true,wonRun:dingRun,last:{runId:dingRun,outcome:'victory'},leftReport:dingRun,rightReport:dingRun,deathReport:dingRun,casualty:{name:'夏侯淵',status:'deadConfirmed',runId:dingRun},closed:dingRun};
 const hanshui={arrived:true,heard:true,ordered:true,frontChecked:true,storesChecked:true,wonRun:waterRun,last:{runId:waterRun,outcome:'victory'},withdrawalReport:waterRun,jingzhouLetter:waterRun};
 const xiangfan={arrived:true,heard:true,instructed:true,cityLetter:true,ferryLetter:true,wonRun:xiangRun,last:{runId:xiangRun,outcome:'victory'},routeReport:xiangRun,jingzhouReport:xiangRun};
 const old={...storyEvents,luochengSignal:confirmed,luochengConference:conference,bajunParley:east,machaoLetter:north,chengduSeal:seal,yangpingFreight:freight,dingjunOrders:record,hanshuiCamp:hanshui};
 const deploy=async(change={},scene=origin,weak=false)=>{
  await seed({scene,size,weak,storyEvents:{...old,xiangfanLetters:xiangfan,...change}});
  await page.evaluate(({k,name,style})=>{const q=JSON.parse(localStorage.getItem(k));q.playerOfficer={version:1,id:'case-172',name,style,rank:0,level:1,rebirth:0,fragments:0,xp:0,points:{str:0,int:0,lead:0,body:0,agi:0,charm:0}};localStorage.setItem(k,JSON.stringify(q));},{k:main,name:offline?'青蘭':'長明',style:offline?'謀':'武'});
  await enter(scene===ferry?'徐州城':scene);
 };
 const toFerry=async()=>{await speak('赴荒渡');await pick('確認赴荒渡');await stage(ferry);};
 const field='麥城外・夜渡';
 const complete=()=>page.evaluate(()=>MaichengRoutesUI.result());
 const battle=()=>page.evaluate(()=>FiveVFiveGame.read().battle);
 const names=['關羽','關平','周倉'],entries=Object.fromEntries(names.map(n=>[n,{state:'待查',match:'未合',checked:true}]));
 const liaison={arrived:true,ferrymanHeard:true,listAsked:true,entries,closed:'ferry-liaison-readback-v1'};
 const toField=async()=>{await speak('赴麥城外');await pick('確認赴麥城外');await stage(field);};
 const open=async()=>{await speak('迎敵');await pick('開始作戰');await page.waitForURL('**/battle.html?campaign=1');await page.waitForFunction(()=>!!window.FiveVFiveGame?.read().battle?.maichengRoutes);return battle();};
 const back=async place=>{await page.reload();assert.equal(await page.locator('#returnBattle').textContent(),'返回'+place);await page.locator('#returnBattle').tap();await page.waitForURL(u=>decodeURI(u.pathname).endsWith('/徐州劇情.html'));await stage(place);};
 const select=async(label,reselect=false)=>{await speak(reselect?'改選查路':'選查路');await pick(label);await pick('確認此路');};
 const check=async name=>{await speak(name+'核證');assert.match(await page.locator('#line').textContent(),new RegExp(name));await finish();};
 const fight=()=>page.evaluate(()=>{const g=FiveVFiveGame;g.setMode('auto');let n=0;while(!g.read().battle.outcome&&n++<2000)g.step();const s=g.read(),b=s.battle;return {outcome:b.outcome,coins:s.coins,reward:b.reward,loot:b.officerLootNames||[]};});
 const separated=async()=>{
  const cards=await page.locator('#hotspots [data-name]').evaluateAll(es=>es.map(e=>{const r=e.getBoundingClientRect();return {name:e.dataset.name,left:r.left,right:r.right,top:r.top,bottom:r.bottom};}));
  assert.equal(cards.filter(r=>r.name.endsWith('核證')).length,3);
  for(const [i,a] of cards.entries())for(const b of cards.slice(i+1))assert(Math.min(a.right,b.right)<=Math.max(a.left,b.left)||Math.min(a.bottom,b.bottom)<=Math.max(a.top,b.top),a.name+' overlaps '+b.name);
 };
 await go('index.html');if(offline){await page.waitForFunction(()=>!!navigator.serviceWorker.controller,null,{timeout:65000});await context.setOffline(true);}
 await deploy({jiangkouRollCall:{...liaison,entries:{...entries,關平:{...entries.關平,state:'陣亡'}}}});
 await toFerry();await no('赴麥城外');
 if(!offline){
  await deploy({jiangkouRollCall:liaison},origin,true);await toFerry();await toField();
  await speak('渡夫');await finish();await speak('聯絡官');await finish();await open();
  const loss=await fight();assert.equal(loss.outcome,'defeat');await back(ferry);assert.equal(await complete(),null);assert.equal((await progress()).last.outcome,'defeat');await toField();await point('迎敵').waitFor();
 }
 await deploy({jiangkouRollCall:offline?liaison:{...liaison,closed:undefined}});await toFerry();
 if(!offline){await no('赴麥城外');await speak('聯絡官');await page.locator('#nextLine').tap();await no('赴麥城外');await page.reload();await stage(ferry);await no('赴麥城外');await finish();await dismiss();}
 await speak('赴麥城外');await pick('稍後再去');await stage(ferry);assert.deepEqual(await progress(),{});
 await toField();await asset('麥城夜渡-v1.webp');await shot('麥城夜渡-初見.png');await no('迎敵');
 await speak('渡夫');await finish();await no('迎敵');await speak('聯絡官');await finish();
 let b=await open(),runId=b.maichengRoutes.runId;assert.equal(b.terrain,'plain');assert.equal(b.noInstantDeath,true);assert.deepEqual(b.enemies.map(e=>e.name),['吳軍刀卒','潘璋','吳軍槍卒','丁奉','吳軍弓卒']);
 const originalHp=b.enemies.map(u=>u.hp);assert.deepEqual(originalHp,b.enemies.map(u=>u.max));
 await page.locator('#retreat').tap();await back(ferry);assert.equal(await complete(),null);await toField();b=await open();assert.notEqual(b.maichengRoutes.runId,runId);
 const result=await fight();
 assert.equal(result.outcome,'victory');assert.deepEqual(result.loot,[]);assert.deepEqual(result.reward,{coins:230,xp:1038});assert.equal(result.coins,43210+230);
 await page.evaluate(()=>{const g=FiveVFiveGame;SwallowCampaign.settle();const s=g.read();s.villageCoinsReceived=s.coins-s.battle.reward.coins;localStorage.setItem(g.key,JSON.stringify(s));});
 await page.reload();assert.equal(await page.evaluate(()=>FiveVFiveGame.read().coins),result.coins,'partially settled save must not pay twice');
 await back(field);assert.equal(await complete(),null);await no('選查路');await speak('軍吏');await finish();
 const before=await profile(),partyBefore=await page.evaluate(()=>FiveVFiveGame.read());
 await select('夜渡接應');await check('關羽');assert.equal(await complete(),null);await no('軍籍覆命');
 await select('南驛查俘',true);assert.deepEqual((await progress()).dossier.proofs,{});
 await check('關平');await travel('回荒渡',ferry);assert.equal((await progress()).dossier,undefined);await toField();
 const save=await page.evaluate(k=>localStorage.getItem(k),city);
 const conclude=async(label,jingzhou,fates)=>{
  await select(label);await separated();
  for(const name of names){await check(name);assert.equal(await complete(),null);}
  await separated();await shot('麥城夜渡-三證-'+jingzhou+'.png');
  await speak('軍籍覆命');await pick('稍後覆命');assert.equal(await complete(),null);
  await speak('軍籍覆命');await pick('確認入籍');assert.match(await page.locator('#line').textContent(),{captives:/吳營|收押/,rescue:/接回休養/,loss:/各登陣亡/}[jingzhou]);await page.locator('#nextLine').tap();await page.reload();await stage(field);
  assert.equal(await complete(),null);await finish();await dismiss();
  const terminal=await complete();assert.equal(terminal.jingzhou,jingzhou);assert.deepEqual(Object.values(terminal.fates),fates);
  await shot('麥城夜渡-軍籍-'+jingzhou+'.png');
  for(const name of [...names,'改選查路','迎敵','赴成都','領獎'])await no(name);
  await travel('回荒渡',ferry);await toField();await speak('軍吏');await finish();assert.deepEqual(await complete(),terminal);
  const after=await profile();assert.deepEqual(after,{...before,storyEvents:{...before.storyEvents,maichengRoutes:await progress()}});
  assert.deepEqual(await page.evaluate(()=>FiveVFiveGame.read()),partyBefore);
 };
 if(offline)await conclude('撤線救散兵','loss',['dead','dead','dead']);
 else{
  await conclude('南驛查俘','captives',['captured','captured','rescued']);
  // Replay a copy of the earlier *actual* won profile before any dossier was filed.
  await page.evaluate(({k,c,q,s})=>{localStorage.setItem(k,JSON.stringify(q));localStorage.setItem(c,s);},{k:main,c:city,q:before,s:save});
  await page.reload();await stage(field);assert.equal(await complete(),null);
  await conclude('夜渡接應','rescue',['rescued','captured','rescued']);
 }
 assert.deepEqual(bad,[]);assert.equal(await page.evaluate(k=>localStorage.getItem(k),defense),'{"sentinel":"other edition"}');
 console.log('PASS 390×844 '+(offline?'SW斷網':'真首頁')+'：晚開入口、真戰撤重試、換路/返回捨棄部分證據、最後軍籍才定案，無招募或第18章。');await context.close();
}
(async()=>{try{verifyPack();for(const offline of [false,true]){const b=await playwright.chromium.launch(bin?{executablePath:bin,args:['--no-sandbox']}:{channel:'msedge'});try{await run(b,offline);}finally{await b.close();}}}finally{server.close();}})().catch(e=>{console.error(e);process.exitCode=1;});
