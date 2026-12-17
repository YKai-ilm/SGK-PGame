'use strict';
const assert=require('node:assert/strict'),crypto=require('node:crypto'),fs=require('node:fs'),path=require('node:path'),os=require('node:os');
let playwright;try{playwright=require('playwright');}catch{const user=path.join(os.homedir(),'.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright');playwright=require(fs.existsSync(user)?user:'/opt/codex/runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright');}
const PORT=process.env.PORT||'43122';process.env.PORT=PORT;
const server=require('./serve.cjs');
const main='sgk-swallow-interface-preview-v1',city='sgk-swallow-xuzhou-story-v1',party='sgk-swallow-party-v1',peach='sgk-swallow-taoyuan-dialogue-v1',defense='three-kingdoms-interface-preview-v1';
const prefix='http://127.0.0.1:'+PORT+'/swallow/';
const bin=process.env.BROWSER_EXECUTABLE;
const hash=b=>crypto.createHash('sha256').update(b).digest('hex');
function verifyPack(){
 const dist=path.resolve(__dirname,'../dist'),game=path.join(dist,'swallow'),source=path.join(__dirname,'handbook-world-scenes');
 const assets=JSON.parse(fs.readFileSync(path.join(game,'offline-manifest.json'))).assets;
 const scenes={'長坂坡下-v1.webp':'changban-footpath.webp','坡下後隊接應處-v1.webp':'changban-rearguard.webp','坡下找車劇情.js':null};
 for(const [name,src] of Object.entries(scenes)){
  const data=fs.readFileSync(path.join(game,name)),entry=assets.find(a=>a.file===name);
  assert.equal(entry.bytes,data.length);assert.equal(entry.hash,hash(data));if(src)assert.equal(entry.hash,hash(fs.readFileSync(path.join(source,src))));
 }
 assert.equal(assets.find(a=>a.file==='長坂坡下-v1.webp').hash,'4c710d1b17d54cf61a9fa1a7cb49865e9fb75b8e630a19a0e1cb6c1b633f5b0e');
 assert.equal(assets.find(a=>a.file==='坡下後隊接應處-v1.webp').hash,'0b1915c87c1b698edbeda8a8333b6a74670d2f54547234e2ac1c0134e64f912e');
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
 const progress=async()=> ((await profile()).storyEvents.changbanRescue||{});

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
 const enter=async expected=>{await go('index.html');await page.locator('[data-page="journey"]').first().tap();await page.locator('#depart').tap();await stage(expected);await page.waitForFunction(()=>!!window.FiveVFiveGame&&!!window.ChangbanRescueUI);};
 const shot=async name=>{if(!offline&&process.env.DONG_112_DIR)await page.screenshot({path:path.join(process.env.DONG_112_DIR,name)});};
 const no=async label=>assert.equal(await point(label).count(),0,label);
 const dismiss=async()=>{if(await menu('關閉').count())await pick('關閉');};


 const gate='樊城南門外',slope='長坂坡下',rear='坡下後隊';
 const prior={...flags,xinyeRetreat:{arrived:true,briefed:true,prepared:true,wonRun:'old-103',last:{runId:'old-103',outcome:'victory'},escorted:true,reported:true}};
 const depart=async()=>{await speak('赴長坂坡下');await pick('確認赴長坂坡下');await stage(slope);};
 const back=async place=>{await page.reload();assert.equal(await page.locator('#returnBattle').textContent(),'返回'+place);await page.locator('#returnBattle').tap();await page.waitForURL(u=>decodeURI(u.pathname).endsWith('/徐州劇情.html'));await stage(place);};
 const combat=()=>page.evaluate(()=>{const s=FiveVFiveGame.read();return {battle:s.battle,party:s.party,reserves:s.reserves,support:s.support,sp:s.sp,spMax:s.spMax,formation:s.formation,order:s.formationOrder,cells:s.formationCells,equipment:s.equipment,shop:s.shop,fieldEffects:s.fieldEffects,items:s.items,coins:s.coins,world:FiveVFiveGame.worldCurrent()};});
 const start=async displaced=>{await speak('迎敵');const msg=await page.locator('#menu[open]').textContent();if(displaced)assert.match(msg,new RegExp('暫代'+displaced));await pick('開始作戰');await page.waitForURL('**/battle.html?campaign=1');await page.waitForFunction(()=>!!window.FiveVFiveGame?.read().battle?.changbanRescue);return combat();};
 const configure=async (variant,dead=false)=>page.evaluate(({variant,dead})=>{
  const g=FiveVFiveGame,s=g.read(), guest=s.reserves.趙雲;
  if(!guest)throw Error('9-3 未產生趙雲故事候補');if(dead)guest.hp=0;
  s.officers.趙雲={level:10,stars:2,xp:80};guest.xp=80;
  s.combatSuppliesV2=true;s.items.revivalPill=2;
  if(variant==='owned-active'){guest.hp=Math.max(1,guest.hp-85);s.party.push(guest);s.formationOrder.push(s.party.length-1);delete s.reserves.趙雲;s.shop.heroes.push('趙雲');}
  if(variant==='full-support'||variant==='full-quartermaster'){
   s.support={strategist:'趙雲',quartermaster:null};s.formation='line';s.formationCells=[5,6,7,8,9];s.formationOrder=[2,1,0,3,4];
  }
  s.fieldEffects={...s.fieldEffects,poison:true};
  if(variant==='full-quartermaster'){s.reserves.諸葛亮={name:'諸葛亮',hp:70,max:100,xp:0};s.officers.諸葛亮={level:10,stars:1,xp:0};s.shop.heroes.push('諸葛亮');s.support={strategist:'諸葛亮',quartermaster:'趙雲'};}
  const weapon={id:'test-zhao-spear',name:'長槍',slot:'weapon',str:2,weapon:'槍'};
  s.equipment.story.items.push(weapon);s.equipment.story.loadouts.趙雲={weapon:weapon.id};
  localStorage.setItem(g.key,JSON.stringify(s));
  const fresh=g.read();fresh.sp=fresh.spMax;localStorage.setItem(g.key,JSON.stringify(fresh));
 },{variant,dead});
 function sameArmy(after,before){
  assert.deepEqual(after.party.map(x=>x.name),before.party.map(x=>x.name));
  assert.deepEqual(Object.keys(after.reserves).sort(),Object.keys(before.reserves).sort());
  for(const k of ['support','formation','order','cells','equipment','shop','fieldEffects','world'])assert.deepEqual(after[k],before[k],k);
 }
 await go('index.html');
 if(offline){
  await page.waitForFunction(()=>!!navigator.serviceWorker.controller,null,{timeout:65000});await context.setOffline(true);
 }
 if(!offline){
  await seed({scene:slope,storyEvents:{...prior,fanchengEvacuation:{phase:'listed'},changbanRescue:{arrived:true}}});await enter('徐州城');await no('趙雲');
  await seed({scene:rear,storyEvents:{...prior,fanchengEvacuation:{phase:'missing'},changbanRescue:{arrived:true,checked:true,wonRun:'test-old',last:{runId:'test-old',outcome:'victory'}}}});await enter('徐州城');await no('交接孩子');
 }
 await seed({scene:gate,size:offline?5:3,storyEvents:{...prior,fanchengEvacuation:{phase:'missing'}}});await enter(gate);
 const variant=offline?'full-support':'story-reserve';
 await configure(variant,false);let before=await combat();const beforeProfile=await profile();
 await speak('赴長坂坡下');await pick('稍後再去');await stage(gate);assert.deepEqual(await progress(),{});
 await depart();await asset('長坂坡下-v1.webp');await shot('長坂坡下-手機驗證.png');await no('鄉民');await no('迎敵');
 await speak('趙雲');assert.match(await page.locator('#line').textContent(),/後隊散在三處/);await finish();
 await speak('鄉民');await finish();await no('查看落輪');
 await speak('查看籬路');await finish();await speak('查看落輪');await page.locator('#nextLine').tap();await page.reload();await stage(slope);await no('迎敵');
 await finish();await point('迎敵').waitFor();await speak('迎敵');await pick('稍作整備');assert.equal((await combat()).battle,null);
 let b=await start(offline?'糜芳':null);
 const nameInBattle=b.party.find(x=>x.name==='趙雲'),beforeGuest=before.reserves.趙雲;
 assert(nameInBattle?.hp>0);assert.equal(nameInBattle.hp,beforeGuest.hp);assert.equal(nameInBattle.level,beforeGuest.level);assert.deepEqual(nameInBattle.equipmentEffects,beforeGuest.equipmentEffects);
 assert.equal(b.party.length,offline?5:4);assert.deepEqual(b.fieldEffects,before.fieldEffects);
 if(offline){
  assert.equal(b.support.strategist,null);assert(b.reserves.糜芳);
  assert.equal(b.sp,0);assert.equal(b.battle.changbanRescue.borrow.spCarry.held,before.sp);assert(before.sp>=3);
  await page.locator('#retreat').tap();await back(gate);
  const ret=await combat();sameArmy(ret,before);assert.equal(ret.spMax,before.spMax);assert.equal(ret.sp,before.sp);
  // Same real flow, this time Zhao is quartermaster. Another real strategist leaves combat SP available.
  await configure('full-quartermaster',false);before=await combat();
  await depart();b=await start('糜芳');assert.equal(b.support.quartermaster,null);assert.equal(b.support.strategist,'諸葛亮');assert(b.sp>=3);
  const startSP=b.sp,held=b.battle.changbanRescue.borrow.spCarry.held;
  // Supply an already-spent balance to test that the return path does not refund it.
  await page.evaluate(()=>{const g=FiveVFiveGame,s=g.read();s.sp-=3;localStorage.setItem(g.key,JSON.stringify(s));});
  await page.locator('#retreat').tap();await back(gate);
  const restored=await combat();sameArmy(restored,before);assert.equal(restored.spMax,before.spMax);assert.equal(restored.sp,Math.min(restored.spMax,startSP-3+held));
  await depart();b=await start('糜芳');assert.equal(b.sp,startSP-3);
 }
 const originalHP=b.battle.enemies.map(e=>e.max);
 assert.deepEqual(b.battle.enemies.filter(e=>e.boss).map(e=>[e.name,e.level]),[['曹純',16],['張郃',16]]);
 if(!offline){
  await shot('坡下找車原生戰-手機驗證.png');const id=b.battle.changbanRescue.runId;await page.reload();assert.equal((await combat()).battle.changbanRescue.runId,id);
  // Leaving the battle tab for the real mobile home cannot silently commit or discard the battle snapshot.
  await go('index.html');await page.locator('[data-page="journey"]').first().tap();await page.locator('#depart').tap();await page.waitForURL('**/battle.html?campaign=1');assert.equal((await combat()).battle.changbanRescue.runId,id);
  await page.evaluate(()=>{const g=FiveVFiveGame,s=g.read();s.party.find(x=>x.name==='趙雲').hp-=12;localStorage.setItem(g.key,JSON.stringify(s));});
  await page.locator('#retreat').tap();await back(gate);
  const ret=await combat();sameArmy(ret,before);assert.equal(ret.reserves.趙雲.hp,beforeGuest.hp-12);assert.equal((await progress()).last.outcome,'retreat');assert.equal(ret.coins,before.coins);
  // Existing owned battle member must keep their slot, inventory and health; use a genuine defeat settlement.
  await configure('owned-active',false);const owned=await combat();assert.equal(owned.party[3].name,'趙雲');assert(owned.shop.heroes.includes('趙雲'));
  await depart();b=await start(null);assert.equal(b.battle.changbanRescue.borrow,undefined);assert.equal(b.party[3].hp,owned.party[3].hp);assert(b.party[3].hp<b.party[3].max);assert.deepEqual(b.party[3].combatStats,owned.party[3].combatStats);assert.equal(b.equipment.story.loadouts.趙雲.weapon,'test-zhao-spear');
  await page.evaluate(()=>{const g=FiveVFiveGame;g.setMode('auto');const s=g.read();s.party.forEach(u=>u.hp=0);localStorage.setItem(g.key,JSON.stringify(s));g.step();});
  await back(gate);const failed=await combat();sameArmy(failed,owned);assert.equal(failed.party[3].hp,0);assert.equal((await progress()).last.outcome,'defeat');
  await depart();await speak('迎敵');assert.match(await page.locator('#menu[open]').textContent(),/存活武將/);await dismiss();
  await page.evaluate(()=>{const g=FiveVFiveGame,s=g.read();s.party[0].hp=1;localStorage.setItem(g.key,JSON.stringify(s));});
  await speak('迎敵');assert.match(await page.locator('#menu[open]').textContent(),/趙雲必須存活.*復活丹/);await dismiss();
  assert.equal((await combat()).party[3].hp,0);assert.equal((await combat()).items.revivalPill,2);
  // Reload known prior preparation for an independent real win, not a free retry heal in game.
  await seed({scene:gate,storyEvents:{...prior,fanchengEvacuation:{phase:'missing'},changbanRescue:{arrived:true,scattered:true,detour:true,fence:true,checked:true}}});await enter(gate);
  await configure('story-reserve',false);await depart();b=await start(null);
 }
 const victory=await page.evaluate(()=>{const g=FiveVFiveGame;g.setMode('auto');let steps=0;while(!g.read().battle.outcome&&steps++<2000)g.step();const s=g.read(),b=s.battle;return {outcome:b.outcome,round:b.round,reward:b.reward,coins:s.coins,knocked:s.party.filter(x=>x.hp<=0).map(x=>x.name),loot:b.officerLootNames||[]};});
 assert.equal(victory.outcome,'victory');assert.equal(victory.coins,before.coins+victory.reward.coins);assert.deepEqual(victory.loot,[]);
 await back(slope);sameArmy(await combat(),before);assert.equal((await progress()).childDelivered,undefined);await no('交接孩子');
 await travel('回樊城南門',gate);await depart();assert.equal(await page.evaluate(()=>ChangbanRescue.won()),true);
 await speak('護送孩子');await pick('稍候再走');await stage(slope);assert.equal((await progress()).reached,undefined);
 await speak('護送孩子');await pick('送孩子到後隊');await stage(rear);await no('赴長坂橋頭');await asset('坡下後隊接應處-v1.webp');await shot('坡下後隊接應處-手機驗證.png');
 await speak('查看名冊');await finish();assert.equal((await progress()).childDelivered,undefined);
 await speak('交接孩子');await page.locator('#nextLine').tap();assert.match(await page.locator('#line').textContent(),/還要等坡下名冊/);await page.reload();await stage(rear);
 assert.equal(await page.evaluate(()=>ChangbanRescueUI.completed()),false);
 await finish();await dismiss();assert.equal(await page.evaluate(()=>ChangbanRescueUI.completed()),true);
 await speak('赴長坂橋頭');await pick('稍後再去');await stage(rear);assert.equal((await profile()).storyEvents.changbanRollCall,undefined);
 for(const n of ['長坂橋','張飛','江夏','糜夫人','迎敵','上陣'])await no(n);
 await travel('回坡下',slope);await travel('回坡下後隊',rear);await travel('回坡下',slope);await travel('回樊城南門',gate);
 const result=await profile();assert.deepEqual(result.unlocks,beforeProfile.unlocks);assert.deepEqual(result.chests,beforeProfile.chests);assert.deepEqual(result.rewards,{...beforeProfile.rewards,wallet:{...beforeProfile.rewards.wallet,coins:victory.coins}});assert.deepEqual(result.storyEvents.fanchengEvacuation,{phase:'missing'});assert.equal((await combat()).shop.heroes.includes('趙雲'),false);assert.deepEqual(bad,[]);
 console.log('PASS '+(offline?'完全斷網滿隊／暫借軍師':'真首頁390×844／候補、既有趙雲、退敗重載')+'，敵原 HP '+originalHP.join(',')+'，回合 '+victory.round+'，普通金/XP '+victory.reward.coins+'/'+victory.reward.xp+'；回原格、交接一次、不判糜夫人、不開橋。');
 await context.close();
}
(async()=>{try{verifyPack();for(const offline of [false,true]){const b=await playwright.chromium.launch(bin?{executablePath:bin,args:['--no-sandbox']}:{channel:'msedge'});try{await run(b,offline);}finally{await b.close();}}}finally{server.close();}})().catch(e=>{console.error(e);process.exitCode=1;});
