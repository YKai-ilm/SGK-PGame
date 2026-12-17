'use strict';
const assert=require('node:assert/strict'),crypto=require('node:crypto'),fs=require('node:fs'),path=require('node:path'),os=require('node:os');
let playwright;try{playwright=require('playwright');}catch{const user=path.join(os.homedir(),'.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright');playwright=require(fs.existsSync(user)?user:'/opt/codex/runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright');}
const PORT=process.env.PORT||'43282';process.env.PORT=PORT;
const server=require('./serve.cjs');
const main='sgk-swallow-interface-preview-v1',city='sgk-swallow-xuzhou-story-v1',party='sgk-swallow-party-v1',peach='sgk-swallow-taoyuan-dialogue-v1',defense='three-kingdoms-interface-preview-v1';
const prefix='http://127.0.0.1:'+PORT+'/swallow/';
const bin=process.env.BROWSER_EXECUTABLE;
const hash=b=>crypto.createHash('sha256').update(b).digest('hex');
function verifyPack(){
 const dist=path.resolve(__dirname,'../dist'),game=path.join(dist,'swallow'),source=path.join(__dirname,'handbook-world-scenes');
 const assets=JSON.parse(fs.readFileSync(path.join(game,'offline-manifest.json'))).assets;
 const scenes={'葭萌北口-v1.webp':'jiameng-north-gate.webp','馬超來書劇情.js':null};
 for(const [name,src] of Object.entries(scenes)){
  const data=fs.readFileSync(path.join(game,name)),entry=assets.find(a=>a.file===name);
  assert.equal(entry.bytes,data.length);assert.equal(entry.hash,hash(data));if(src)assert.equal(entry.hash,hash(fs.readFileSync(path.join(source,src))));
 }
 assert.equal(assets.find(a=>a.file==='葭萌北口-v1.webp').hash,'e4db6a196621949d785aa95c54e4fe6ec21564998a5746ae2d3b8e411c60d911');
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
 const progress=async()=> ((await profile()).storyEvents.machaoLetter||{});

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
 const enter=async expected=>{await go('index.html');await page.locator('[data-page="journey"]').first().tap();await page.locator('#depart').tap();await stage(expected);await page.waitForFunction(()=>!!window.FiveVFiveGame&&!!window.MachaoLetterUI);};
 const shot=async name=>{if(!offline&&process.env.DONG_152_DIR)await page.screenshot({path:path.join(process.env.DONG_152_DIR,name)});};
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
 const tent='雒城軍帳',gate='葭萌北口',run='old-143',eastRun='old-151';
 const confirmed={arrived:true,briefed:true,guardChecked:true,wonRun:run,last:{runId:run,outcome:'victory'},medicBriefed:true,fate:'recovering',fateRun:run,route:'rescue',treatedRun:run};
 const conference={arrived:true,briefed:true,ordered:true,northSent:true,eastSent:true,closed:true};
 const east={arrived:true,frontEntered:true,briefed:true,warned:true,prepared:true,wonRun:eastRun,last:{runId:eastRun,outcome:'victory'},released:true,assured:true,agreed:true,reported:true};
 const deploy=async(name=tent,phase=conference,base={})=>{
  await seed({scene:name,size:offline?5:4,storyEvents:{...storyEvents,luochengSignal:confirmed,luochengConference:phase,...(offline?{bajunParley:east}:{}),...base}});
  if(offline)await page.evaluate(k=>{const s=JSON.parse(localStorage.getItem(k));s.party[4].name='馬超';s.officers.馬超={level:19,stars:1,xp:41};s.shop={heroes:['馬超']};s.equipmentImported=true;s.equipment={story:{items:[{id:'prior-machao-spear',name:'舊槍',slot:'weapon',str:2,weapon:'槍'}],loadouts:{馬超:{weapon:'prior-machao-spear'}}}};localStorage.setItem(k,JSON.stringify(s));},party);
  await enter(name===gate?'徐州城':name);
 };
 const goGate=async()=>{await speak('赴北口');await pick('確認赴北口');await stage(gate);};
 const close=()=>page.evaluate(()=>MachaoLetterUI.completed());
 const status=()=>page.evaluate(()=>{const s=FiveVFiveGame.read();return {available:SwallowGrowth.names(s).includes('馬超'),story:SwallowGrowth.storyOnly('馬超',s),party:s.party.map(u=>u.name),reserve:Object.keys(s.reserves||{}),collection:s.shop?.heroes,formation:s.formation,order:s.formationOrder,slots:s.formationCells,gear:s.equipment,officer:s.officers?.馬超,items:s.items,battle:s.battle,coins:s.coins};});
 await go('index.html');if(offline){await page.waitForFunction(()=>!!navigator.serviceWorker.controller,null,{timeout:65000});await context.setOffline(true);}
 await deploy(gate);await no('守卒');
 await deploy(tent,{...conference,closed:false});await no('赴北口');
 await deploy();const before=await profile(),armyBefore=await status();
 assert.equal(armyBefore.available,offline);
 await speak('赴北口');await pick('稍後再去');await stage(tent);assert.deepEqual(await progress(),{});
 await goGate();await asset('葭萌北口-v1.webp');await no('馬超');
 await speak('守卒');await page.locator('#nextLine').tap();assert.match(await page.locator('#line').textContent(),/卸了兵甲/);await finish();
 await speak('馬超');await finish();await no('使者');
 await speak('請署名');await pick('稍後再議');assert.equal((await progress()).signed,undefined);
 await travel('回軍帳',tent);await no('核北路報');await goGate();
 await speak('請署名');await pick('請本人署名');await page.locator('#nextLine').tap();await page.reload();await stage(gate);
 assert.equal((await progress()).signed,undefined);await no('使者');await finish();assert.equal((await progress()).signed,true);
 await speak('使者');assert.match(await page.locator('#line').textContent(),/軍馬另冊/);await finish();assert.equal((await progress()).horsesLogged,true);
 assert.equal((await status()).available,offline);await no('迎敵');
 await speak('馬超');await page.locator('#nextLine').tap();assert.match(await page.locator('#line').textContent(),/願北守/);await page.reload();await stage(gate);
 assert.equal((await progress()).agreed,undefined);await finish();await dismiss();assert.equal(await close(),false);
 const gained=await status();assert.deepEqual(gained,{...armyBefore,available:true,story:!offline,...(offline?{}:{reserve:[...armyBefore.reserve,'馬超'],officer:{level:1,stars:1,xp:0}})});
 await shot('葭萌北口-本人同意手機驗證.png');
 for(const n of ['赴西門','進成都','領馬','迎敵'])await no(n);
 await travel('回軍帳',tent);await speak('北路已送');assert.match(await page.locator('#line').textContent(),/尚待回報/);await finish();
 await speak('核北路報');await page.locator('#nextLine').tap();await page.reload();await stage(tent);assert.equal(await close(),false);await finish();await dismiss();assert.equal(await close(),true);
 await speak('北報已核');assert.match(await page.locator('#line').textContent(),/不另重報/);await finish();
 await speak('北路已送');assert.match(await page.locator('#line').textContent(),/後續回報已入另冊/);await finish();
 await speak('東路已送');assert.match(await page.locator('#line').textContent(),offline?/後續回報已入另冊/:/尚待回報/);await finish();
 await speak('軍吏');assert.match(await page.locator('#line').textContent(),offline?/東路已到，北路已到/:/東路未到，北路已到/);await finish();
 await shot('雒城軍帳-北路已核手機驗證.png');
 for(const n of ['赴成都','出西門','成都城郊','領獎'])await no(n);
 assert.equal(await point('赴城郊').count(),offline?1:0,'only two authentic reports offer next scene');
 await speak('赴巴郡');await pick('確認赴江營');await stage('巴郡江營');await travel('回軍帳',tent);await goGate();
 await speak('馬超');assert.match(await page.locator('#line').textContent(),/不必重簽/);await finish();await travel('回軍帳',tent);
 const after=await profile();const {bajunParley,...rest}=after.storyEvents;const {bajunParley:eastBefore,...eventsBefore}=before.storyEvents;
 assert.deepEqual(rest,{...eventsBefore,machaoLetter:await progress()});
 assert.deepEqual(bajunParley,offline?eastBefore:{arrived:true});
 for(const k of ['rewards','unlocks','chests','storyFaction'])assert.deepEqual(after[k],before[k]);
 await travel('回山徑',mountain);await travel('回葭萌',jiameng);await no('龐統');
 if(!offline){
  await page.evaluate(k=>{const s=JSON.parse(localStorage.getItem(k));s.scene='內城';s.active=null;localStorage.setItem(k,JSON.stringify(s));},city);
  await enter('徐州城');await travel('編輯所','編輯所');await speak('編籍吏');await pick('進入編輯候選隊伍');
  await page.waitForURL(u=>u.searchParams.get('storyTeam')==='1');await page.locator('#armyFormation').selectOption('free');
  await page.locator('.swallow-grid button:not([disabled])').filter({hasNot:page.locator('.nameplate')}).first().tap();
  const c=page.locator('#armyCandidates').getByRole('button',{name:'馬超',exact:true});assert.equal(await c.count(),1);await c.tap();await page.locator('#applyFormation').tap();
  await page.waitForFunction(()=>FiveVFiveGame.read().party.some(u=>u.name==='馬超'));assert.equal((await status()).story,true);assert(!(await status()).collection.includes('馬超'));
  const receipt=await page.evaluate(k=>{const s=JSON.parse(localStorage.getItem(k));s.playerOfficer={version:1,id:'verify-152',name:'驗證君',style:'武',rank:0,level:1,rebirth:0,fragments:0,xp:0,points:{str:0,int:0,lead:0,body:0,agi:0,charm:0}};localStorage.setItem(k,JSON.stringify(s));return SwallowCampaign.claimAchievement('chapter-4-3')?.playerFragments;},main);
  assert.equal(receipt,10);const achieved=await profile();for(const f of ['story','battle'])assert(!achieved.unlocks[f].heroes.includes('馬超'));assert(!(await status()).collection.includes('馬超'));
 }
 assert.deepEqual(bad,[]);assert.equal(await page.evaluate(k=>localStorage.getItem(k),defense),'{"sentinel":"other edition"}');
 console.log('PASS '+(offline?'真首頁 390×844／SW完全斷網，舊有馬超舊槍與東路已報':'真首頁 390×844／東路未報也可獨立核北，新候補真編輯所及成就不回寫')+'；分開本人署名、軍馬與最後意願；不進成都、沒戰也沒贈馬。');
 await context.close();
}
(async()=>{try{verifyPack();for(const offline of [false,true]){const b=await playwright.chromium.launch(bin?{executablePath:bin,args:['--no-sandbox']}:{channel:'msedge'});try{await run(b,offline);}finally{await b.close();}}}finally{server.close();}})().catch(e=>{console.error(e);process.exitCode=1;});
