'use strict';
const assert=require('node:assert/strict'),crypto=require('node:crypto'),fs=require('node:fs'),path=require('node:path'),os=require('node:os');
let playwright;try{playwright=require('playwright');}catch{const user=path.join(os.homedir(),'.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright');playwright=require(fs.existsSync(user)?user:'/opt/codex/runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright');}
const PORT=process.env.PORT||'43292';process.env.PORT=PORT;
const server=require('./serve.cjs');
const main='sgk-swallow-interface-preview-v1',city='sgk-swallow-xuzhou-story-v1',party='sgk-swallow-party-v1',peach='sgk-swallow-taoyuan-dialogue-v1',defense='three-kingdoms-interface-preview-v1';
const prefix='http://127.0.0.1:'+PORT+'/swallow/';
const bin=process.env.BROWSER_EXECUTABLE;
const hash=b=>crypto.createHash('sha256').update(b).digest('hex');
function verifyPack(){
 const dist=path.resolve(__dirname,'../dist'),game=path.join(dist,'swallow'),source=path.join(__dirname,'handbook-world-scenes');
 const assets=JSON.parse(fs.readFileSync(path.join(game,'offline-manifest.json'))).assets;
 const scenes={'夷陵山林-v1.webp':'yiling-forest-retreat.webp','夷陵退路劇情.js':null};
 for(const [name,src] of Object.entries(scenes)){
  const data=fs.readFileSync(path.join(game,name)),entry=assets.find(a=>a.file===name);
  assert.equal(entry.bytes,data.length);assert.equal(entry.hash,hash(data));if(src)assert.equal(entry.hash,hash(fs.readFileSync(path.join(source,src))));
 }
 assert.equal(assets.find(a=>a.file==='夷陵山林-v1.webp').hash,'abcd3b08f24c4a71dcb198e5d48484cacaf9e7f03552f692a7ca401de6b11eb0');
 const defense=JSON.parse(fs.readFileSync(path.join(dist,'offline-manifest.json'))).assets;
 assert(defense.every(a=>!Object.hasOwn(scenes,a.file)));
}
async function run(browser,offline,branch){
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
 const progress=async()=> ((await profile()).storyEvents.yilingRetreat||{});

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
   localStorage.setItem(party,JSON.stringify({version:1,scene:'陳留',world:{current:'徐州'},progress:{routeKnown:true},coins:43210,villageCoinsReceived:43210,items:{protectionSmoke:2,revivalPill:3},party:names.map(name=>({name,hp:150,max:150,attack:80,speed:10,xp:0})),officers:Object.fromEntries(names.map(name=>[name,{level:16,stars:1,xp:0}])),battle:null,formation:'free',formationOrder:names.map((_,i)=>i)}));
  },{main,city,party,peach,defense,coal,relief,sishui,hulao,rewards,change});

 };
 const water={lantern:true,prepared:true,checked:true,wonRun:'prior-watergate',last:{runId:'prior-watergate',outcome:'victory'}};
 const split={arrived:true,briefed:true,wonRun:'prior-split',last:{runId:'prior-split',outcome:'victory'},routed:true};
 const drums={clerk:true,guanSeen:true,drums:3,wonRun:'prior-drums',last:{runId:'prior-drums',outcome:'victory'},zhangSeen:true,reunited:true,listed:true};
 const road='新野鄉路',xinyeFront='新野南道',rally='南道外・收隊處';
 const flags={xiapiWatergate:water,xiapiHandover:{phase:'closed'},xuduPlum:{phase:'routed'},xuduPassage:{phase:'warned'},xuzhouSplit:split,guchengLead:{phase:'warned'},guchengDrums:drums,runanSupport:{phase:'heard'},xinyeRelief:{phase:'heard'},longzhongVisits:{phase:'promised'}};
 const travel=async (label,dest)=>{await speak(label);await stage(dest);};
 const asset=async image=>{const el=page.locator('#backdrop');assert.equal(await el.getAttribute('src'),image);await el.evaluate(i=>i.decode());};
 const enter=async expected=>{await go('index.html');await page.locator('[data-page="journey"]').first().tap();await page.locator('#depart').tap();await stage(expected);await page.waitForFunction(()=>!!window.FiveVFiveGame&&!!window.ChengduAccessionUI);};
 const shot=async name=>{if(!offline&&process.env.DONG_183_DIR)await page.screenshot({path:path.join(process.env.DONG_183_DIR,name)});};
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
 const deploy=async(change={},scene=origin)=>{
  await seed({scene,size,storyEvents:{...old,xiangfanLetters:xiangfan,...change}});
  await page.evaluate(({k,name,style})=>{const q=JSON.parse(localStorage.getItem(k));q.playerOfficer={version:1,id:'case-172',name,style,rank:0,level:1,rebirth:0,fragments:0,xp:0,points:{str:0,int:0,lead:0,body:0,agi:0,charm:0}};localStorage.setItem(k,JSON.stringify(q));},{k:main,name:offline?'青蘭':'長明',style:offline?'謀':'武'});
  await enter(scene===ferry?'徐州城':scene);
 };
 const toFerry=async()=>{await speak('赴荒渡');await pick('確認赴荒渡');await stage(ferry);};
 const field='麥城外・夜渡',altar='成都郊壇';
 const done=()=>page.evaluate(()=>ChengduAccessionUI.completed());
 const names=['關羽','關平','周倉'],map=a=>Object.fromEntries(names.map((n,i)=>[n,a[i]]));
 const entries=Object.fromEntries(names.map(n=>[n,{state:'待查',match:'未合',checked:true}]));
 const liaison={arrived:true,ferrymanHeard:true,listAsked:true,entries,closed:'ferry-liaison-readback-v1'};
 const runId='old-173';
 const carry=branch==='loss'?{path:'loss',jingzhou:'loss',fates:map(['dead','dead','dead']),sources:map(['rear-guan-fall','rear-ping-fall','rear-zhou-fall'])}
  :branch==='captives'?{path:'prison',jingzhou:'captives',fates:map(['captured','captured','rescued']),sources:map(['post-guan-witness','post-ping-witness','post-zhou-return'])}
  :{path:'river',jingzhou:'rescue',fates:map(['rescued','captured','rescued']),sources:map(['river-guan-medical','river-ping-prison-list','river-zhou-medical'])};
 const route={arrived:true,ferrymanHeard:true,liaisonHeard:true,reported:true,wonRun:runId,last:{runId,outcome:'victory'},closed:{runId,...carry}};
 const toField=async()=>{await speak('赴麥城外');await pick('確認赴麥城外');await stage(field);};
 const toAltar=async()=>{await speak('赴成都郊壇');await pick('確認赴郊壇');await stage(altar);};
 const camp='閬中東征營',forest='夷陵山林',ticket='old-182',robe=offline?'keep':'change';
 const ceremony={status:'ceremonyRecorded',runId,jingzhou:carry.jingzhou};
 const watch={
  runId,jingzhou:carry.jingzhou,heard:true,briefed:true,route:robe,ticket,closed:ticket,
  ...(offline?{watchFirst:ticket,watchSecond:ticket,result:{subject:'張飛',status:'deadConfirmed',expedition:'otherAppointment',ticket}}:{aliveSeen:ticket,medicalNote:ticket,result:{subject:'張飛',status:'rescued',expedition:'convalescing',ticket}})
 };
 const goCamp=async(change={})=>{await seed({scene:camp,size,storyEvents:{...old,xiangfanLetters:xiangfan,jiangkouRollCall:liaison,maichengRoutes:route,chengduAccession:ceremony,langzhongWatch:watch,...change}});await enter(camp);};
 const depart=async()=>{await speak('赴夷陵');await pick('確認赴夷陵');await stage(forest);};
 const back=async place=>{await page.reload();assert.equal(await page.locator('#returnBattle').textContent(),'返回'+place);await page.locator('#returnBattle').tap();await page.waitForURL(u=>decodeURI(u.pathname).endsWith('/徐州劇情.html'));await stage(place);};
 const battle=()=>page.evaluate(()=>FiveVFiveGame.read().battle);
 const open=async()=>{await speak('迎敵');await pick('開始作戰');await page.waitForURL('**/battle.html?campaign=1');await page.waitForFunction(()=>!!window.FiveVFiveGame?.read().battle?.yilingRetreat);return battle();};
 const final=()=>page.evaluate(()=>YilingRetreatUI.result());
 const army=()=>page.evaluate(()=>{const s=FiveVFiveGame.read();return {inventory:s.items,party:s.party.map(u=>u.name),reserve:Object.keys(s.reserves||{}),collection:s.shop?.heroes,formation:s.formation,order:s.formationOrder,slots:s.formationCells,gear:s.equipment,world:FiveVFiveGame.worldCurrent()};});
 await go('index.html');if(offline){await page.waitForFunction(()=>!!navigator.serviceWorker.controller,null,{timeout:65000});await context.setOffline(true);}
 await goCamp({langzhongWatch:{...watch,closed:undefined}});await no('赴夷陵');
 await speak('參軍');await page.locator('#nextLine').tap();await page.reload();await stage(camp);await no('赴夷陵');await finish();await dismiss();
 const before=await profile(),beforeArmy=await army();
 await speak('赴夷陵');await pick('暫緩出發');await stage(camp);assert.deepEqual(await progress(),{});
 await depart();await asset('夷陵山林-v1.webp');await no('劉備');await no('迎敵');
 await speak('斥候');await finish();await speak('劉備');await finish();await no('迎敵');await speak('核右坡');await finish();
 let enemy=await open();assert.equal(enemy.terrain,'forest');assert.equal(enemy.noInstantDeath,true);assert.equal(await page.evaluate(()=>FiveVFiveGame.terrainBonus(FiveVFiveGame.read(),'火攻')),1.25);
 const hp=enemy.enemies.map(e=>e.hp);assert.deepEqual(hp,enemy.enemies.map(e=>e.max));assert.deepEqual(enemy.enemies.map(e=>[e.name,e.level]),[['林外刀卒',19],['韓當',21],['陸遜',22],['徐盛',21],['林外弓卒',18]]);
 const first=enemy.yilingRetreat.runId;await shot('夷陵山林-原生森林戰.png');
 await page.locator('#retreat').tap();await back(camp);assert.equal((await progress()).last.outcome,'retreat');assert.equal((await progress()).trailChecked,true);
 await depart();enemy=await open();assert.notEqual(enemy.yilingRetreat.runId,first);
 if(!offline){
  await page.evaluate(()=>{const g=FiveVFiveGame;g.setMode('auto');const s=g.read();s.party.forEach(u=>u.hp=0);localStorage.setItem(g.key,JSON.stringify(s));g.step();});
  await back(camp);assert.equal((await progress()).last.outcome,'defeat');assert.equal((await progress()).trailChecked,true);
  await goCamp({yilingRetreat:{caseRun:runId,branch,watchTicket:ticket,watchStatus:watch.result.status,heard:true,ordered:true,trailChecked:true}});await depart();enemy=await open();
 }
 assert.deepEqual(enemy.enemies.map(e=>e.hp),hp);
 const result=await page.evaluate(()=>{const g=FiveVFiveGame;g.setMode('auto');let n=0;while(!g.read().battle.outcome&&n++<2000)g.step();const s=g.read(),b=s.battle;return {won:b.outcome==='victory',coins:s.coins,round:b.round,reward:b.reward,loot:b.officerLootNames||[]};});
 assert(result.won);assert.deepEqual(result.loot,[]);assert.deepEqual(result.reward,{coins:273,xp:1239});assert.equal(result.coins,before.rewards.wallet.coins+273);
 await back(forest);await no('點後隊');await no('關平');assert.equal(await final(),null);
 await speak('走撤線');await pick('暫留原地');await no('點後隊');
 await speak('走撤線');await pick('確認走撤線');await page.locator('#nextLine').tap();await page.reload();await stage(forest);await no('點後隊');await finish();
 await speak('點後隊');await finish();assert.equal(await final(),null);
 const recover=branch==='loss'?[]:branch==='captives'?['關羽','關平']:['關平'];
 if(branch==='loss'){await no('核關平');await no('核關羽');await speak('核原簿');await finish();}
 else{
  for(const n of recover){await no('關平');await no('軍信使');await speak('核'+n);await finish();}
  assert.deepEqual(Object.keys((await progress()).recovered).sort(),[...recover].sort());
 }
 const actor=branch==='rescue'?'關平':'軍信使';const combatDone=await army();await speak(actor);
 assert.match(await page.locator('#line').textContent(),branch==='rescue'?/人已同使者下船/:branch==='captives'?/兩人已進醫營/:/原訃報/);
 await finish();await speak('參軍');await page.locator('#nextLine').tap();await page.reload();await stage(forest);assert.equal(await final(),null);
 await finish();await dismiss();const p=await progress(),status=await final();
 const effective={...carry.fates};for(const n of recover)effective[n]='rescued';
 assert.deepEqual(status,{caseRun:runId,branch,wonRun:p.wonRun,fates:effective,inCare:recover});
 for(const n of ['赴白帝','進白帝','領獎','迎敵','關平'])await no(n);
 await shot('夷陵山林-退隊清點結案.png');
 await travel('回閬中',camp);await depart();await speak('參軍');await finish();assert.deepEqual(await final(),status);
 const after=await profile();assert.deepEqual(after.storyEvents,{...before.storyEvents,yilingRetreat:await progress()});
 assert.deepEqual(after.unlocks,before.unlocks);assert.deepEqual(after.chests,before.chests);assert.deepEqual(after.rewards,{...before.rewards,wallet:{...before.rewards.wallet,coins:result.coins}});
 assert.deepEqual(await army(),combatDone);for(const k of ['party','reserve','collection','formation','order','slots','gear','world'])assert.deepEqual(beforeArmy[k],combatDone[k],k);
 for(const [n,count] of Object.entries(combatDone.inventory))assert(count<=(beforeArmy.inventory[n]||0),'no added item '+n);
 assert.deepEqual(bad,[]);assert.equal(await page.evaluate(k=>localStorage.getItem(k),defense),'{"sentinel":"other edition"}');
 console.log('PASS '+branch+' 真390×844 '+(offline?'全斷網':'線上')+'，原HP '+hp.join('/')+'／'+result.round+'回合，先真退線點人、只憑原俘與當面交接，不改原案/陣容或開白帝。');await context.close();
}
(async()=>{try{verifyPack();for(const [offline,branch] of [[false,'rescue'],[true,'captives'],[true,'loss']]){const b=await playwright.chromium.launch(bin?{executablePath:bin,args:['--no-sandbox']}:{channel:'msedge'});try{await run(b,offline,branch);}finally{await b.close();}}}finally{server.close();}})().catch(e=>{console.error(e);process.exitCode=1;});
