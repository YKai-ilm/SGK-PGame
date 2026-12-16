'use strict';
const assert=require('node:assert/strict'),crypto=require('node:crypto'),fs=require('node:fs'),path=require('node:path'),os=require('node:os');
let playwright;try{playwright=require('playwright');}catch{const user=path.join(os.homedir(),'.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright');playwright=require(fs.existsSync(user)?user:'/opt/codex/runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright');}
const PORT=process.env.PORT||'42826';process.env.PORT=PORT;
const server=require('./serve.cjs');
const main='sgk-swallow-interface-preview-v1',city='sgk-swallow-xuzhou-story-v1',party='sgk-swallow-party-v1',peach='sgk-swallow-taoyuan-dialogue-v1',defense='three-kingdoms-interface-preview-v1';
const prefix='http://127.0.0.1:'+PORT+'/swallow/';
const bin=process.env.BROWSER_EXECUTABLE;
const hash=b=>crypto.createHash('sha256').update(b).digest('hex');
function verifyPack(){
 const game=path.resolve(__dirname,'../dist/swallow'),man=JSON.parse(fs.readFileSync(path.join(game,'offline-manifest.json')));
 const record=man.assets.find(a=>a.file==='徐州北門-v1.webp'),b=fs.readFileSync(path.join(game,record.file));
 assert.equal(hash(b),'cafbc35a742643504004c8a00f802eedf6d7df9c9d04d27e52ae211285e83600');
 assert.equal(hash(b),record.hash);assert.equal(b.length,record.bytes);
 assert(man.assets.some(x=>x.file==='故城新難劇情.js'));
 assert(!man.assets.some(x=>/^徐州北門.+\.png$|^泗水渡口-v1/.test(x.file)));
 const tower=JSON.parse(fs.readFileSync(path.resolve(__dirname,'../dist/offline-manifest.json')));
 assert(!tower.assets.some(x=>/^故城新難劇情|^徐州北門-v1/.test(x.file)));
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
 const progress=()=>page.evaluate(()=>XuzhouReliefUI.progress());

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
   localStorage.setItem(main,JSON.stringify({version:1,mode:'story',storyFaction:change.faction===undefined?'蜀':change.faction,tutorial:{status:'skipped'},teams:{},unlocks:{story:{heroes:['劉備','關羽','張飛'],letters:[]},battle:{heroes:[],letters:[]}},storyEvents:{dongCoalition:coal,dongRelief:relief,dongSishui:sishui,dongHulao:{...hulao,...change.hulao},existing:{keep:true},dongFinale:{phase:change.finale===undefined?"departed":change.finale},northLetter:{phase:'routed'},northEscort:{wonRun:'old-52',checked:true,reported:true,...change.escort},pingyuanFarewell:{phase:change.phase||'heard'},...change.storyEvents},rewards,chests:{story:{trainingXP:120}}}));
   localStorage.setItem(city,JSON.stringify({scene:change.scene||'平原驛道',flags:{introduced:true,accepted:true,oldQuest:true},history:[]}));
   localStorage.setItem(peach,JSON.stringify({party:['關羽','張飛']}));
   localStorage.setItem(party,JSON.stringify({version:1,scene:'陳留',world:{current:'陳留'},progress:{routeKnown:true},coins:43210,villageCoinsReceived:43210,items:{protectionSmoke:2,revivalPill:3},party:['劉備','關羽','張飛'].map(name=>({name,hp:150,max:150,attack:80,speed:10,xp:0})),battle:null,formation:'front3'}));
  },{main,city,party,peach,defense,coal,relief,sishui,hulao,rewards,change});
  await go('討董會盟.html');await stage(change.invalid?'陳留':'平原驛道');
 };



 const art=async name=>{
  const img=page.locator('#backdrop');assert.equal(await img.getAttribute('src'),name);
  assert.equal(await img.evaluate(async el=>{await el.decode();return el.naturalWidth+'x'+el.naturalHeight;}),'1024x1536');
 };
 const north=async()=>{await speak('往北門');await stage('徐州北門');};
 const town=async()=>{await speak('回內城');await stage('徐州城');};
 const dismiss=async()=>{if(await menu('關閉').count())await pick('關閉');};
 const shoot=async name=>{if(!offline&&process.env.DONG_61_SCREENSHOT)await page.screenshot({path:path.join(path.dirname(process.env.DONG_61_SCREENSHOT),name),fullPage:false});};
 const journey=async()=>{await go('index.html');await page.locator('[data-page="journey"]').first().tap();};
 await go('index.html');
 if(offline){
  await page.evaluate(()=>navigator.serviceWorker.ready);
  await page.waitForFunction(()=>!!navigator.serviceWorker.controller,null,{timeout:65000});await context.setOffline(true);
 }
 if(!offline){
  for(const change of [{phase:'parted'},{faction:'吳',invalid:true},{invalid:true,storyEvents:{northEscort:{reported:false}}}]){
   await seed(change);assert.equal(await point('赴徐州').count(),0);
   if(!change.invalid)assert.equal(await point('驛卒').count(),1);
  }
 }
 await seed(offline?{}:{faction:null});
 await go('index.html');
 const claims=await page.evaluate(k=>{
  const s=JSON.parse(localStorage.getItem(k));
  s.playerOfficer={version:1,id:'xuzhou-old-save-test',name:'驗證君',style:'武',rank:0,level:1,rebirth:0,fragments:0,xp:0,points:{str:0,int:0,lead:0,body:0,agi:0,charm:0}};
  const records=['chapter-4-3','chapter-4-4','chapter-4'].map(id=>ProgressRewards.claim(s,id));
  localStorage.setItem(k,JSON.stringify(s));return {records,rewards:s.rewards,chests:s.chests};
 },main);
 assert.deepEqual(claims.records.map(x=>x.playerFragments),[10,10,20]);
 await journey();await page.getByText('繼續平原行旅',{exact:true}).tap();await stage('平原驛道');
 await speak('赴徐州');await pick('稍後再去');await stage('平原驛道');assert.deepEqual(await progress(),{});
 await page.evaluate(()=>{const g=FiveVFiveGame,s=g.read();s.townLodging={pending:{id:'blocked-test'}};localStorage.setItem(g.key,JSON.stringify(s));});
 await speak('赴徐州');await absent('確認赴徐州');assert.match(await page.locator('#menu[open]').textContent(),/先完成目前行程或住宿/);await dismiss();
 await page.evaluate(()=>{const g=FiveVFiveGame,s=g.read();delete s.townLodging;localStorage.setItem(g.key,JSON.stringify(s));});
 await speak('赴徐州');await pick('確認赴徐州');await page.locator('#nextLine').tap();await page.reload();await stage('平原驛道');assert.deepEqual(await progress(),{});
 await finish();await page.waitForURL(u=>decodeURI(u.pathname).endsWith('/徐州劇情.html'));await stage('徐州城');
 assert.deepEqual(await progress(),{phase:'arrived'});await art('徐州城內城-v3-王宮役所對調.webp');
 for(const [label,place] of [['役所','役所'],['城主府','城主府'],['武器店','武器店'],['防具店','防具店'],['道具店','道具店']]){
  await speak(label);await stage(place);await speak('離開');await stage('徐州城');
 }
 assert.equal(await page.evaluate(()=>FiveVFiveGame.worldCurrent()),'徐州');
 await north();await art('徐州北門-v1.webp');await shoot('徐州北門-手機驗證.png');
 assert.equal(await point('陶謙').count(),0);assert.equal(await point('糜竺').count(),0);assert.equal(await point('往泗水').count(),0);
 await speak('車隊');await finish();assert.deepEqual(await progress(),{phase:'arrived'});
 await speak('書吏');await page.locator('#nextLine').tap();await page.reload();await stage('徐州北門');assert.deepEqual(await progress(),{phase:'arrived'});
 await finish();assert.deepEqual(await progress(),{phase:'clerk'});
 await town();await speak('離開');await pick('循來路回平原驛道');await page.waitForURL(u=>decodeURI(u.pathname).endsWith('/討董會盟.html'));await stage('平原驛道');
 assert.equal(await point('驛卒').count(),0);assert.deepEqual(await progress(),{phase:'clerk'});assert.equal(await page.evaluate(()=>FiveVFiveGame.worldCurrent()),'陳留');
 await speak('赴徐州');await pick('確認赴徐州');await stage('徐州城');await north();
 assert.equal(await point('書吏').count(),0);assert.equal(await point('糜竺').count(),0);
 await speak('陶謙');await page.locator('#nextLine').tap();await page.reload();assert.deepEqual(await progress(),{phase:'clerk'});await finish();
 assert.deepEqual(await progress(),{phase:'tao'});assert.equal(await point('往泗水').count(),0);
 await town();await north();await journey();await page.locator('#depart').tap();await stage('徐州北門');
 await speak('糜竺');await page.locator('#nextLine').tap();await page.reload();assert.deepEqual(await progress(),{phase:'tao'});await finish();await dismiss();
 assert.deepEqual(await progress(),{phase:'listed'});await speak('往泗水');assert.match(await page.locator('#menu[open]').textContent(),/6-2.*尚未開放/);await shoot('泗水方向未開-手機驗證.png');await dismiss();await stage('徐州北門');
 await town();await north();await page.reload();await stage('徐州北門');
 for(const npc of ['書吏','陶謙','糜竺'])assert.equal(await point(npc).count(),0);
 const p=await profile();assert.deepEqual(p.rewards,claims.rewards);assert.deepEqual(p.chests,claims.chests);assert.equal(p.playerOfficer.fragments,40);
 assert.deepEqual(p.storyEvents.pingyuanFarewell,{phase:'heard'});assert.deepEqual(p.storyEvents.xuzhouRelief,{phase:'listed'});
 assert.deepEqual(Object.keys(p.storyEvents).sort(),['dongCoalition','dongFinale','dongHulao','dongRelief','dongSishui','existing','northEscort','northLetter','pingyuanFarewell','xuzhouRelief']);
 assert.equal(await page.evaluate(k=>JSON.parse(localStorage.getItem(k)).flags.oldQuest,city),true);
 assert.equal(await page.evaluate(k=>localStorage.getItem(k),defense),'{"sentinel":"other edition"}');
 assert.equal(await page.evaluate(()=>FiveVFiveGame.read().battle),null);assert.equal(await page.evaluate(()=>FiveVFiveGame.read().coins),43210);
 assert.equal(await page.evaluate(()=>WorldTravel.unlocked('平原')),false);assert.deepEqual(bad,[]);
 await context.close();console.log('PASS '+(offline?'completely offline service worker':'390×844 true home and old save')+' 6-1 voluntary native Xuzhou route, shops, reverse/reload, relief list once, no 6-2/reward/map unlock');
}
(async()=>{let b;try{verifyPack();b=await playwright.chromium.launch(bin?{executablePath:bin,args:['--no-sandbox']}:{channel:'msedge'});await run(b,false);await run(b,true);}finally{await b?.close();server.close();}})().catch(e=>{console.error(e);process.exitCode=1;});
