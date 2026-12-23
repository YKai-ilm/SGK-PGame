'use strict';
const assert=require('node:assert/strict'),crypto=require('node:crypto'),fs=require('node:fs'),path=require('node:path'),os=require('node:os');
let playwright;try{playwright=require('playwright');}catch{const user=path.join(os.homedir(),'.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright');playwright=require(fs.existsSync(user)?user:'/opt/codex/runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright');}
const PORT=process.env.PORT||'42832';process.env.PORT=PORT;
const server=require('./serve.cjs');
const main='sgk-swallow-interface-preview-v1',city='sgk-swallow-xuzhou-story-v1',party='sgk-swallow-party-v1',peach='sgk-swallow-taoyuan-dialogue-v1',defense='three-kingdoms-interface-preview-v1';
const prefix='http://127.0.0.1:'+PORT+'/swallow/';
const bin=process.env.BROWSER_EXECUTABLE;
const hash=b=>crypto.createHash('sha256').update(b).digest('hex');
function verifyPack(){
 const game=path.resolve(__dirname,'../dist/swallow'),man=JSON.parse(fs.readFileSync(path.join(game,'offline-manifest.json')));
 for(const [file,expected] of [
  ['小沛城內-v1.webp','13b817ae0053fb4fac1a501cb0957b2a88d1516847ebde99953913ad56ff5e78'],
  ['小沛至下邳交界-v1.webp','2c9cb29ea599c6a5168d19afbcc421e0540d88ee6cd975373d6a82d18f006ff8'],
  ['平原驛道-v1.webp','8e380a91a7150da8732e906099798dc6fe61c62227a58625a1dd1d67f6f11387'],
  ['共用室內場景/客棧-v1.webp','07899eb92230f142256b83a53eb6e6ead7d43d7d686f24ceb4d0dd33132fc5f8']
 ]){
  const r=man.assets.find(a=>a.file===file),b=fs.readFileSync(path.join(game,file));
  assert.equal(hash(b),expected);assert.equal(hash(b),r.hash);assert.equal(r.bytes,b.length);
 }
 assert(man.assets.some(x=>x.file==='小沛求宿劇情.js'));
 assert(!man.assets.some(x=>/^小沛.+\.png$|^下邳水門.+\.png$/.test(x.file)));
 const tower=JSON.parse(fs.readFileSync(path.resolve(__dirname,'../dist/offline-manifest.json')));
 assert(!tower.assets.some(x=>/^小沛求宿劇情|^小沛城內-v1|^小沛至下邳交界-v1/.test(x.file)));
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
 const progress=()=>page.evaluate(()=>XiaopeiStayUI.progress());
 const Y=require('../variants/five-v-five/轅門經典資料.js');let expectedReceipts=[];const expected=phase=>({phase,yuanmenVersion:1,yuanmenReceipts:expectedReceipts});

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
   localStorage.setItem(main,JSON.stringify({version:1,mode:'story',storyFaction:change.faction===undefined?'蜀':change.faction,tutorial:{status:'skipped'},teams:{},unlocks:{story:{heroes:['劉備','關羽','張飛'],letters:[]},battle:{heroes:[],letters:[]}},storyEvents:{dongCoalition:coal,dongRelief:relief,dongSishui:sishui,dongHulao:{...hulao,...change.hulao},existing:{keep:true},dongFinale:{phase:change.finale===undefined?"departed":change.finale},northLetter:{phase:'routed'},northEscort:{wonRun:'old-52',checked:true,reported:true,...change.escort},pingyuanFarewell:{phase:change.phase||'heard'},xuzhouRelief:{phase:change.reliefPhase||'listed'},xuzhouEvacuation:{handed:true,placed:true,scouted:true,checked:true,wonRun:'old-62',last:{runId:'old-62',outcome:'victory'},...change.evac},xuzhouSeal:{phase:change.seal||'news'},...change.storyEvents},rewards,chests:{story:{trainingXP:120}}}));
   localStorage.setItem(city,JSON.stringify({scene:change.scene||'內城',flags:{introduced:true,accepted:true,oldQuest:true},history:[]}));
   localStorage.setItem(peach,JSON.stringify({party:['關羽','張飛']}));
   localStorage.setItem(party,JSON.stringify({version:1,scene:'陳留',world:{current:'徐州'},progress:{routeKnown:true},coins:43210,villageCoinsReceived:43210,items:{protectionSmoke:2,revivalPill:3},party:['劉備','關羽','張飛'].map(name=>({name,hp:150,max:150,attack:80,speed:10,xp:0})),battle:null,formation:'front3'}));
  },{main,city,party,peach,defense,coal,relief,sishui,hulao,rewards,change});
  await go('徐州劇情.html');await stage(change.expected||'徐州城');
 };





 const x='徐州城',road='徐州至小沛驛路',town='小沛城內',lodge='小沛館舍',edge='小沛至下邳交界';
 const capture=async name=>{if(!offline&&process.env.DONG_71_SCREENSHOT)await page.screenshot({path:path.join(path.dirname(process.env.DONG_71_SCREENSHOT),name),fullPage:false});};
 const asset=async name=>{const el=page.locator('#backdrop');assert.equal(await el.getAttribute('src'),name);await el.evaluate(i=>i.decode());};
 const entry=async()=>{await speak('赴小沛');await pick('確認赴小沛');await stage(road);};
 const enterTown=async()=>{await speak('進小沛');await stage(town);};
 const enterLodge=async()=>{await speak('進館舍');await stage(lodge);};
 const returnTown=async()=>{await speak('回小沛');await stage(town);};
 await go('index.html');
 if(offline){
  await page.evaluate(()=>navigator.serviceWorker.ready);
  await page.waitForFunction(()=>!!navigator.serviceWorker.controller,null,{timeout:65000});
  await context.setOffline(true);
 }
 if(!offline)for(const change of [
  {seal:'sealed'},
  {seal:'recorded'},
  {evac:{checked:false},scene:lodge},
  {faction:'魏',scene:edge,storyEvents:{xiaopeiStay:{phase:'routed'}}}
 ]){
  await seed(change);assert.equal(await point('赴小沛').count(),0);assert.equal(await page.evaluate(()=>XiaopeiStayUI.completed()),false);
 }
 await seed(offline?{}:{faction:null});
 await go('index.html');
 const claims=await page.evaluate(k=>{
  const s=JSON.parse(localStorage.getItem(k));
  s.playerOfficer={version:1,id:'xiaopei-old-save',name:'驗證君',style:'武',rank:0,level:1,rebirth:0,fragments:0,xp:0,points:{str:0,int:0,lead:0,body:0,agi:0,charm:0}};
  const records=['chapter-4-3','chapter-4-4','chapter-4'].map(id=>ProgressRewards.claim(s,id));
  localStorage.setItem(k,JSON.stringify(s));return {records,rewards:s.rewards,chests:s.chests};
 },main);
 assert.deepEqual(claims.records.map(x=>x.playerFragments),[10,10,20]);assert.equal(claims.records[2].chestCount,1);
 await page.locator('[data-page="journey"]').first().tap();await page.locator('#depart').tap();await stage(x);
 await speak('赴小沛');await pick('稍後再去');await stage(x);assert.deepEqual(await progress(),{});
 await speak('赴小沛');await pick('確認赴小沛');await page.locator('#nextLine').tap();await page.reload();await stage(x);
 assert.deepEqual(await progress(),{});await finish();await stage(road);await asset('平原驛道-v1.webp');
 assert.deepEqual(await progress(),expected('traveled'));
 await speak('回徐州');await stage(x);await entry();await enterTown();await asset('小沛城內-v1.webp');await capture('小沛城內-手機驗證.png');
 assert.equal(await point('往交界').count(),0);await enterLodge();await asset('共用室內場景/客棧-v1.webp');await capture('小沛館舍-手機驗證.png');
 assert.equal(await point('糜竺').count(),0);assert.equal(await point('陳登').count(),0);
 await speak('呂布');await page.locator('#nextLine').tap();await page.locator('#closeTalk').tap();await returnTown();await enterLodge();
 assert.deepEqual(await progress(),expected('traveled'));
 await speak('呂布');await finish();assert.deepEqual(await progress(),expected('heard'));
 await speak('呂布');await pick('稍候再議');await returnTown();await speak('回驛路');await stage(road);await speak('回徐州');await stage(x);
 await entry();await enterTown();await enterLodge();assert.deepEqual(await progress(),expected('heard'));
 await speak('呂布');await pick('准暫借館舍，不交城防');await page.locator('#nextLine').tap();await page.reload();await stage(lodge);
 assert.deepEqual(await progress(),expected('heard'));await finish();assert.deepEqual(await progress(),expected('lent'));assert.equal(await point('呂布').count(),0);
 await speak('查登記');assert.match(await page.locator('#line').textContent(),/一次暫借.*府印與城防未交/);await finish();
 await speak('糜竺');await page.locator('#nextLine').tap();await page.reload();assert.deepEqual(await progress(),expected('lent'));await finish();
 assert.deepEqual(await progress(),expected('briefed'));assert.equal(await point('陳登').count(),0);
 await returnTown();assert.equal(await point('往交界').count(),0);await enterLodge();
 for(const step of Y.steps){
  const here=await page.locator('#place').textContent();
  if(step.scene===Y.field&&!here.includes(Y.field)){if(here.includes(lodge))await returnTown();if(here.includes(Y.tent))await speak('離開');else await speak('議和轅門');await stage(Y.field);}
  if(step.scene===Y.tent&&!here.includes(Y.tent)){await speak('中軍帳');await stage(Y.tent);}
  if(step.scene===lodge&&!here.includes(lodge)){if(here.includes(Y.tent)){await speak('離開');await stage(Y.field);}await speak('離開');await stage(town);await enterLodge();}
  await speak(step.label);
  if(step.art){await page.locator('#classicStoryArt').waitFor();await page.locator('#classicStoryArt img').evaluate(i=>i.decode());}
  await page.locator('#nextLine').tap();await page.reload();await stage(step.scene);assert.deepEqual(await progress(),expected('briefed'));
  await finish();expectedReceipts.push(step.id);assert.deepEqual(await progress(),expected('briefed'));assert.equal(await point('陳登').count(),step.id==='returned'?1:0);
 }
 await speak('陳登');await page.locator('#nextLine').tap();await page.reload();assert.deepEqual(await progress(),expected('briefed'));await finish();await stage(lodge);await pick('關閉');
 assert.deepEqual(await progress(),expected('routed'));assert.equal(await point('陳登').count(),0);
 await go('index.html');await page.locator('[data-page="journey"]').first().tap();await page.locator('#depart').tap();await stage(lodge);
 await returnTown();await speak('往交界');await stage(edge);await asset('小沛至下邳交界-v1.webp');
 await speak('看去向');assert.match(await page.locator('#menu[open]').textContent(),/尚未抵達水門.*前往下邳城外/);await capture('下邳交界-手機驗證.png');await pick('關閉');
 await page.reload();await stage(edge);await returnTown();await enterLodge();
 for(const n of ['呂布','糜竺','陳登'])assert.equal(await point(n).count(),0);
 const p=await profile();assert.deepEqual(p.rewards,claims.rewards);assert.deepEqual(p.chests,claims.chests);assert.equal(p.playerOfficer.fragments,40);
 assert.deepEqual(p.storyEvents.xuzhouSeal,{phase:'news'});assert.deepEqual(p.storyEvents.xiaopeiStay,expected('routed'));
 assert.deepEqual(p.storyEvents.xuzhouEvacuation,{handed:true,placed:true,scouted:true,checked:true,wonRun:'old-62',last:{runId:'old-62',outcome:'victory'}});
 assert.deepEqual(p.unlocks.story.heroes,['劉備','關羽','張飛']);assert.equal(p.storyItems?.seal,undefined);
 assert.deepEqual(Object.keys(p.storyEvents).sort(),['dongCoalition','dongFinale','dongHulao','dongRelief','dongSishui','existing','northEscort','northLetter','pingyuanFarewell','xiaopeiStay','xuzhouEvacuation','xuzhouRelief','xuzhouSeal']);
 const g=await page.evaluate(()=>FiveVFiveGame.read());assert.equal(g.world.current,'徐州');assert.equal(g.coins,43210);assert.equal(g.battle,null);assert.equal(g.townLodging,undefined);
 assert.equal(await page.evaluate(()=>WorldTravel.unlocked('小沛')||WorldTravel.unlocked('下邳')),false);
 assert.equal(await page.evaluate(k=>localStorage.getItem(k),defense),'{"sentinel":"other edition"}');
 assert.equal(await page.evaluate(k=>JSON.parse(localStorage.getItem(k)).flags.oldQuest,city),true);
 assert.deepEqual(bad,[]);
 if(!offline){await seed({scene:lodge,expected:lodge,storyEvents:{xiaopeiStay:{phase:'briefed',legacy:'keep'}}});assert.equal(await point('孫乾').count(),0);await speak('陳登');await finish();await pick('關閉');assert.deepEqual(await progress(),{phase:'routed',legacy:'keep'});}
 await context.close();console.log('PASS '+(offline?'completely offline service worker':'390×844 true Swallow home and old save')+' 7-1 voluntary/defer/return/confirmed lodging once, no real rest, no roster/reward or 7-2');
}
(async()=>{let b;try{verifyPack();b=await playwright.chromium.launch(bin?{executablePath:bin,args:['--no-sandbox']}:{channel:'msedge'});await run(b,false);await run(b,true);}finally{await b?.close();server.close();}})().catch(e=>{console.error(e);process.exitCode=1;});
