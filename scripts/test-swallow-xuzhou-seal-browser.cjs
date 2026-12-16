'use strict';
const assert=require('node:assert/strict'),crypto=require('node:crypto'),fs=require('node:fs'),path=require('node:path'),os=require('node:os');
let playwright;try{playwright=require('playwright');}catch{const user=path.join(os.homedir(),'.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright');playwright=require(fs.existsSync(user)?user:'/opt/codex/runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright');}
const PORT=process.env.PORT||'42830';process.env.PORT=PORT;
const server=require('./serve.cjs');
const main='sgk-swallow-interface-preview-v1',city='sgk-swallow-xuzhou-story-v1',party='sgk-swallow-party-v1',peach='sgk-swallow-taoyuan-dialogue-v1',defense='three-kingdoms-interface-preview-v1';
const prefix='http://127.0.0.1:'+PORT+'/swallow/';
const bin=process.env.BROWSER_EXECUTABLE;
const hash=b=>crypto.createHash('sha256').update(b).digest('hex');
function verifyPack(){
 const game=path.resolve(__dirname,'../dist/swallow'),m=JSON.parse(fs.readFileSync(path.join(game,'offline-manifest.json')));
 const file='徐州交印劇情.js',a=m.assets.find(x=>x.file===file),b=fs.readFileSync(path.join(game,file));
 assert.equal(hash(b),a.hash);assert.equal(b.length,a.bytes);
 const palace=fs.readFileSync(path.join(game,'共用室內場景/城主府大堂一-v2-側通道.webp'));
 assert.equal(hash(palace),'b2f67fa53cb2d1bb1a2c357cbeea96d39d257cd66db079b49e9f44f304b2b4fc');
 const tower=JSON.parse(fs.readFileSync(path.resolve(__dirname,'../dist/offline-manifest.json')));
 assert(!tower.assets.some(x=>x.file===file));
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
 const progress=()=>page.evaluate(()=>XuzhouSealUI.progress());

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
   localStorage.setItem(main,JSON.stringify({version:1,mode:'story',storyFaction:change.faction===undefined?'蜀':change.faction,tutorial:{status:'skipped'},teams:{},unlocks:{story:{heroes:['劉備','關羽','張飛'],letters:[]},battle:{heroes:[],letters:[]}},storyEvents:{dongCoalition:coal,dongRelief:relief,dongSishui:sishui,dongHulao:{...hulao,...change.hulao},existing:{keep:true},dongFinale:{phase:change.finale===undefined?"departed":change.finale},northLetter:{phase:'routed'},northEscort:{wonRun:'old-52',checked:true,reported:true,...change.escort},pingyuanFarewell:{phase:change.phase||'heard'},xuzhouRelief:{phase:change.reliefPhase||'listed'},xuzhouEvacuation:{handed:true,placed:true,scouted:true,checked:true,wonRun:'old-62',last:{runId:'old-62',outcome:'victory'},...change.evac},...change.storyEvents},rewards,chests:{story:{trainingXP:120}}}));
   localStorage.setItem(city,JSON.stringify({scene:change.scene||'泗水渡口',flags:{introduced:true,accepted:true,oldQuest:true},history:[]}));
   localStorage.setItem(peach,JSON.stringify({party:['關羽','張飛']}));
   localStorage.setItem(party,JSON.stringify({version:1,scene:'陳留',world:{current:'徐州'},progress:{routeKnown:true},coins:43210,villageCoinsReceived:43210,items:{protectionSmoke:2,revivalPill:3},party:['劉備','關羽','張飛'].map(name=>({name,hp:150,max:150,attack:80,speed:10,xp:0})),battle:null,formation:'front3'}));
  },{main,city,party,peach,defense,coal,relief,sishui,hulao,rewards,change});
  await go('徐州劇情.html');await stage(change.expected||'泗水渡口');
 };





 const palace='城主府';
 const open=async()=>{await speak('城主府');await stage(palace);};
 const leave=async()=>{await speak('離開');await stage('徐州城');};
 const goTownFromFerry=async()=>{await speak('回北門');await stage('徐州北門');await speak('回內城');await stage('徐州城');};
 const capture=async name=>{if(!offline&&process.env.DONG_63_SCREENSHOT)await page.screenshot({path:path.join(path.dirname(process.env.DONG_63_SCREENSHOT),name),fullPage:false});};
 const noStages=async()=>{for(const n of ['陶謙','登公簿','見交印','小沛報','查公簿'])assert.equal(await point(n).count(),0);};
 await go('index.html');
 if(offline){
  await page.evaluate(()=>navigator.serviceWorker.ready);
  await page.waitForFunction(()=>!!navigator.serviceWorker.controller,null,{timeout:65000});
  await context.setOffline(true);
 }
 if(!offline){
  for(const change of [
   {evac:{checked:false}},
   {evac:{wonRun:undefined,checked:true}},
   {evac:{placed:false}},
   {evac:{checked:'true'}},
   {faction:'吳'},
   {phase:'parted'}
  ]){
   await seed({...change,scene:palace,expected:palace});await noStages();assert.equal(await point('糜竺').count(),1);
   assert.deepEqual(await progress(),{});
  }
 }
 await seed(offline?{}:{faction:null});
 await go('index.html');
 const claims=await page.evaluate(k=>{
  const s=JSON.parse(localStorage.getItem(k));
  s.playerOfficer={version:1,id:'xuzhou-seal-old-save',name:'驗證君',style:'武',rank:0,level:1,rebirth:0,fragments:0,xp:0,points:{str:0,int:0,lead:0,body:0,agi:0,charm:0}};
  const records=['chapter-4-3','chapter-4-4','chapter-4'].map(id=>ProgressRewards.claim(s,id));
  localStorage.setItem(k,JSON.stringify(s));return {records,rewards:s.rewards,chests:s.chests};
 },main);
 assert.deepEqual(claims.records.map(x=>x.playerFragments),[10,10,20]);assert.equal(claims.records[2].chestCount,1);
 await page.locator('[data-page="journey"]').first().tap();await page.locator('#depart').tap();await stage('泗水渡口');
 await goTownFromFerry();assert.equal(await point('陶謙').count(),0);
 await open();
 const art=page.locator('#backdrop');assert.equal(await art.getAttribute('src'),'共用室內場景/城主府大堂一-v2-側通道.webp');
 assert.equal(await point('糜竺').count(),1);assert.equal(await point('陶謙').count(),1);
 await speak('糜竺');await finish();assert.deepEqual(await progress(),{});
 for(const n of ['登公簿','見交印','小沛報'])assert.equal(await point(n).count(),0);
 await speak('陶謙');await page.locator('#nextLine').tap();await page.locator('#closeTalk').tap();await leave();await open();
 assert.deepEqual(await progress(),{});await speak('陶謙');await page.locator('#nextLine').tap();await page.reload();await stage(palace);
 assert.deepEqual(await progress(),{});await finish();assert.deepEqual(await progress(),{phase:'entrusted'});
 assert.equal(await point('見交印').count(),0);await leave();await open();await speak('登公簿');
 assert.match(await page.locator('#line').textContent(),/兩個孩子.*團聚.*不要再列/);
 await page.locator('#nextLine').tap();await page.reload();assert.deepEqual(await progress(),{phase:'entrusted'});await finish();
 assert.deepEqual(await progress(),{phase:'recorded'});await capture('徐州城主府-手機驗證.png');
 await leave();await open();await speak('見交印');await page.locator('#nextLine').tap();await page.locator('#nextLine').tap();await page.reload();
 assert.deepEqual(await progress(),{phase:'recorded'});assert.equal(await point('小沛報').count(),0);await finish();
 assert.deepEqual(await progress(),{phase:'sealed'});assert.equal(await point('見交印').count(),0);
 await leave();await open();await speak('查公簿');await finish();assert.deepEqual(await progress(),{phase:'sealed'});
 await speak('小沛報');await page.locator('#nextLine').tap();await page.reload();assert.deepEqual(await progress(),{phase:'sealed'});
 await finish();await stage(palace);assert.deepEqual(await progress(),{phase:'news'});
 assert.match(await page.locator('#menu[open]').textContent(),/尚未決定留宿.*未前往小沛/);await capture('交印完成-手機驗證.png');await pick('關閉');
 await leave();await open();await page.reload();await stage(palace);
 for(const n of ['陶謙','登公簿','見交印','小沛報'])assert.equal(await point(n).count(),0);
 await speak('查公簿');assert.match(await page.locator('#line').textContent(),/府印已交接一次/);await finish();
 await speak('糜竺');await finish();assert.deepEqual(await progress(),{phase:'news'});
 await leave();await speak('離開');await absent(/小沛/);await pick('留下');
 const p=await profile();assert.equal(p.playerOfficer.fragments,40);assert.deepEqual(p.rewards,claims.rewards);assert.deepEqual(p.chests,claims.chests);
 assert.deepEqual(p.storyEvents.xuzhouRelief,{phase:'listed'});assert.deepEqual(p.storyEvents.pingyuanFarewell,{phase:'heard'});
 assert.deepEqual(p.storyEvents.xuzhouEvacuation,{handed:true,placed:true,scouted:true,checked:true,wonRun:'old-62',last:{runId:'old-62',outcome:'victory'}});
 assert.deepEqual(Object.keys(p.storyEvents).sort(),['dongCoalition','dongFinale','dongHulao','dongRelief','dongSishui','existing','northEscort','northLetter','pingyuanFarewell','xuzhouEvacuation','xuzhouRelief','xuzhouSeal']);
 assert.equal(await page.evaluate(k=>{const old=localStorage.getItem(k),v=JSON.parse(old);return ['chapter-4-3','chapter-4-4','chapter-4'].every(id=>ProgressRewards.claim(v,id)===null)&&JSON.stringify(v)===old;},main),true);
 const s=await page.evaluate(()=>FiveVFiveGame.read());assert.equal(s.battle,null);assert.equal(s.coins,43210);assert.equal(s.world.current,'徐州');assert.equal(Object.keys(s.items).some(k=>/seal|印/i.test(k)),false);
 assert.equal(await page.evaluate(k=>JSON.parse(localStorage.getItem(k)).flags.oldQuest,city),true);
 assert.equal(await page.evaluate(k=>localStorage.getItem(k),defense),'{"sentinel":"other edition"}');
 assert.deepEqual(bad,[]);
 await context.close();console.log('PASS '+(offline?'completely offline service worker':'390×844 true Swallow home with old achievements')+' original palace trust→register→seal once→courier; no inventory seal/reward/7-1');
}
(async()=>{let b;try{verifyPack();b=await playwright.chromium.launch(bin?{executablePath:bin,args:['--no-sandbox']}:{channel:'msedge'});await run(b,false);await run(b,true);}finally{await b?.close();server.close();}})().catch(e=>{console.error(e);process.exitCode=1;});
