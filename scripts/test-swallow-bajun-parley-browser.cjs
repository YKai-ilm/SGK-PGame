'use strict';
const assert=require('node:assert/strict'),crypto=require('node:crypto'),fs=require('node:fs'),path=require('node:path'),os=require('node:os');
let playwright;try{playwright=require('playwright');}catch{const user=path.join(os.homedir(),'.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright');playwright=require(fs.existsSync(user)?user:'/opt/codex/runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright');}
const PORT=process.env.PORT||'43281';process.env.PORT=PORT;
const server=require('./serve.cjs');
const main='sgk-swallow-interface-preview-v1',city='sgk-swallow-xuzhou-story-v1',party='sgk-swallow-party-v1',peach='sgk-swallow-taoyuan-dialogue-v1',defense='three-kingdoms-interface-preview-v1';
const prefix='http://127.0.0.1:'+PORT+'/swallow/';
const bin=process.env.BROWSER_EXECUTABLE;
const hash=b=>crypto.createHash('sha256').update(b).digest('hex');
function verifyPack(){
 const dist=path.resolve(__dirname,'../dist'),game=path.join(dist,'swallow'),source=path.join(__dirname,'handbook-world-scenes');
 const assets=JSON.parse(fs.readFileSync(path.join(game,'offline-manifest.json'))).assets;
 const scenes={'巴郡江營-v1.webp':'bajun-river-camp.webp','巴郡江岸-v1.webp':'bajun-riverbank.webp','巴郡釋嚴顏劇情.js':null};
 for(const [name,src] of Object.entries(scenes)){
  const data=fs.readFileSync(path.join(game,name)),entry=assets.find(a=>a.file===name);
  assert.equal(entry.bytes,data.length);assert.equal(entry.hash,hash(data));if(src)assert.equal(entry.hash,hash(fs.readFileSync(path.join(source,src))));
 }
 assert.equal(assets.find(a=>a.file==='巴郡江岸-v1.webp').hash,'575a08fb7947adabf1d5b52c76561e4b3e6ebfdd61616393177fa913037924f3');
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
 const progress=async()=> ((await profile()).storyEvents.bajunParley||{});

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
 const enter=async expected=>{await go('index.html');await page.locator('[data-page="journey"]').first().tap();await page.locator('#depart').tap();await stage(expected);await page.waitForFunction(()=>!!window.FiveVFiveGame&&!!window.BajunParleyUI);};
 const shot=async name=>{if(!offline&&process.env.DONG_151_DIR)await page.screenshot({path:path.join(process.env.DONG_151_DIR,name)});};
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
 const tent='雒城軍帳',camp='巴郡江營',shore='巴郡江岸',run='old-143',size=offline?5:4;
 const readySignal={arrived:true,briefed:true,guardChecked:true,wonRun:run,last:{runId:run,outcome:'victory'},medicBriefed:true,fate:'recovering',fateRun:run,route:'rescue',treatedRun:run};
 const conference={arrived:true,briefed:true,ordered:true,northSent:true,eastSent:true,closed:true};
 const northPrior=offline?{machaoLetter:{arrived:true,briefed:true,heard:true,signed:true,horsesLogged:true,agreed:true,northReport:true}}:{};
 const deploy=async(change={})=>{await seed({scene:tent,size,storyEvents:{...storyEvents,luochengSignal:readySignal,luochengConference:conference,...northPrior,...change}});
  if(offline)await page.evaluate(k=>{const s=JSON.parse(localStorage.getItem(k));s.formation='backwater';s.party[4].name='嚴顏';s.shop={heroes:['嚴顏']};s.officers.嚴顏={level:15,stars:1,xp:9};s.equipmentImported=true;s.equipment={story:{items:[{id:'prior-yanyan-sword',name:'舊刀',slot:'weapon',str:2,weapon:'刀'}],loadouts:{嚴顏:{weapon:'prior-yanyan-sword'}}}};localStorage.setItem(k,JSON.stringify(s));},party);
  await enter(tent);
 };
 const toCamp=async()=>{await speak('赴巴郡');await pick('確認赴江營');await stage(camp);};
 const toShore=async()=>{await speak('赴江岸');await pick('確認赴江岸');await stage(shore);};
 const battle=()=>page.evaluate(()=>FiveVFiveGame.read().battle);
 const status=()=>page.evaluate(()=>{const s=FiveVFiveGame.read();return {available:SwallowGrowth.names(s).includes('嚴顏'),story:SwallowGrowth.storyOnly('嚴顏',s),party:s.party.map(u=>u.name),reserve:Object.keys(s.reserves||{}),collection:s.shop?.heroes,formation:s.formation,order:s.formationOrder,slots:s.formationCells,gear:s.equipment,officer:s.officers?.嚴顏};});
 const close=()=>page.evaluate(()=>BajunParleyUI.completed());
 const open=async()=>{await speak('迎敵');await pick('開始作戰');await page.waitForURL('**/battle.html?campaign=1');await page.waitForFunction(()=>!!window.FiveVFiveGame?.read().battle?.bajunParley);return battle();};
 const back=async place=>{await page.reload();assert.equal(await page.locator('#returnBattle').textContent(),'返回'+place);await page.locator('#returnBattle').tap();await page.waitForURL(u=>decodeURI(u.pathname).endsWith('/徐州劇情.html'));await stage(place);};
 await go('index.html');if(offline){await page.waitForFunction(()=>!!navigator.serviceWorker.controller,null,{timeout:65000});await context.setOffline(true);}
 await deploy({luochengConference:{...conference,closed:false}});await no('赴巴郡');
 await deploy(); const before=await profile(),original=await status();
 await speak('赴巴郡');await pick('稍後再去');await stage(tent);assert.deepEqual(await progress(),{});
 await toCamp();await asset('巴郡江營-v1.webp');await no('東路回報');await speak('赴江岸');await pick('暫留江營');await stage(camp);
 await toShore();await asset('巴郡江岸-v1.webp');await no('迎敵');await speak('蜀軍前鋒');await finish();
 await speak('嚴顏');await finish();await speak('軍吏');await page.locator('#nextLine').tap();await page.reload();await stage(shore);await no('迎敵');await finish();
 await speak('迎敵');await pick('稍作整備');assert.equal(await battle(),null);
 let b=await open();assert.equal(b.terrain,'water');assert.equal(b.noInstantDeath,true);assert.deepEqual(b.enemies.map(x=>[x.name,x.level,x.weapon]),[['護岸刀卒',16,'刀'],['嚴顏',19,'刀'],['護岸槍卒',16,'槍'],['護岸弓卒',15,'弓']]);
 assert.deepEqual(b.enemies.map(u=>[u.hp,u.max]),[1311,1663,1311,1284].map(n=>[n,n]));
 const hp=b.enemies.map(u=>u.hp);assert(!(await page.evaluate(()=>FiveVFiveGame.retreatBlocked(FiveVFiveGame.read()))));
 await shot('巴郡江岸原生水域戰-手機驗證.png');
 const id=b.bajunParley.runId;await page.locator('#retreat').tap();await back(camp);
 assert.equal((await progress()).last.outcome,'retreat');assert.equal((await progress()).prepared,true);await no('東路回報');
 assert.equal((await status()).formation,original.formation);
 await toShore();b=await open();assert.notEqual(b.bajunParley.runId,id);
 if(!offline){
  await page.evaluate(()=>{const g=FiveVFiveGame;g.setMode('auto');const s=g.read();s.party.forEach(u=>u.hp=0);localStorage.setItem(g.key,JSON.stringify(s));g.step();});
  await back(camp);assert.equal((await progress()).last.outcome,'defeat');assert.equal((await progress()).prepared,true);
  await deploy({bajunParley:{arrived:true,frontEntered:true,briefed:true,warned:true,prepared:true}});
  await toCamp();await toShore();b=await open();
 }
 assert.deepEqual(b.enemies.map(u=>u.hp),hp);
 const result=await page.evaluate(()=>{const g=FiveVFiveGame;g.setMode('auto');let n=0;while(!g.read().battle.outcome&&n++<2000)g.step();const s=g.read(),b=s.battle;return {won:b.outcome==='victory',coins:s.coins,round:b.round,reward:b.reward,loot:b.officerLootNames||[]};});
 assert.equal(result.won,true);assert.deepEqual(result.loot,[]);assert(result.reward.coins>0&&result.reward.xp>0);assert.equal(result.coins,before.rewards.wallet.coins+result.reward.coins);
 await back(shore);await no('嚴顏');await no('安置守軍');assert.equal((await status()).available,offline);assert.equal(await close(),false);
 await speak('鬆繩');await finish();await no('嚴顏');assert.equal((await progress()).released,true);
 await speak('安置守軍');assert.match(await page.locator('#line').textContent(),/分冊/);await finish();
 const battleDone=await status();if(offline){assert.deepEqual(battleDone.gear,original.gear);assert.deepEqual(battleDone.gear.story.loadouts.嚴顏,{weapon:'prior-yanyan-sword'});}
 await speak('嚴顏');await page.locator('#nextLine').tap();await page.reload();await stage(shore);
 assert.equal((await progress()).agreed,undefined);await finish();await dismiss();
 const recruited=await status();assert.deepEqual(recruited,{...battleDone,available:true,story:!offline,...(offline?{}:{reserve:[...battleDone.reserve,'嚴顏'],officer:{level:1,stars:1,xp:0}})});assert.equal(await close(),false);
 for(const n of ['入巴郡城','去北岸渡口','領獎','赴葭萌北口'])await no(n);
 await travel('回江營',camp);await speak('東路回報');await page.locator('#nextLine').tap();
 assert.match(await page.locator('#line').textContent(),offline?/北路先前的回報留在另一冊/:/北路還未回報/);
 assert.equal(await close(),false);await page.reload();await stage(camp);assert.equal(await close(),false);await finish();await dismiss();assert.equal(await close(),true);
 await shot('巴郡江營-東路回報手機驗證.png');
 await travel('回軍帳',tent);await toCamp();await speak('東路回報');assert.match(await page.locator('#line').textContent(),/不是北路回報/);await finish();
 const after=await profile();assert.deepEqual(after.storyEvents,{...before.storyEvents,bajunParley:await progress()});assert.deepEqual(after.unlocks,before.unlocks);assert.deepEqual(after.chests,before.chests);
 if(!offline){
  await page.evaluate(k=>{const s=JSON.parse(localStorage.getItem(k));s.scene='內城';s.active=null;localStorage.setItem(k,JSON.stringify(s));},city);
  await enter('徐州城');await travel('編輯所','編輯所');await speak('編籍吏');await pick('進入編輯候選隊伍');
  await page.waitForURL(u=>u.searchParams.get('storyTeam')==='1');await page.locator('#armyFormation').selectOption('free');
  await page.locator('.swallow-grid button:not([disabled])').filter({hasNot:page.locator('.nameplate')}).first().tap();
  const c=page.locator('#armyCandidates').getByRole('button',{name:'嚴顏',exact:true});assert.equal(await c.count(),1);await c.tap();await page.locator('#applyFormation').tap();
  await page.waitForFunction(()=>FiveVFiveGame.read().party.some(u=>u.name==='嚴顏'));const picked=await status();assert.equal(picked.story,true);assert(!picked.collection.includes('嚴顏'));assert.equal(picked.party.filter(n=>n==='嚴顏').length,1);
  const fragments=await page.evaluate(k=>{const q=JSON.parse(localStorage.getItem(k));q.playerOfficer={version:1,id:'verify-151',name:'驗證君',style:'武',rank:0,level:1,rebirth:0,fragments:0,xp:0,points:{str:0,int:0,lead:0,body:0,agi:0,charm:0}};localStorage.setItem(k,JSON.stringify(q));return SwallowCampaign.claimAchievement('chapter-4-3')?.playerFragments;},main);
  assert.equal(fragments,10); const awarded=await profile();assert(!awarded.unlocks.story.heroes.includes('嚴顏'));assert(!awarded.unlocks.battle.heroes.includes('嚴顏'));assert(!(await status()).collection.includes('嚴顏'));
  await page.reload();await page.waitForFunction(()=>!!window.FiveVFiveGame);assert.equal((await status()).party.filter(n=>n==='嚴顏').length,1);
 }
 assert.deepEqual(bad,[]);assert.equal(await page.evaluate(k=>localStorage.getItem(k),defense),'{"sentinel":"other edition"}');
 console.log('PASS '+(offline?'真首頁390×844／SW全斷網，舊有嚴顏滿隊、背水可撤且保留已完成北路':'真首頁390×844／撤敗重試，嚴顏空白候補與真編輯所')+'；敵原HP='+hp.join('/')+'、第'+result.round+'回合、'+result.reward.coins+'金/'+result.reward.xp+'經驗；只東路回報。');
 await context.close();
}
(async()=>{try{verifyPack();for(const offline of [false,true]){const b=await playwright.chromium.launch(bin?{executablePath:bin,args:['--no-sandbox']}:{channel:'msedge'});try{await run(b,offline);}finally{await b.close();}}}finally{server.close();}})().catch(e=>{console.error(e);process.exitCode=1;});
