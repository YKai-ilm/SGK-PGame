'use strict';
const assert=require('node:assert/strict'),crypto=require('node:crypto'),fs=require('node:fs'),path=require('node:path'),os=require('node:os');
let playwright;try{playwright=require('playwright');}catch{const user=path.join(os.homedir(),'.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright');playwright=require(fs.existsSync(user)?user:'/opt/codex/runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright');}
const PORT=process.env.PORT||'43215';process.env.PORT=PORT;
const server=require('./serve.cjs');
const main='sgk-swallow-interface-preview-v1',city='sgk-swallow-xuzhou-story-v1',party='sgk-swallow-party-v1',peach='sgk-swallow-taoyuan-dialogue-v1',defense='three-kingdoms-interface-preview-v1';
const prefix='http://127.0.0.1:'+PORT+'/swallow/';
const bin=process.env.BROWSER_EXECUTABLE;
const hash=b=>crypto.createHash('sha256').update(b).digest('hex');
function verifyPack(){
 const dist=path.resolve(__dirname,'../dist'),game=path.join(dist,'swallow'),source=path.join(__dirname,'handbook-world-scenes');
 const assets=JSON.parse(fs.readFileSync(path.join(game,'offline-manifest.json'))).assets;
 const scenes={'江口迎使亭-v1.webp':'jiangkou-envoy-pavilion.webp','江上婚盟劇情.js':null};
 for(const [name,src] of Object.entries(scenes)){
  const data=fs.readFileSync(path.join(game,name)),entry=assets.find(a=>a.file===name);
  assert.equal(entry.bytes,data.length);assert.equal(entry.hash,hash(data));if(src)assert.equal(entry.hash,hash(fs.readFileSync(path.join(source,src))));
 }
 assert.equal(assets.find(a=>a.file==='江口迎使亭-v1.webp').hash,'6942ccac9d8f1fe52751a7aabab8772d7291d8a7e01e379129e0c8d5b795ed31');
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
 const progress=async()=> ((await profile()).storyEvents.jiangkouAlliance||{});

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
 const enter=async expected=>{await go('index.html');await page.locator('[data-page="journey"]').first().tap();await page.locator('#depart').tap();await stage(expected);await page.waitForFunction(()=>!!window.FiveVFiveGame&&!!window.JiangkouAllianceUI);};
 const shot=async name=>{if(!offline&&process.env.DONG_135_DIR)await page.screenshot({path:path.join(process.env.DONG_135_DIR,name)});};
 const no=async label=>assert.equal(await point(label).count(),0,label);
 const dismiss=async()=>{if(await menu('關閉').count())await pick('關閉');};








 const gate='樊城南門外',office='桂陽郡署',pavilion='江口迎使亭';
 const consent={arrived:true,briefed:true,terms:true,prepared:true,wonRun:'old-133',last:{runId:'old-133',outcome:'victory'},huangAgreed:true,weiAgreed:true,closed:true};
 const prior={...flags,xinyeRetreat:{arrived:true,briefed:true,prepared:true,wonRun:'old-103',last:{runId:'old-103',outcome:'victory'},escorted:true,reported:true},fanchengEvacuation:{phase:'missing'},changbanRescue:{arrived:true,scattered:true,detour:true,fence:true,checked:true,wonRun:'old-112',last:{runId:'old-112',outcome:'victory'},reached:true,childDelivered:true},changbanRollCall:{phase:'heard'},chaisangCouncil:{phase:'ready'},redCliffsEscort:{arrived:true,briefed:true,prepared:true,wonRun:'old-122',last:{runId:'old-122',outcome:'victory'},checked:true,reported:true},huarongRelief:{phase:'closed'},jianglingCouncil:{phase:'filed',readReplies:{武陵:true,長沙:true,桂陽:true,零陵:true}},southernValley:{arrived:true,briefed:true,noticeArranged:true,noticeDelivered:true,guardChecked:true,wonRun:'old-132',last:{runId:'old-132',outcome:'victory'},grainReturned:true,ferryLedgerRecorded:true,reported:true}};

 const ready={...prior,changshaNegotiation:consent,guiyangSettlement:{phase:'filed'}};
 const depart=async()=>{await speak('赴迎使亭');assert.match(await page.locator('#menu[open]').textContent(),/乾路.*不搭船/);await pick('確認赴江口迎使亭');await stage(pavilion);};
 const continuity=()=>page.evaluate(()=>{const g=FiveVFiveGame,s=g.read();return {names:SwallowGrowth.names(s),party:s.party,reserves:s.reserves,support:s.support,formation:s.formation,order:s.formationOrder,slots:s.formationCells,battle:s.battle,coins:s.coins,items:s.items,shop:s.shop,world:g.worldCurrent()};});
 await go('index.html');if(offline){await page.waitForFunction(()=>!!navigator.serviceWorker.controller,null,{timeout:65000});await context.setOffline(true);}
 await seed({scene:pavilion,faction:'魏',storyEvents:{...ready,jiangkouAlliance:{phase:'recorded'}}});await enter('徐州城');await no('孫夫人');
 await seed({scene:office,storyEvents:{...ready,guiyangSettlement:{phase:'seal'}}});await enter(office);await no('赴迎使亭');
 await speak('郡吏');await page.locator('#nextLine').tap();await page.reload();await stage(office);await no('赴迎使亭');await finish();await dismiss();await point('赴迎使亭').waitFor();
 await seed({scene:office,storyEvents:ready});await enter(office);
 const game=await continuity(),before=await profile();
 await speak('赴迎使亭');await pick('稍後再去');await stage(office);assert.deepEqual(await progress(),{});
 await depart();await page.evaluate(()=>{const k='sgk-swallow-interface-preview-v1',s=JSON.parse(localStorage.getItem(k));delete s.storyEvents.ganluClassicRequired;localStorage.setItem(k,JSON.stringify(s));});await page.reload();await stage(pavilion);await asset('江口迎使亭-v1.webp');await shot('江口迎使亭-初到手機驗證.png');
 for(const n of ['劉備','封盟信','荊南書吏','上船'])await no(n);
 await speak('望使船');assert.match(await page.locator('#line').textContent(),/不是登船口/);await finish();
 await speak('孫夫人');assert.match(await page.locator('#line').textContent(),/百姓不在其內/);await page.locator('#nextLine').tap();await page.reload();await stage(pavilion);
 assert.deepEqual(await progress(),{phase:'arrived'});await no('劉備');
 if(await page.locator('#resume').isVisible())await page.locator('#resume').tap();
 await page.locator('#closeTalk').tap();await travel('回桂陽',office);await depart();
 await speak('孫夫人');await finish();await no('封盟信');
 await speak('劉備');assert.match(await page.locator('#line').textContent(),/不寫易城.*不許旁人/);await finish();await no('封盟信');
 await speak('魯肅');assert.match(await page.locator('#line').textContent(),/使節可渡.*邊訊先走人報/);await finish();
 assert.deepEqual(await progress(),{phase:'clauses'});await no('荊南書吏');await speak('封盟信');await pick('暫不議定');assert.deepEqual(await progress(),{phase:'clauses'});
 await travel('回桂陽',office);await depart();await speak('封盟信');await pick('請孫夫人封信');assert.match(await page.locator('#line').textContent(),/我願.*交盟/);
 await page.locator('#nextLine').tap();assert.match(await page.locator('#line').textContent(),/盟信我自己封/);await page.reload();await stage(pavilion);
 assert.deepEqual(await progress(),{phase:'clauses'});await no('荊南書吏');await finish();assert.deepEqual(await progress(),{phase:'sealed'});
 await speak('荊南書吏');assert.match(await page.locator('#line').textContent(),/婚盟另冊/);await page.locator('#nextLine').tap();assert.match(await page.locator('#line').textContent(),/益州來信.*赴涪城/);await page.reload();await stage(pavilion);
 assert.equal(await page.evaluate(()=>JiangkouAllianceUI.completed()),false);await no('赴涪城');
 if(await page.locator('#resume').isVisible())await page.locator('#resume').tap();
 await page.locator('#closeTalk').tap();await travel('回桂陽',office);await depart();assert.deepEqual(await progress(),{phase:'sealed'});
 await speak('荊南書吏');await finish();await dismiss();assert.equal(await page.evaluate(()=>JiangkouAllianceUI.completed()),true);await speak('赴涪城');await pick('稍後再去');await stage(pavilion);assert.equal((await profile()).storyEvents.fuchengGarrison,undefined);await shot('江口迎使亭-完成手機驗證.png');
 for(const n of ['封盟信','上船','領聘禮','領盟信','涪城會館','迎敵','領獎'])await no(n);
 await travel('回桂陽',office);await depart();await speak('荊南書吏');assert.match(await page.locator('#line').textContent(),/不重封/);await finish();
 await travel('回桂陽',office);await travel('回長沙','長沙城外');await travel('回河谷','荊南河谷');await travel('回南渡','江陵南渡');await travel('回華容','華容道');await travel('回水寨','赤壁水寨');await travel('回柴桑','柴桑江營');await travel('回橋頭','長坂橋頭');await travel('回後隊','坡下後隊');await travel('回坡下','長坂坡下');await travel('回樊城南門',gate);
 const after=await profile();assert.deepEqual(after.storyEvents,{...before.storyEvents,jiangkouAlliance:{phase:'recorded'}});
 for(const k of ['unlocks','rewards','chests','storyFaction'])assert.deepEqual(after[k],before[k]);assert.deepEqual(await continuity(),game);
 assert.deepEqual(bad,[]);assert.equal(await page.evaluate(k=>localStorage.getItem(k),defense),'{"sentinel":"other edition"}');
 await context.close();console.log('PASS '+(offline?'SW完全斷網':'真首頁390×844觸控')+'：分冊舊檔與自選、兩人各表態／魯肅條款／本人封信、末句婚盟另冊不重辦；無領地交換、渡船、戰鬥、獎勵或14-1。');
}
(async()=>{try{verifyPack();for(const offline of [false,true]){const b=await playwright.chromium.launch(bin?{executablePath:bin,args:['--no-sandbox']}:{channel:'msedge'});try{await run(b,offline);}finally{await b.close();}}}finally{server.close();}})().catch(e=>{console.error(e);process.exitCode=1;});
