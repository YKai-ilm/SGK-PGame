'use strict';
const assert=require('node:assert/strict'),crypto=require('node:crypto'),fs=require('node:fs'),path=require('node:path'),os=require('node:os');
let playwright;try{playwright=require('playwright');}catch{const user=path.join(os.homedir(),'.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright');playwright=require(fs.existsSync(user)?user:'/opt/codex/runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright');}
const PORT=process.env.PORT||'42828';process.env.PORT=PORT;
const server=require('./serve.cjs');
const main='sgk-swallow-interface-preview-v1',city='sgk-swallow-xuzhou-story-v1',party='sgk-swallow-party-v1',peach='sgk-swallow-taoyuan-dialogue-v1',defense='three-kingdoms-interface-preview-v1';
const prefix='http://127.0.0.1:'+PORT+'/swallow/';
const bin=process.env.BROWSER_EXECUTABLE;
const hash=b=>crypto.createHash('sha256').update(b).digest('hex');
function verifyPack(){
 const game=path.resolve(__dirname,'../dist/swallow'),man=JSON.parse(fs.readFileSync(path.join(game,'offline-manifest.json')));
 const record=man.assets.find(a=>a.file==='泗水渡口-v1.webp'),b=fs.readFileSync(path.join(game,record.file));
 assert.equal(hash(b),'0b0ac7549c5edc999611ac7cd5e187c3c3e78f5f74824fe4982a586dcec9a84f');
 assert.equal(hash(b),record.hash);assert.equal(b.length,record.bytes);
 assert(man.assets.some(x=>x.file==='泗水撤民劇情.js'));
 assert(!man.assets.some(x=>/^泗水渡口.+\.png$/.test(x.file)));
 const tower=JSON.parse(fs.readFileSync(path.resolve(__dirname,'../dist/offline-manifest.json')));
 assert(!tower.assets.some(x=>/^泗水撤民劇情|^泗水渡口-v1/.test(x.file)));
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
 const progress=()=>page.evaluate(()=>SishuiEvac.progress());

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
   localStorage.setItem(main,JSON.stringify({version:1,mode:'story',storyFaction:change.faction===undefined?'蜀':change.faction,tutorial:{status:'skipped'},teams:{},unlocks:{story:{heroes:['劉備','關羽','張飛'],letters:[]},battle:{heroes:[],letters:[]}},storyEvents:{dongCoalition:coal,dongRelief:relief,dongSishui:sishui,dongHulao:{...hulao,...change.hulao},existing:{keep:true},dongFinale:{phase:change.finale===undefined?"departed":change.finale},northLetter:{phase:'routed'},northEscort:{wonRun:'old-52',checked:true,reported:true,...change.escort},pingyuanFarewell:{phase:change.phase||'heard'},xuzhouRelief:{phase:change.reliefPhase||'listed'},...change.storyEvents},rewards,chests:{story:{trainingXP:120}}}));
   localStorage.setItem(city,JSON.stringify({scene:change.scene||'徐州北門',flags:{introduced:true,accepted:true,oldQuest:true},history:[]}));
   localStorage.setItem(peach,JSON.stringify({party:['關羽','張飛']}));
   localStorage.setItem(party,JSON.stringify({version:1,scene:'陳留',world:{current:'徐州'},progress:{routeKnown:true},coins:43210,villageCoinsReceived:43210,items:{protectionSmoke:2,revivalPill:3},party:['劉備','關羽','張飛'].map(name=>({name,hp:150,max:150,attack:80,speed:10,xp:0})),battle:null,formation:'front3'}));
  },{main,city,party,peach,defense,coal,relief,sishui,hulao,rewards,change});
  await go('徐州劇情.html');await stage(change.invalid?'徐州城':'徐州北門');
 };




 const stageName='泗水渡口',baseName='徐州北門';
 const open=async()=>{await speak('往泗水');await stage(stageName);};
 const reset=async()=>{await speak('回北門');await stage(baseName);};
 const sceneDialogue=async n=>{await speak(n);await finish();};
 const dismiss=async()=>{if(await menu('關閉').count())await pick('關閉');};
 const battle=()=>page.evaluate(()=>FiveVFiveGame.read().battle);
 const challenge=async()=>{await speak('岔路');await pick('開始作戰');await page.waitForURL('**/battle.html?campaign=1');await page.waitForFunction(()=>!!window.FiveVFiveGame?.read().battle?.sishuiEvac);return battle();};
 const back=async place=>{await page.reload();assert.equal(await page.locator('#returnBattle').textContent(),'返回'+place);await page.locator('#returnBattle').tap();await page.waitForURL(u=>decodeURI(u.pathname).endsWith('/徐州劇情.html'));await stage(place);};
 const capture=async name=>{if(!offline&&process.env.DONG_62_SCREENSHOT)await page.screenshot({path:path.join(path.dirname(process.env.DONG_62_SCREENSHOT),name),fullPage:false});};
 await go('index.html');
 if(offline){
  await page.evaluate(()=>navigator.serviceWorker.ready);
  await page.waitForFunction(()=>!!navigator.serviceWorker.controller,null,{timeout:65000});
  await context.setOffline(true);
 }
 if(!offline){
  for(const change of [{reliefPhase:'tao'},{reliefPhase:'arrived'},{phase:'parted',invalid:true,scene:stageName},{faction:'魏',invalid:true,scene:stageName}]){
   await seed(change);assert.equal(await point('往泗水').count(),0);assert.equal(await page.evaluate(()=>SishuiEvac.eligible()),false);
  }
 }
 await seed(offline?{}:{faction:null});
 await go('index.html');await page.locator('[data-page="journey"]').first().tap();await page.locator('#depart').tap();await stage(baseName);
 await open();
 const img=page.locator('#backdrop');assert.equal(await img.getAttribute('src'),'泗水渡口-v1.webp');
 assert.equal(await img.evaluate(async el=>{await el.decode();return el.naturalWidth+'x'+el.naturalHeight;}),'1024x1536');
 assert.equal(await point('岔路').count(),0);assert.equal(await point('劉備').count(),0);
 await speak('船家');await page.locator('#nextLine').tap();await page.reload();await stage(stageName);assert.deepEqual(await progress(),{});
 await finish();assert.equal((await progress()).handed,true);assert.equal(await point('岔路').count(),0);
 await reset();await open();await sceneDialogue('船家');assert.equal((await progress()).placed,undefined);
 await speak('劉備');await page.locator('#nextLine').tap();await page.reload();assert.equal((await progress()).placed,undefined);
 await finish();assert.equal((await progress()).placed,true);
 await capture('泗水渡口-手機驗證.png');
 await speak('岔路');await page.locator('#nextLine').tap();await page.reload();assert.equal((await progress()).scouted,undefined);
 await finish();assert.equal((await progress()).scouted,true);assert.equal(await battle(),null);
 await speak('岔路');await pick('稍作準備');await reset();await open();
 let b=await challenge();assert.equal(b.terrain,'river');assert.deepEqual(b.enemies.map(u=>u.name),['曹軍前哨','曹仁','曹軍槍兵','李典','曹軍弓兵']);assert.equal(b.returnPage,'徐州劇情.html');
 assert(b.enemies.every(u=>u.hp>0&&u.attack>0));await page.reload();assert.equal((await battle()).id,b.id);
 const first=b.sishuiEvac.runId;
 if(!offline){
  assert.equal(await page.evaluate(()=>SishuiEvac.settle('forged','victory',999999)),false);
  await page.locator('#retreat').tap();await back(baseName);
  let p=await progress();assert(p.handed&&p.placed&&!p.wonRun&&!p.scouted);assert.equal(p.last.outcome,'retreat');
  await open();await sceneDialogue('岔路');b=await challenge();assert.notEqual(b.sishuiEvac.runId,first);
  assert.equal(await page.evaluate(id=>SishuiEvac.settle(id,'victory',999999),first),false);
  await page.evaluate(()=>{const g=FiveVFiveGame;g.setMode('auto');const s=g.read();s.party.forEach(u=>u.hp=0);localStorage.setItem(g.key,JSON.stringify(s));g.step();});
  await back(baseName);p=await progress();assert(p.handed&&p.placed&&!p.wonRun&&!p.scouted);assert.equal(p.last.outcome,'defeat');
  await page.evaluate(()=>{const g=FiveVFiveGame,s=g.read();s.party.forEach(u=>u.hp=u.max);localStorage.setItem(g.key,JSON.stringify(s));});
  await open();await sceneDialogue('岔路');b=await challenge();
 }
 const won=await page.evaluate(()=>{
  const g=FiveVFiveGame,s=g.read();s.battle.enemies.forEach(u=>{u.hp=1;u.def=0;});
  s.party.forEach(u=>{u.hp=u.max;});localStorage.setItem(g.key,JSON.stringify(s));g.setMode('auto');
  let ticks=0;while(!g.read().battle.outcome&&ticks++<300)g.step();
  const state=g.read();return {outcome:state.battle.outcome,coins:state.coins,run:state.battle.sishuiEvac.runId,loot:state.battle.officerLootNames||[]};
 });
 assert.equal(won.outcome,'victory');assert(won.coins>43210);assert.deepEqual(won.loot,[]);
 await back(stageName);assert.equal((await progress()).wonRun,won.run);assert.equal((await progress()).checked,undefined);assert.equal(await point('岔路').count(),0);
 assert.equal(await page.evaluate(({run,main})=>{const old=localStorage.getItem(main);return SishuiEvac.settle(run,'victory',999999)&&localStorage.getItem(main)===old;},{run:won.run,main}),true);
 await reset();await speak('回內城');await stage('徐州城');await speak('城主府');await stage('城主府');await speak('離開');await stage('徐州城');await speak('往北門');await stage(baseName);
 assert.equal((await progress()).checked,undefined);await open();await speak('船家');assert.match(await page.locator('#line').textContent(),/最後一船.*孩子也和家人會合/);
 await page.locator('#nextLine').tap();await page.reload();assert.equal((await progress()).checked,undefined);
 await finish();assert.equal((await progress()).checked,true);await capture('泗水末船-手機驗證.png');await dismiss();
 await reset();await open();await sceneDialogue('船家');assert.equal((await progress()).checked,true);assert.equal(await point('岔路').count(),0);
 const p=await profile();assert.deepEqual(p.rewards,{...rewards,wallet:{...rewards.wallet,coins:won.coins}});
 assert.deepEqual(p.storyEvents.xuzhouRelief,{phase:'listed'});assert.deepEqual(p.storyEvents.pingyuanFarewell,{phase:'heard'});
 assert.deepEqual(p.storyEvents.existing,{keep:true});assert.deepEqual(p.unlocks.story.heroes,['劉備','關羽','張飛']);
 assert.deepEqual(p.chests,{story:{trainingXP:120}});
 assert.deepEqual(Object.keys(p.storyEvents).sort(),['dongCoalition','dongFinale','dongHulao','dongRelief','dongSishui','existing','northEscort','northLetter','pingyuanFarewell','xuzhouEvacuation','xuzhouRelief']);
 assert.equal(await page.evaluate(k=>localStorage.getItem(k),defense),'{"sentinel":"other edition"}');
 assert.equal(await page.evaluate(()=>FiveVFiveGame.worldCurrent()),'徐州');assert.equal(await page.evaluate(()=>FiveVFiveGame.read().coins),won.coins);
 assert.equal(await page.evaluate(()=>WorldTravel.unlocked('小沛')),false);assert.deepEqual(bad,[]);
 await context.close();console.log('PASS '+(offline?'completely offline service worker':'390×844 true Swallow home, fail/retry')+' 泗水渡口交冊→安置→玩家迎敵→末船清點; no 6-3, seal, special loot, city unlock');
}
(async()=>{let b;try{verifyPack();b=await playwright.chromium.launch(bin?{executablePath:bin,args:['--no-sandbox']}:{channel:'msedge'});await run(b,false);await run(b,true);}finally{await b?.close();server.close();}})().catch(e=>{console.error(e);process.exitCode=1;});
