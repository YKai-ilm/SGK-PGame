'use strict';
const assert=require('node:assert/strict'),crypto=require('node:crypto'),fs=require('node:fs'),path=require('node:path'),os=require('node:os');
let playwright;try{playwright=require('playwright');}catch{const user=path.join(os.homedir(),'.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright');playwright=require(fs.existsSync(user)?user:'/opt/codex/runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright');}
const PORT=process.env.PORT||'43152';process.env.PORT=PORT;
const server=require('./serve.cjs');
const main='sgk-swallow-interface-preview-v1',city='sgk-swallow-xuzhou-story-v1',party='sgk-swallow-party-v1',peach='sgk-swallow-taoyuan-dialogue-v1',defense='three-kingdoms-interface-preview-v1';
const prefix='http://127.0.0.1:'+PORT+'/swallow/';
const bin=process.env.BROWSER_EXECUTABLE;
const hash=b=>crypto.createHash('sha256').update(b).digest('hex');
function verifyPack(){
 const dist=path.resolve(__dirname,'../dist'),game=path.join(dist,'swallow'),source=path.join(__dirname,'handbook-world-scenes');
 const assets=JSON.parse(fs.readFileSync(path.join(game,'offline-manifest.json'))).assets;
 const scenes={'赤壁水寨-v1.webp':'red-cliffs-water-camp.webp','赤壁應火劇情.js':null};
 for(const [name,src] of Object.entries(scenes)){
  const data=fs.readFileSync(path.join(game,name)),entry=assets.find(a=>a.file===name);
  assert.equal(entry.bytes,data.length);assert.equal(entry.hash,hash(data));if(src)assert.equal(entry.hash,hash(fs.readFileSync(path.join(source,src))));
 }
 assert.equal(assets.find(a=>a.file==='赤壁水寨-v1.webp').hash,'34b68eb4e9bb205882c3dc11d66eda9595d6998b9ac39f40f3a664190b77bcc0');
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
 const progress=async()=> ((await profile()).storyEvents.redCliffsEscort||{});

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
 const enter=async expected=>{await go('index.html');await page.locator('[data-page="journey"]').first().tap();await page.locator('#depart').tap();await stage(expected);await page.waitForFunction(()=>!!window.FiveVFiveGame&&!!window.RedCliffsEscortUI);};
 const shot=async name=>{if(!offline&&process.env.DONG_122_DIR)await page.screenshot({path:path.join(process.env.DONG_122_DIR,name)});};
 const no=async label=>assert.equal(await point(label).count(),0,label);
 const dismiss=async()=>{if(await menu('關閉').count())await pick('關閉');};




 const gate='樊城南門外',bridge='長坂橋頭',camp='柴桑江營',front='赤壁水寨';
 const prior={...flags,xinyeRetreat:{arrived:true,briefed:true,prepared:true,wonRun:'old-103',last:{runId:'old-103',outcome:'victory'},escorted:true,reported:true},fanchengEvacuation:{phase:'missing'},changbanRescue:{arrived:true,scattered:true,detour:true,fence:true,checked:true,wonRun:'old-112',last:{runId:'old-112',outcome:'victory'},reached:true,childDelivered:true},changbanRollCall:{phase:'heard',...(offline?{standVersion:1,standReceipts:require('../variants/five-v-five/長坂經典資料.js').steps.map(x=>x.id)}:{})}};
 const depart=async()=>{await speak('赴水寨');assert.match(await page.locator('#menu[open]').textContent(),/沿岸.*不上船/);await pick('確認赴赤壁水寨');await stage(front);};
 const battle=()=>page.evaluate(()=>FiveVFiveGame.read().battle);
 const open=async()=>{await speak('迎敵');await pick('開始作戰');await page.waitForURL('**/battle.html?campaign=1');await page.waitForFunction(()=>!!window.FiveVFiveGame?.read().battle?.redCliffsEscort);return battle();};
 const back=async place=>{await page.reload();assert.equal(await page.locator('#returnBattle').textContent(),'返回'+place);await page.locator('#returnBattle').tap();await page.waitForURL(u=>decodeURI(u.pathname).endsWith('/徐州劇情.html'));await stage(place);};
 const continuity=()=>page.evaluate(()=>{const s=FiveVFiveGame.read();return {party:s.party.map(x=>x.name),reserves:Object.keys(s.reserves).sort(),support:s.support,formation:s.formation,order:s.formationOrder,slots:s.formationCells,battle:s.battle,items:s.items,shop:s.shop,world:FiveVFiveGame.worldCurrent()};});
 await go('index.html');if(offline){await page.waitForFunction(()=>!!navigator.serviceWorker.controller,null,{timeout:65000});await context.setOffline(true);}
 await seed({scene:front,storyEvents:{...prior,chaisangCouncil:{phase:'listed'},redCliffsEscort:{arrived:true}}});await enter('徐州城');await no('黃蓋');
 await seed({scene:camp,storyEvents:{...prior,chaisangCouncil:{phase:'listed'}}});await enter(camp);await no('赴水寨');
 await speak('軍需');await page.locator('#nextLine').tap();await page.reload();await stage(camp);await no('赴水寨');
 await finish();await dismiss();await point('議盟廳').waitFor();
 const size=offline?5:4,storyEvents={...prior,chaisangCouncil:{phase:'ready'},redCliffsEpic:{version:1,receipts:require('../variants/five-v-five/赤壁經典資料.js').steps.map(s=>s[0])}};
 await seed({scene:camp,size,storyEvents});await enter(camp);
 const game=await continuity(),before=await profile();assert.equal(game.party.length,size);
 await speak('赴水寨');await pick('稍後再去');await stage(camp);assert.deepEqual(await progress(),{});
 await depart();await asset('赤壁經典/火燒連環船-直版-v2.webp');await shot('赤壁水寨-初到手機驗證.png');await no('周瑜');await no('迎敵');await no('魯肅');
 await speak('黃蓋');assert.match(await page.locator('#line').textContent(),/發燈兩次/);await page.locator('#nextLine').tap();assert.match(await page.locator('#line').textContent(),/風變/);
 await page.reload();await stage(front);assert.equal((await progress()).briefed,undefined);await finish();
 assert.equal((await progress()).briefed,true);await no('迎敵');
 await speak('周瑜');assert.match(await page.locator('#line').textContent(),/岸上接應/);await finish();assert.equal((await progress()).prepared,true);
 await speak('看接應舟');await finish();assert.equal((await progress()).checked,undefined);await no('魯肅');
 await speak('迎敵');await pick('稍作整備');assert.equal(await battle(),null);
 await travel('回柴桑',camp);await depart();assert.equal((await progress()).prepared,true);
 let b=await open();assert.deepEqual(b.enemies.map(x=>[x.name,x.level,x.hp]),[
  ['護船刀卒',14,1257],['曹仁',15,1659],['曹操',17,1539],['張遼',15,1579],['護船弓卒',14,1257]
 ]);
 assert.equal(b.terrain,'plain');assert.equal(b.noInstantDeath,true);assert.equal(b.returnPage,'徐州劇情.html');assert.equal(b.reinforcements,undefined);
 const native=b.enemies.map(x=>x.max);
 if(!offline){
  await shot('赤壁應火原生戰-手機驗證.png');
  const first=b.redCliffsEscort.runId;await page.reload();assert.equal((await battle()).redCliffsEscort.runId,first);
  assert.equal(await page.evaluate(()=>RedCliffsEscort.settle('fake','victory',999999)),false);
  await page.locator('#retreat').tap();await back(camp);assert.equal((await progress()).last.outcome,'retreat');assert.equal((await progress()).prepared,true);
  await depart();b=await open();assert.notEqual(b.redCliffsEscort.runId,first);
  await page.evaluate(()=>{const g=FiveVFiveGame;g.setMode('auto');const s=g.read();s.party.forEach(u=>u.hp=0);localStorage.setItem(g.key,JSON.stringify(s));g.step();});
  await back(camp);assert.equal((await progress()).last.outcome,'defeat');assert.equal((await progress()).prepared,true);
  // Separate healthy fixture for real-win balance: the simulated allied defeat doesn't imply a free in-game heal.
  await seed({scene:camp,size,storyEvents:{...storyEvents,redCliffsEscort:{arrived:true,briefed:true,prepared:true}}});await enter(camp);await depart();b=await open();
 }
 const result=await page.evaluate(()=>{const g=FiveVFiveGame;g.setMode('auto');let n=0;while(!g.read().battle.outcome&&n++<2000)g.step();const s=g.read(),b=s.battle;return {won:b.outcome==='victory',coins:s.coins,round:b.round,reward:b.reward,loot:b.officerLootNames||[],dead:s.party.filter(x=>x.hp<=0).map(x=>x.name),items:s.items};});
 assert.equal(result.won,true);assert.deepEqual(result.loot,[]);assert.equal(result.coins,before.rewards.wallet.coins+result.reward.coins);
 await back(front);await no('魯肅');await no('迎敵');assert.equal((await progress()).checked,undefined);
 await travel('回柴桑',camp);await depart();await no('魯肅');assert.equal((await progress()).checked,undefined);assert.equal(await page.evaluate(()=>RedCliffsEscort.won()),true);
 await speak('清點舟');await page.locator('#nextLine').tap();await page.reload();await stage(front);await no('魯肅');assert.equal((await progress()).checked,undefined);
 await finish();assert.equal((await progress()).checked,true);
 await speak('魯肅');await page.locator('#nextLine').tap();assert.match(await page.locator('#line').textContent(),/別用一場勝報/);
 await page.reload();await stage(front);await no('赴華容');assert.equal(await page.evaluate(()=>RedCliffsEscortUI.completed()),false);await finish();await dismiss();
 assert.equal(await page.evaluate(()=>RedCliffsEscortUI.completed()),true);await speak('赴華容');await pick('稍後再去');await stage(front);assert.equal((await profile()).storyEvents.huarongRelief,undefined);await shot('赤壁水寨-清點後手機驗證.png');
 for(const n of ['迎敵','上船','渡江','前往江夏','華容道','領獎'])await no(n);
 await travel('回柴桑',camp);await depart();await speak('魯肅');await finish();assert.equal(await page.evaluate(()=>RedCliffsEscortUI.completed()),true);
 await travel('回柴桑',camp);await travel('回橋頭',bridge);await travel('回後隊','坡下後隊');await travel('回坡下','長坂坡下');await travel('回樊城南門',gate);
 const after=await profile();assert.deepEqual(after.storyEvents,{...before.storyEvents,redCliffsEscort:await progress()});
 assert.deepEqual(after.rewards,{...before.rewards,wallet:{...before.rewards.wallet,coins:result.coins}});
 for(const k of ['unlocks','chests','storyFaction'])assert.deepEqual(after[k],before[k]);
 assert.deepEqual(await continuity(),{...game,items:result.items});
 for(const [id,n] of Object.entries(result.items))assert(n<=(game.items[id]||0),'unexpected new consumable '+id);assert.deepEqual(bad,[]);
 assert.equal(await page.evaluate(k=>localStorage.getItem(k),defense),'{"sentinel":"other edition"}');
 console.log('PASS '+(offline?'SW完全斷網':'真首頁390×844舊檔／原生退敗')+' '+size+'人真勝，原HP '+native.join(',')+' 第'+result.round+'回合普通金/XP '+result.reward.coins+'/'+result.reward.xp+'；正常消耗 '+JSON.stringify(Object.fromEntries(Object.entries(game.items).filter(([key,n])=>n>(result.items[key]||0)).map(([key,n])=>[key,n-(result.items[key]||0)])))+'；先清點後聽魯肅，返岸不代結，無華容或新卡獎。');await context.close();
}
(async()=>{try{verifyPack();for(const offline of [false,true]){const b=await playwright.chromium.launch(bin?{executablePath:bin,args:['--no-sandbox']}:{channel:'msedge'});try{await run(b,offline);}finally{await b.close();}}}finally{server.close();}})().catch(e=>{console.error(e);process.exitCode=1;});
