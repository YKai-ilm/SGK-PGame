'use strict';
const assert=require('node:assert/strict'),crypto=require('node:crypto'),fs=require('node:fs'),path=require('node:path'),os=require('node:os');
let playwright;try{playwright=require('playwright');}catch{const user=path.join(os.homedir(),'.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright');playwright=require(fs.existsSync(user)?user:'/opt/codex/runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright');}
const PORT=process.env.PORT||'42812';process.env.PORT=PORT;
const server=require('./serve.cjs');
const main='sgk-swallow-interface-preview-v1',city='sgk-swallow-xuzhou-story-v1',party='sgk-swallow-party-v1',peach='sgk-swallow-taoyuan-dialogue-v1',defense='three-kingdoms-interface-preview-v1';
const prefix='http://127.0.0.1:'+PORT+'/swallow/';
const bin=process.env.BROWSER_EXECUTABLE;
const hash=b=>crypto.createHash('sha256').update(b).digest('hex');
function verifyPack(){
 const game=path.resolve(__dirname,'../dist/swallow'),man=JSON.parse(fs.readFileSync(path.join(game,'offline-manifest.json')));
 const built=man.assets.find(a=>a.file==='汜水關前陣-v1.webp');
 const establishedArt=fs.readFileSync(path.resolve(__dirname,'handbook-overlay/shu-scenes/sishui-approach.webp'));
 const provenance=JSON.parse(fs.readFileSync(path.resolve(__dirname,'../variants/five-v-five/汜水關前陣-v1-來源.json')));
 const art=fs.readFileSync(path.join(game,built.file));
 assert.equal(provenance.sha256,'34eed7225ac52caa58ad377a4ddf38fff7c714518233a1788ba4fd6cc372dd56');
 assert.equal(hash(establishedArt),hash(art));
 assert.equal(hash(art),'aa56d0fee3cdff7ced803974539da7d2f2fafda795c694fff6b575bc0221d6ef');
 assert.equal(hash(art),built.hash);assert.equal(art.byteLength,built.bytes);
 for(const name of ['汜水關前陣-v1.webp','汜水交鋒進度.js','汜水交鋒劇情.js','討董會盟.html','battle.html'])assert.ok(man.assets.some(a=>a.file===name),'swallow pack needs '+name);
 assert.ok(!man.assets.some(a=>a.file==='汜水關前陣-v1.png'));
 const tower=JSON.parse(fs.readFileSync(path.resolve(__dirname,'../dist/offline-manifest.json')));
 assert.ok(!tower.assets.some(a=>/汜水交鋒|汜水關前陣/.test(a.file)));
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
 const speak=n=>point(n).tap();
 const pick=n=>menu(n).tap();
 const hide=async()=>{if(await menu('關閉').count())await pick('關閉');};
 const stage=name=>page.locator('#place').getByText(name,{exact:true}).waitFor({state:'visible'});
 const read=()=>page.evaluate(()=>DongSishui.progress());
 const profile=()=>page.evaluate(k=>JSON.parse(localStorage.getItem(k)),main);
 const battle=()=>page.evaluate(()=>FiveVFiveGame.read().battle);
 async function finish(){
  for(let i=0;i<20;i++){
   if(!await page.evaluate(k=>JSON.parse(localStorage.getItem(k)||'{}').active,city))return;
   if(await page.locator('#dialogue').isHidden()&&await page.locator('#resume').isVisible())await page.locator('#resume').tap();
   await page.locator('#nextLine').tap();
  }throw Error('dialogue stuck');
 }
 const relief={ordered:true,briefed:true,won:true,wonRun:'old-dong-42',handedOver:true,completed:true};
 async function seed(change={}){
  await page.evaluate(({main,city,party,peach,defense,relief,change})=>{
   localStorage.setItem(defense,JSON.stringify({sentinel:'other edition'}));
   localStorage.setItem(main,JSON.stringify({version:1,mode:'story',storyFaction:'蜀',tutorial:{status:'skipped'},teams:{},unlocks:{story:{heroes:['劉備','關羽','張飛'],letters:[]},battle:{heroes:[],letters:[]}},storyEvents:{dongCoalition:{ordered:true,registered:true,introduced:true,briefed:true,completed:true},dongRelief:{...relief,...change.relief},existing:{keep:true}},rewards:{wallet:{coins:1320,diamonds:3}},chests:{story:{trainingXP:120}},...change.profile}));
   localStorage.setItem(city,JSON.stringify({scene:'聯軍營地',flags:{},history:[]}));
   localStorage.setItem(peach,JSON.stringify({party:change.companions||[]}));
   localStorage.setItem(party,JSON.stringify({version:1,scene:'陳留',world:{current:'陳留'},progress:{routeKnown:true},coins:1320,villageCoinsReceived:1320,items:{protectionSmoke:2,revivalPill:3},party:['劉備','關羽','張飛'].map(name=>({name,hp:150,max:150,attack:80,speed:10,xp:0})),battle:null,formation:'front3'}));
  },{main,city,party,peach,defense,relief,change});
  await go('討董會盟.html');await stage('聯軍營地');
 }
 if(offline){
  await go('index.html');
  await page.evaluate(()=>navigator.serviceWorker.ready);
  await page.waitForFunction(()=>!!navigator.serviceWorker.controller,null,{timeout:45000});
  await context.setOffline(true);
 }else await go('index.html');

 if(!offline)for(const change of [{relief:{won:false,handedOver:false,completed:false}},{relief:{handedOver:false,completed:false}},{relief:{completed:false}},{profile:{storyFaction:'魏'}}]){
  await seed(change);await speak('袁紹');await absent('聽取汜水軍令');await finish();
  await speak('離開');await absent('前往汜水關前陣');await pick('留下');assert.deepEqual(await read(),{});
 }
 await seed(offline?{companions:['關羽']}:{profile:{storyFaction:null}});
 await speak('袁紹');await pick('稍作休整');assert.deepEqual(await read(),{});
 await speak('離開');await absent('前往汜水關前陣');await pick('留下');
 await speak('袁紹');await pick('聽取汜水軍令');await page.locator('#nextLine').tap();await page.reload();
 assert.equal((await read()).ordered,undefined);await finish();await hide();assert.equal((await read()).ordered,true);
 await speak('離開');await pick('前往汜水關前陣');await stage('汜水關前陣');
 const image=page.locator('#backdrop');assert.equal(await image.getAttribute('src'),'汜水關前陣-v1.webp');assert.equal(await image.evaluate(async i=>{await i.decode();return i.naturalWidth+'x'+i.naturalHeight;}),'1024x1536');
 await speak('華雄');await finish();await absent('開始作戰');assert.equal((await read()).challenged,undefined);
 await speak('軍吏');await finish();await speak('華雄');
 const speakers=await page.evaluate(key=>JSON.parse(localStorage.getItem(key)).active.lines.map(l=>l[0]),city);
 assert.equal(speakers.includes('關羽'),offline,'script companion only, not owned/active battle card');
 await finish();await pick('稍作準備');await speak('返回聯軍營地');await stage('聯軍營地');
 await speak('離開');await pick('前往汜水關前陣');await page.reload();await stage('汜水關前陣');
 const open=async()=>{await speak('華雄');await pick('開始作戰');await page.waitForURL('**/battle.html?campaign=1');await page.waitForFunction(()=>!!window.FiveVFiveGame?.read().battle?.dongSishui);return battle();};
 const back=async()=>{await page.reload();await page.locator('#returnBattle').tap();await page.waitForURL(u=>decodeURI(u.pathname).endsWith('/討董會盟.html'));await stage('汜水關前陣');};
 let b=await open();assert.equal(b.terrain,'river');assert.equal(b.enemies.length,5);
 assert.deepEqual(b.enemies.map(u=>u.name),['汜水前衛','華雄','汜水槍兵','李肅','汜水弓兵']);
 assert.ok(b.enemies.every(u=>u.hp>0&&u.attack>0));assert.equal(b.returnPage,'討董會盟.html');
 await page.reload();assert.equal((await battle()).id,b.id);
 if(!offline){
  const first=b.dongSishui.runId;
  assert.equal(await page.evaluate(a=>DongSishui.settle(a,'victory',999999),'forged'),false);
  await page.evaluate(()=>FiveVFiveGame.retreat());await back();assert(!(await read()).wonRun);assert.equal((await read()).last.outcome,'retreat');
  b=await open();assert.notEqual(b.dongSishui.runId,first);
  assert.equal(await page.evaluate(a=>DongSishui.settle(a,'victory',999999),first),false);
  await page.evaluate(()=>{const g=FiveVFiveGame,s=g.read();g.setMode('auto');const newState=g.read();newState.party.forEach(u=>u.hp=0);localStorage.setItem(g.key,JSON.stringify(newState));g.step();});
  assert.equal((await battle()).outcome,'defeat');await back();assert(!(await read()).wonRun);
  await page.evaluate(()=>{const g=FiveVFiveGame,s=g.read();s.party.forEach(u=>u.hp=u.max);localStorage.setItem(g.key,JSON.stringify(s));});b=await open();
 }
 const won=await page.evaluate(()=>{
  const g=FiveVFiveGame,s=g.read();s.battle.enemies.forEach(u=>{u.hp=1;u.def=0;});s.party.forEach(u=>{u.hp=u.max;});localStorage.setItem(g.key,JSON.stringify(s));
  g.setMode('auto');let ticks=0;while(!g.read().battle.outcome&&ticks++<300)g.step();
  const state=g.read();return {outcome:state.battle.outcome,coins:state.coins,run:state.battle.dongSishui.runId,loot:state.battle.officerLootNames||[]};
 });
 assert.equal(won.outcome,'victory');assert(won.coins>1320);assert.deepEqual(won.loot,[]);
 await back();assert.equal((await read()).wonRun,won.run);assert.equal((await profile()).rewards.wallet.coins,won.coins);assert(!(await read()).checked);assert.equal(await point('華雄').count(),0);
 assert.equal(await page.evaluate(k=>{
   const was=localStorage.getItem(k);const p=JSON.parse(was);
   return DongSishui.settle(p.storyEvents.dongSishui.wonRun,'victory',123456)&&was===localStorage.getItem(k);
 },main),true,'duplicate report keeps same wallet');
 await speak('返回聯軍營地');await speak('袁紹');await finish();assert(!(await read()).reported);
 await speak('離開');await pick('前往汜水關前陣');await speak('進入汜水關');await speak('守備署');await page.reload();await speak('軍吏');await finish();await hide();assert((await read()).checked);
 await speak('回關內');await speak('返回關外');
 if(!offline&&process.env.DONG43_SCREENSHOT)await page.screenshot({path:process.env.DONG43_SCREENSHOT,fullPage:false});
 await speak('返回聯軍營地');await speak('袁紹');await finish();await hide();
 await page.reload();assert((await read()).reported);await speak('離開');await absent('虎牢');await pick('留下');
 await speak('袁紹');await pick('稍作休整');assert.deepEqual(await page.evaluate(()=>DongHulao.progress()),{});await speak('袁紹');assert.equal(await menu('聽取虎牢軍令').count(),1);await pick('稍作休整');
 const end=await profile();assert.deepEqual(end.storyEvents.dongRelief,relief);assert.deepEqual(end.storyEvents.existing,{keep:true});
 assert.deepEqual(end.rewards.wallet,{coins:won.coins,diamonds:3});assert.equal(end.chests.story.trainingXP,120);
 assert(!end.officerEncounterReceipts||Object.keys(end.officerEncounterReceipts).length===0);
 assert(!end.storyEvents.dongHulao);assert(!end.unlocks.story.heroes.includes('華雄'));assert(!end.unlocks.story.heroes.includes('李肅'));
 assert.equal(await page.evaluate(k=>localStorage.getItem(k),defense),'{"sentinel":"other edition"}');
 assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
 assert.deepEqual(bad,[]);
 await context.close();console.log('PASS '+(offline?'service-worker completely offline':'390×844 old-save and actual battle')+' 4-3 route, battle and return; 4-2 and other edition unchanged; voluntary 4-4 after 袁紹, not automatically ordered');
}
(async()=>{let b;try{verifyPack();b=await playwright.chromium.launch(bin?{executablePath:bin,args:['--no-sandbox']}:{channel:'msedge'});await run(b,false);await run(b,true);}finally{await b?.close();server.close();}})().catch(e=>{console.error(e);process.exitCode=1;});
