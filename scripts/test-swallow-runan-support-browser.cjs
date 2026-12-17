'use strict';
const assert=require('node:assert/strict'),crypto=require('node:crypto'),fs=require('node:fs'),path=require('node:path'),os=require('node:os');
let playwright;try{playwright=require('playwright');}catch{const user=path.join(os.homedir(),'.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright');playwright=require(fs.existsSync(user)?user:'/opt/codex/runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright');}
const PORT=process.env.PORT||'42913';process.env.PORT=PORT;
const server=require('./serve.cjs');
const main='sgk-swallow-interface-preview-v1',city='sgk-swallow-xuzhou-story-v1',party='sgk-swallow-party-v1',peach='sgk-swallow-taoyuan-dialogue-v1',defense='three-kingdoms-interface-preview-v1';
const prefix='http://127.0.0.1:'+PORT+'/swallow/';
const bin=process.env.BROWSER_EXECUTABLE;
const hash=b=>crypto.createHash('sha256').update(b).digest('hex');
function verifyPack(){
 const dist=path.resolve(__dirname,'../dist'),game=path.join(dist,'swallow');
 const assets=JSON.parse(fs.readFileSync(path.join(game,'offline-manifest.json'))).assets;
 const files={'汝南營地-v1.webp':'021445a4e5ea63d39365d9607a8b83f774634690a799a6f92c78e3cab3b08be3','汝南再結援劇情.js':null};
 for(const [name,expected] of Object.entries(files)){
  const data=fs.readFileSync(path.join(game,name)),entry=assets.find(a=>a.file===name);
  assert.equal(entry.bytes,data.length);assert.equal(entry.hash,hash(data));if(expected)assert.equal(entry.hash,expected);
 }
 assert(assets.every(a=>!/^汝南.*\.png$/.test(a.file)));
 const defense=JSON.parse(fs.readFileSync(path.join(dist,'offline-manifest.json'))).assets;assert(defense.every(a=>!Object.hasOwn(files,a.file)));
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
 const progress=async()=> (await profile()).storyEvents.runanSupport;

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
   const prior={name:'趙雲',hp:150,max:150,attack:80,speed:10,xp:44,growthVersion:1};
   localStorage.setItem(party,JSON.stringify({version:1,scene:'陳留',world:{current:'徐州'},progress:{routeKnown:true},coins:43210,villageCoinsReceived:43210,items:{protectionSmoke:2,revivalPill:3},party:['劉備','關羽','張飛'].map(name=>({name,hp:150,max:150,attack:80,speed:10,xp:0})),battle:null,formation:'front3',formationOrder:change.legacy==='active'?[1,0,2,3]:[1,0,2],...(change.legacy==='active'?{party:[...['劉備','關羽','張飛'].map(name=>({name,hp:150,max:150,attack:80,speed:10,xp:0})),prior]}:{}),...(change.legacy==='reserve'?{reserves:{趙雲:prior}}:{}),...(change.legacy==='collected'?{shop:{heroes:['趙雲'],fragments:{趙雲:7}}}:{}),...(change.legacy?{officers:{趙雲:{xp:44,level:7,stars:2}}}:{})}));
  },{main,city,party,peach,defense,coal,relief,sishui,hulao,rewards,change});

 };
 const water={lantern:true,prepared:true,checked:true,wonRun:'prior-watergate',last:{runId:'prior-watergate',outcome:'victory'}};
 const split={arrived:true,briefed:true,wonRun:'prior-split',last:{runId:'prior-split',outcome:'victory'},routed:true};
 const drums={clerk:true,guanSeen:true,drums:3,wonRun:'prior-drums',last:{runId:'prior-drums',outcome:'victory'},zhangSeen:true,reunited:true,listed:true};
 const camp='汝南營地',court='古城西門前庭';
 const flags={xiapiWatergate:water,xiapiHandover:{phase:'closed'},xuduPlum:{phase:'routed'},xuduPassage:{phase:'warned'},xuzhouSplit:split,guchengLead:{phase:'warned'},guchengDrums:drums};
 const travel=async (label,dest)=>{await speak(label);await stage(dest);};
 const asset=async image=>{const el=page.locator('#backdrop');assert.equal(await el.getAttribute('src'),image);await el.evaluate(i=>i.decode());};
 const enter=async expected=>{await go('index.html');await page.locator('[data-page="journey"]').first().tap();await page.locator('#depart').tap();await stage(expected);await page.waitForFunction(()=>!!window.FiveVFiveGame&&!!window.RunanSupportUI);};
 const shot=async name=>{if(!offline&&process.env.DONG_93_DIR)await page.screenshot({path:path.join(process.env.DONG_93_DIR,name)});};
 const no=async label=>assert.equal(await point(label).count(),0,label);
 const dismiss=async()=>{if(await menu('關閉').count())await pick('關閉');};
 const stats=()=>page.evaluate(()=>{const g=FiveVFiveGame,s=g.read(),c=JSON.parse(localStorage.getItem(g.key));return {party:s.party.map(x=>x.name),savedParty:c.party.map(x=>x.name),formation:s.formation,order:s.formationOrder,slots:s.formationCells,shop:{heroes:s.shop?.heroes||[],fragments:s.shop?.fragments||{}},record:s.officers?.趙雲||null,names:SwallowGrowth.names(s),only:SwallowGrowth.storyOnly('趙雲',s),training:s.trainingXP||0};});
 async function depart(){await speak('赴汝南');await pick('確認赴汝南');await stage(camp);}
 async function visit(legacy){
  await seed({scene:court,legacy,storyEvents:flags});await enter(court);
  const baseline=await stats();assert.equal(baseline.names.includes('趙雲'),!!legacy);
  const originals=(await profile()).unlocks;
  await speak('赴汝南');await pick('稍後再去');await stage(court);assert.equal(await progress(),undefined);
  await depart();await asset('汝南營地-v1.webp');await no('趙雲');await no('驛卒');
  if(!legacy){await speak('傷者');await finish();assert.deepEqual(await progress(),{phase:'departed'});}
  await speak('點名');assert.match(await page.locator('#line').textContent(),/沒回來.*留一行/);
  if(!legacy){
   await page.locator('#nextLine').tap();await page.reload();await stage(camp);assert.deepEqual(await progress(),{phase:'departed'});
   if(await page.locator('#resume').isVisible())await page.locator('#resume').tap();await page.locator('#closeTalk').tap();
   await travel('回古城',court);await depart();await speak('點名');
  }
  await finish();assert.deepEqual(await progress(),{phase:'listed'});await no('驛卒');
  await speak('趙雲');assert.match(await page.locator('#line').textContent(),/白狼坡.*我願留下/);
  if(!legacy){await page.locator('#nextLine').tap();await page.reload();await stage(camp);assert.deepEqual(await progress(),{phase:'listed'});assert.equal((await stats()).names.includes('趙雲'),false);}
  await finish();await dismiss();
  let p=await profile(),current=await stats();
  assert.equal((await progress()).phase,'joined');assert.equal((await progress()).alreadyRostered,legacy==='active'||legacy==='reserve'?true:undefined);
  assert.equal(current.names.filter(n=>n==='趙雲').length,1);assert.equal(current.only,!legacy);
  for(const k of ['party','savedParty','formation','order','slots','shop','training'])assert.deepEqual(current[k],baseline[k],k);
  if(legacy)assert.deepEqual(current.record,baseline.record);
  assert.deepEqual(p.unlocks,originals);assert.deepEqual(p.rewards,rewards);assert.deepEqual(p.chests,{story:{trainingXP:120}});
  if(!legacy)await shot('汝南營地-手機驗證.png');
  await speak('驛卒');assert.match(await page.locator('#line').textContent(),/劉荊州.*新野/);await finish();await dismiss();await page.reload();await stage(camp);
  assert.equal(await page.evaluate(()=>RunanSupportUI.completed()),true);
  await speak('趙雲');assert.match(await page.locator('#line').textContent(),/已答應留下/);await finish();
  for(const n of ['新野','張飛','迎敵','10-1'])await no(n);
  await speak('赴新野');await pick('稍後再去');await stage(camp);
  p=await profile();assert.deepEqual(p.unlocks,originals);assert.deepEqual(p.storyEvents.guchengDrums,drums);
  await travel('回古城',court);
  if(legacy||offline)return;
  for(const [label,dest] of [['返西門外','古城西門外'],['回驛道','古城驛道'],['回徐州路','徐州方向驛道'],['回許都','許都外驛'],['回庭院','許都青梅庭'],['回官署','許都官署門前'],['回城內','許昌城內'],['回驛路','赴許都驛路'],['回下邳','下邳城外'],['回交界','小沛至下邳交界'],['回小沛','小沛城內'],['回驛路','徐州至小沛驛路'],['回徐州','徐州城']])await travel(label,dest);
  await travel('編輯所','編輯所');await speak('編籍吏');await pick('進入編輯候選隊伍');
  await page.waitForURL(u=>u.searchParams.get('storyTeam')==='1');await page.locator('#armyFormation').selectOption('free');
  const empty=page.locator('.swallow-grid button:not([disabled])').filter({hasNot:page.locator('.nameplate')}).first();await empty.tap();
  const zhao=page.locator('#armyCandidates').getByRole('button',{name:'趙雲',exact:true});assert.equal(await zhao.count(),1);
  await shot('編輯所-趙雲候補-手機驗證.png');await zhao.tap();await page.locator('#applyFormation').tap();
  await page.waitForFunction(()=>FiveVFiveGame.read().party.filter(u=>u.name==='趙雲').length===1);
  assert.equal((await stats()).only,true);
  const receipt=await page.evaluate(k=>{
   const s=JSON.parse(localStorage.getItem(k));s.playerOfficer={version:1,id:'verify-93',name:'驗證君',style:'武',rank:0,level:1,rebirth:0,fragments:0,xp:0,points:{str:0,int:0,lead:0,body:0,agi:0,charm:0}};
   localStorage.setItem(k,JSON.stringify(s));
   return SwallowCampaign.claimAchievement('chapter-4-3')?.playerFragments;
  },main);
  assert.equal(receipt,10);p=await profile();assert.equal(p.unlocks.story.heroes.includes('趙雲'),false);assert.equal(p.unlocks.battle.heroes.includes('趙雲'),false);
  assert.equal((await stats()).shop.heroes.includes('趙雲'),false);
  await page.reload();assert.equal((await stats()).only,true);assert.equal((await stats()).party.filter(x=>x==='趙雲').length,1);
 }
 await go('index.html');
 if(offline){
  await page.evaluate(()=>navigator.serviceWorker.ready);
  await page.waitForFunction(()=>!!navigator.serviceWorker.controller,null,{timeout:65000});await context.setOffline(true);
 }else for(const [newFlags,scene,expected] of [
  [{...flags,guchengDrums:{...drums,listed:false}},court,court],
  [{...flags,guchengDrums:{...drums,listed:false},runanSupport:{phase:'heard'}},camp,'徐州城'],
  [flags,camp,'徐州城']
 ]){
  await seed({scene,storyEvents:newFlags});await enter(expected);await no('赴汝南');await no('趙雲');assert.equal((await stats()).names.includes('趙雲'),false);
 }
 await visit(undefined);
 if(!offline)for(const legacy of ['collected','reserve','active'])await visit(legacy);
 assert.equal(await page.evaluate(k=>localStorage.getItem(k),defense),'{"sentinel":"other edition"}');
 assert.equal(await page.evaluate(()=>FiveVFiveGame.worldCurrent()),'徐州');assert.deepEqual(bad,[]);
 await context.close();console.log('PASS '+(offline?'完全斷網':'真首頁390×844 舊9-2、空白／已收藏／既有候補／在隊、真編輯所手動配置與實際成就回寫')+' 汝南點名留行→趙雲願留才可用→另聞新野；不新開場、不強排、不發卡或固定獎、不跨模式收藏');
}
(async()=>{let b;try{verifyPack();b=await playwright.chromium.launch(bin?{executablePath:bin,args:['--no-sandbox']}:{channel:'msedge'});await run(b,false);await run(b,true);}finally{await b?.close();server.close();}})().catch(e=>{console.error(e);process.exitCode=1;});
