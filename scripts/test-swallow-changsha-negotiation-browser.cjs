'use strict';
const assert=require('node:assert/strict'),crypto=require('node:crypto'),fs=require('node:fs'),path=require('node:path'),os=require('node:os');
let playwright;try{playwright=require('playwright');}catch{const user=path.join(os.homedir(),'.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright');playwright=require(fs.existsSync(user)?user:'/opt/codex/runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright');}
const PORT=process.env.PORT||'43193';process.env.PORT=PORT;
const server=require('./serve.cjs');
const main='sgk-swallow-interface-preview-v1',city='sgk-swallow-xuzhou-story-v1',party='sgk-swallow-party-v1',peach='sgk-swallow-taoyuan-dialogue-v1',defense='three-kingdoms-interface-preview-v1';
const prefix='http://127.0.0.1:'+PORT+'/swallow/';
const bin=process.env.BROWSER_EXECUTABLE;
const hash=b=>crypto.createHash('sha256').update(b).digest('hex');
function verifyPack(){
 const dist=path.resolve(__dirname,'../dist'),game=path.join(dist,'swallow'),source=path.join(__dirname,'handbook-world-scenes');
 const assets=JSON.parse(fs.readFileSync(path.join(game,'offline-manifest.json'))).assets;
 const scenes={'長沙城外-v1.webp':'changsha-outskirts.webp','長沙兩將劇情.js':null};
 for(const [name,src] of Object.entries(scenes)){
  const data=fs.readFileSync(path.join(game,name)),entry=assets.find(a=>a.file===name);
  assert.equal(entry.bytes,data.length);assert.equal(entry.hash,hash(data));if(src)assert.equal(entry.hash,hash(fs.readFileSync(path.join(source,src))));
 }
 assert.equal(assets.find(a=>a.file==='長沙城外-v1.webp').hash,'93621b7bb9b6a42c10a084170dc99c102f22f5057b8b654459a3cdcb2ee86792');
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
 const progress=async()=> ((await profile()).storyEvents.changshaNegotiation||{});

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
 const enter=async expected=>{await go('index.html');await page.locator('[data-page="journey"]').first().tap();await page.locator('#depart').tap();await stage(expected);await page.waitForFunction(()=>!!window.FiveVFiveGame&&!!window.ChangshaNegotiationUI);};
 const shot=async name=>{if(!offline&&process.env.DONG_133_DIR)await page.screenshot({path:path.join(process.env.DONG_133_DIR,name)});};
 const no=async label=>assert.equal(await point(label).count(),0,label);
 const dismiss=async()=>{if(await menu('關閉').count())await pick('關閉');};






 const gate='樊城南門外',landing='江陵南渡',valley='荊南河谷',front='長沙城外';
 const valleyWin={arrived:true,briefed:true,noticeArranged:true,noticeDelivered:true,guardChecked:true,wonRun:'old-132',last:{runId:'old-132',outcome:'victory'},grainReturned:true,ferryLedgerRecorded:true};
 const prior={...flags,xinyeRetreat:{arrived:true,briefed:true,prepared:true,wonRun:'old-103',last:{runId:'old-103',outcome:'victory'},escorted:true,reported:true},fanchengEvacuation:{phase:'missing'},changbanRescue:{arrived:true,scattered:true,detour:true,fence:true,checked:true,wonRun:'old-112',last:{runId:'old-112',outcome:'victory'},reached:true,childDelivered:true},changbanRollCall:{phase:'heard'},chaisangCouncil:{phase:'ready'},redCliffsEscort:{arrived:true,briefed:true,prepared:true,wonRun:'old-122',last:{runId:'old-122',outcome:'victory'},checked:true,reported:true},huarongRelief:{phase:'closed'},jianglingCouncil:{phase:'filed',readReplies:{武陵:true,長沙:true,桂陽:true,零陵:true}}};
 const depart=async()=>{await speak('赴長沙');assert.match(await page.locator('#menu[open]').textContent(),/不進長沙城/);await pick('確認赴長沙城外');await stage(front);};
 const battle=()=>page.evaluate(()=>FiveVFiveGame.read().battle);
 const open=async()=>{await speak('迎敵');await pick('開始作戰');await page.waitForURL('**/battle.html?campaign=1');await page.waitForFunction(()=>!!window.FiveVFiveGame?.read().battle?.changshaNegotiation);return battle();};
 const back=async place=>{await page.reload();assert.equal(await page.locator('#returnBattle').textContent(),'返回'+place);await page.locator('#returnBattle').tap();await page.waitForURL(u=>decodeURI(u.pathname).endsWith('/徐州劇情.html'));await stage(place);};
 const roster=()=>page.evaluate(()=>{
  const g=FiveVFiveGame,s=g.read(),names=SwallowGrowth.names(s);
  return {party:s.party.map(x=>x.name),reserves:Object.keys(s.reserves).sort(),support:s.support,formation:s.formation,order:s.formationOrder,slots:s.formationCells,battle:s.battle,items:s.items,shop:s.shop,world:g.worldCurrent(),
   eligibility:['黃忠','魏延','趙雲'].map(n=>[n,names.includes(n),SwallowGrowth.storyOnly(n,s)]),
   oldHuang:s.party.find(x=>x.name==='黃忠'),oldWei:s.reserves.魏延,equipment:s.equipment,officers:s.officers};
 });
 const status=async()=>Object.fromEntries((await roster()).eligibility.map(([n,available,story])=>[n,{available,story}]));
 await go('index.html');if(offline){await page.waitForFunction(()=>!!navigator.serviceWorker.controller,null,{timeout:65000});await context.setOffline(true);}
 await seed({scene:front,storyEvents:{...prior,southernValley:{...valleyWin,ferryLedgerRecorded:false,reported:true},changshaNegotiation:{arrived:true}}});await enter('徐州城');await no('黃忠');
 await seed({scene:valley,storyEvents:{...prior,southernValley:valleyWin}});await enter(valley);await no('赴長沙');
 await speak('郡吏');await page.locator('#nextLine').tap();await page.reload();await stage(valley);await no('赴長沙');await finish();await dismiss();await point('赴長沙').waitFor();
 const size=offline?5:4,storyEvents={...prior,southernValley:{...valleyWin,reported:true}};
 const startSave=async extra=>{await seed({scene:valley,size,storyEvents:{...storyEvents,...extra}});await enter(valley);};
 await startSave({});
 if(offline){
  await page.evaluate(k=>{
   const g=FiveVFiveGame,s=g.read(),p=JSON.parse(localStorage.getItem(k));
   p.unlocks.story.heroes.push('黃忠');p.unlocks.battle.heroes.push('黃忠');localStorage.setItem(k,JSON.stringify(p));
   s.party[4]={name:'黃忠',hp:450,max:600,xp:127,growthVersion:1};s.shop.heroes.push('黃忠');s.officers.黃忠={level:10,stars:2,xp:127};
   s.reserves.魏延={name:'魏延',hp:290,max:520,xp:75,growthVersion:1};s.officers.魏延={level:9,stars:2,xp:75};
   s.equipment.story.items.push({id:'fixture-bow-prior',name:'舊弓',slot:'weapon',str:2,weapon:'弓'});
   s.equipment.story.loadouts.黃忠={weapon:'fixture-bow-prior'};localStorage.setItem(g.key,JSON.stringify(s));
  },main);
  await page.reload();await stage(valley);await page.waitForFunction(()=>!!window.FiveVFiveGame&&!!window.ChangshaNegotiationUI);
 }
 const game=await roster(),before=await profile();assert.equal(game.party.length,size);
 if(!offline){assert.equal((await status()).黃忠.available,false);assert.equal((await status()).魏延.available,false);}
 await speak('赴長沙');await pick('稍後再去');await stage(valley);assert.deepEqual(await progress(),{});
 await depart();await asset('長沙城外-v1.webp');await shot('長沙城外-初到手機驗證.png');for(const n of ['蜀軍使節','軍吏','魏延','迎敵','入城'])await no(n);
 await speak('看閉門');await finish();await stage(front);
 await speak('黃忠');assert.match(await page.locator('#line').textContent(),/百姓所託/);await finish();
 await speak('蜀軍使節');assert.match(await page.locator('#line').textContent(),/私糧照舊/);await finish();
 await speak('軍吏');await page.locator('#nextLine').tap();await page.reload();await stage(front);await no('迎敵');await finish();assert.equal((await progress()).prepared,true);
 await speak('看糧車');await finish();assert.equal((await progress()).weiAgreed,undefined);
 await speak('迎敵');await pick('稍作整備');assert.equal(await battle(),null);
 await travel('回河谷',valley);await depart();
 let b=await open();assert.deepEqual(b.enemies.map(x=>[x.name,x.level,x.hp,x.weapon]),[['黃忠',19,1688,'弓']]);
 assert.equal(b.terrain,'plain');assert.equal(b.noInstantDeath,true);assert.equal(b.returnPage,'徐州劇情.html');assert.equal(b.reinforcements,undefined);
 if(offline){const during=await roster();assert.equal(during.party[4],'黃忠');assert.equal(during.oldHuang.level,game.oldHuang.level);assert.deepEqual(during.equipment,game.equipment);}
 if(!offline){
  await shot('長沙城外原生一戰-手機驗證.png');const first=b.changshaNegotiation.runId;await page.reload();assert.equal((await battle()).changshaNegotiation.runId,first);
  assert.equal(await page.evaluate(()=>ChangshaNegotiation.settle('fake','victory',999999)),false);
  await page.locator('#retreat').tap();await back(valley);assert.equal((await progress()).last.outcome,'retreat');assert.equal((await progress()).prepared,true);
  await depart();b=await open();assert.notEqual(b.changshaNegotiation.runId,first);
  await page.evaluate(()=>{const g=FiveVFiveGame;g.setMode('auto');const s=g.read();s.party.forEach(u=>u.hp=0);localStorage.setItem(g.key,JSON.stringify(s));g.step();});
  await back(valley);assert.equal((await progress()).last.outcome,'defeat');assert.equal((await progress()).prepared,true);
  await startSave({changshaNegotiation:{arrived:true,briefed:true,terms:true,prepared:true}});await depart();b=await open();
 }
 const result=await page.evaluate(()=>{const g=FiveVFiveGame;g.setMode('auto');let n=0;while(!g.read().battle.outcome&&n++<2000)g.step();const s=g.read(),b=s.battle;return {won:b.outcome==='victory',coins:s.coins,round:b.round,reward:b.reward,loot:b.officerLootNames||[],items:s.items};});
 assert.equal(result.won,true);assert.deepEqual(result.loot,[]);assert.equal(result.coins,before.rewards.wallet.coins+66);assert.equal(result.reward.coins,66);assert.equal(result.reward.xp,300);
 await back(front);await no('迎敵');await no('入城');assert.equal((await progress()).huangAgreed,undefined);assert.equal((await progress()).weiAgreed,undefined);
 const afterBattle=await roster();
 if(!offline){assert.equal((await status()).黃忠.available,false);assert.equal((await status()).魏延.available,false);}
 const first=offline?'魏延':'黃忠',second=offline?'黃忠':'魏延',firstFlag=offline?'weiAgreed':'huangAgreed',secondFlag=offline?'huangAgreed':'weiAgreed';
 await speak(first);assert.match(await page.locator('#line').textContent(),offline?/倉匙/:/三日一清點/);await page.locator('#nextLine').tap();await page.reload();await stage(front);
 assert.equal((await progress())[firstFlag],undefined);await finish();await dismiss();assert.equal((await progress())[firstFlag],true);assert.equal((await progress())[secondFlag],undefined);assert.equal(await page.evaluate(()=>ChangshaNegotiationUI.completed()),false);await no('赴桂陽');
 if(!offline){const v=await status();assert.deepEqual(v.黃忠,{available:true,story:true});assert.deepEqual(v.魏延,{available:false,story:false});}
 await travel('回河谷',valley);await depart();assert.equal((await progress())[firstFlag],true);
 await speak(second);await finish();await dismiss();assert.equal(await page.evaluate(()=>ChangshaNegotiationUI.completed()),true);await speak('赴桂陽');await pick('稍後再去');await stage(front);assert.equal((await profile()).storyEvents.guiyangSettlement,undefined);await shot('長沙城外-兩將同意手機驗證.png');
 const v=await status();assert.deepEqual(v.黃忠,{available:true,story:!offline});assert.deepEqual(v.魏延,{available:true,story:!offline});assert.deepEqual(v.趙雲,{available:true,story:true});
 for(const n of ['迎敵','入城','桂陽郡署','領倉匙','處決','領獎'])await no(n);
 await speak(first);await finish();
 const afterTalk=await roster();
 for(const k of ['party','support','formation','order','slots','battle','items','shop','world','equipment'])assert.deepEqual(afterTalk[k],afterBattle[k],k);
 if(offline){
  for(const k of ['oldHuang','oldWei'])assert.deepEqual(afterTalk[k],afterBattle[k],k+' after recruitment');
  assert.deepEqual((await progress()).alreadyRostered,{魏延:true});
  assert.deepEqual(afterTalk.equipment,game.equipment);assert.equal(afterTalk.party[4],'黃忠');
 }
 const profileAfter=await profile();assert.deepEqual(profileAfter.storyEvents,{...before.storyEvents,changshaNegotiation:await progress()});
 assert.deepEqual(profileAfter.rewards,{...before.rewards,wallet:{...before.rewards.wallet,coins:result.coins}});
 for(const k of ['unlocks','chests','storyFaction'])assert.deepEqual(profileAfter[k],before[k]);
 await travel('回河谷',valley);await travel('回南渡',landing);await travel('回華容','華容道');await travel('回水寨','赤壁水寨');await travel('回柴桑','柴桑江營');await travel('回橋頭','長坂橋頭');await travel('回後隊','坡下後隊');await travel('回坡下','長坂坡下');await travel('回樊城南門',gate);
 if(!offline){
  // Keep the actual earned profile; isolate the old-city location as a test fixture instead of retesting all earlier links.
  await page.evaluate(k=>{const s=JSON.parse(localStorage.getItem(k));s.scene='內城';s.active=null;localStorage.setItem(k,JSON.stringify(s));},city);
  await enter('徐州城');await travel('編輯所','編輯所');await speak('編籍吏');await pick('進入編輯候選隊伍');
  await page.waitForURL(u=>u.searchParams.get('storyTeam')==='1');await page.locator('#armyFormation').selectOption('free');
  const empty=page.locator('.swallow-grid button:not([disabled])').filter({hasNot:page.locator('.nameplate')}).first();await empty.tap();
  const c=page.locator('#armyCandidates');
  assert.equal(await c.getByRole('button',{name:'黃忠',exact:true}).count(),1);
  assert.equal(await c.getByRole('button',{name:'魏延',exact:true}).count(),1);
  await shot('真編輯所-兩名候補手機驗證.png');await c.getByRole('button',{name:'黃忠',exact:true}).tap();await page.locator('#applyFormation').tap();
  await page.waitForFunction(()=>FiveVFiveGame.read().party.some(u=>u.name==='黃忠'));assert.equal((await status()).黃忠.story,true);
  const receipt=await page.evaluate(k=>{
   const s=JSON.parse(localStorage.getItem(k));s.playerOfficer={version:1,id:'verify-133',name:'驗證君',style:'武',rank:0,level:1,rebirth:0,fragments:0,xp:0,points:{str:0,int:0,lead:0,body:0,agi:0,charm:0}};
   localStorage.setItem(k,JSON.stringify(s));return SwallowCampaign.claimAchievement('chapter-4-3')?.playerFragments;
  },main);
  assert.equal(receipt,10);const p=await profile();
  for(const name of ['黃忠','魏延','趙雲']){assert(!(p.unlocks.story.heroes||[]).includes(name));assert(!(p.unlocks.battle.heroes||[]).includes(name));assert(!(await roster()).shop.heroes.includes(name));}
  await page.reload();await page.waitForFunction(()=>!!window.FiveVFiveGame);assert.equal((await roster()).party.filter(x=>x==='黃忠').length,1);
 }
 assert.deepEqual(bad,[]);assert.equal(await page.evaluate(k=>localStorage.getItem(k),defense),'{"sentinel":"other edition"}');
 console.log('PASS '+(offline?'SW完全斷網滿隊／舊已收藏黃忠、舊候補魏延':'真首頁390×844／原生退敗／兩空白候補／真編輯所／成就防回寫')+' '+size+'人對黃忠原HP1688 第'+result.round+'回合真勝，普通66金/300XP；兩人分談，非勝即招，不重卡、不擅破門、無13-4。');await context.close();
}
(async()=>{try{verifyPack();for(const offline of [false,true]){const b=await playwright.chromium.launch(bin?{executablePath:bin,args:['--no-sandbox']}:{channel:'msedge'});try{await run(b,offline);}finally{await b.close();}}}finally{server.close();}})().catch(e=>{console.error(e);process.exitCode=1;});
