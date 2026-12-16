'use strict';
const assert=require('node:assert/strict'),crypto=require('node:crypto'),fs=require('node:fs'),path=require('node:path'),os=require('node:os');
let playwright;try{playwright=require('playwright');}catch{const user=path.join(os.homedir(),'.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright');playwright=require(fs.existsSync(user)?user:'/opt/codex/runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright');}
const PORT=process.env.PORT||'42822';process.env.PORT=PORT;
const server=require('./serve.cjs');
const main='sgk-swallow-interface-preview-v1',city='sgk-swallow-xuzhou-story-v1',party='sgk-swallow-party-v1',peach='sgk-swallow-taoyuan-dialogue-v1',defense='three-kingdoms-interface-preview-v1';
const prefix='http://127.0.0.1:'+PORT+'/swallow/';
const bin=process.env.BROWSER_EXECUTABLE;
const hash=b=>crypto.createHash('sha256').update(b).digest('hex');
function verifyPack(){
 const game=path.resolve(__dirname,'../dist/swallow'),manifest=JSON.parse(fs.readFileSync(path.join(game,'offline-manifest.json')));
 const candidate=manifest.assets.find(x=>x.file==='白狼坡-v1.webp'),b=fs.readFileSync(path.join(game,candidate.file));
 assert.equal(hash(b),'e50909e40456037be79f2d1f435cc06883b84db8eb7c04f567bf2d5f551d0aa6');
 assert.equal(hash(b),candidate.hash);assert.equal(b.length,candidate.bytes);
 assert(manifest.assets.some(x=>x.file==='白狼護民劇情.js'));
 assert(!manifest.assets.some(x=>/白狼坡.+\.png$|^平原.+\.png$/.test(x.file)));
 const tower=JSON.parse(fs.readFileSync(path.resolve(__dirname,'../dist/offline-manifest.json')));
 assert.ok(!tower.assets.some(x=>/^白狼護民劇情|^白狼坡-v1/.test(x.file)),'Swallow only');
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
 const progress=()=>page.evaluate(()=>WhiteWolf.progress());

 const profile=()=>page.evaluate(k=>JSON.parse(localStorage.getItem(k)),main);
 async function finish(){
  for(let i=0;i<20;i++){
   if(!await page.evaluate(k=>JSON.parse(localStorage.getItem(k)||'{}').active,city))return;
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
   localStorage.setItem(main,JSON.stringify({version:1,mode:'story',storyFaction:change.faction===undefined?'蜀':change.faction,tutorial:{status:'skipped'},teams:{},unlocks:{story:{heroes:['劉備','關羽','張飛'],letters:[]},battle:{heroes:[],letters:[]}},storyEvents:{dongCoalition:coal,dongRelief:relief,dongSishui:sishui,dongHulao:{...hulao,...change.hulao},existing:{keep:true},dongFinale:{phase:change.finale===undefined?"departed":change.finale},northLetter:{phase:change.letter===undefined?'routed':change.letter},...change.storyEvents},rewards,chests:{story:{trainingXP:120}}}));
   localStorage.setItem(city,JSON.stringify({scene:change.scene||'北平軍營',flags:{},history:[]}));
   localStorage.setItem(peach,JSON.stringify({party:['關羽','張飛']}));
   localStorage.setItem(party,JSON.stringify({version:1,scene:'陳留',world:{current:'陳留'},progress:{routeKnown:true},coins:43210,villageCoinsReceived:43210,items:{protectionSmoke:2,revivalPill:3},party:['劉備','關羽','張飛'].map(name=>({name,hp:150,max:150,attack:80,speed:10,xp:0})),battle:null,formation:'front3'}));
  },{main,city,party,peach,defense,coal,relief,sishui,hulao,rewards,change});
  await go('討董會盟.html');await stage(change.letter==='listed'?'北平軍營':change.invalid?'陳留':'北平軍營');
 };


 const battle=()=>page.evaluate(()=>FiveVFiveGame.read().battle);
 const enter=async()=>{await speak('白狼坡');await stage('白狼坡');};
 const dismiss=async()=>{if(await menu('關閉').count())await pick('關閉');};
 const scout=async()=>{await speak('趙雲');await finish();};
 const start=async()=>{await speak('迎敵');await pick('開始作戰');await page.waitForURL('**/battle.html?campaign=1');await page.waitForFunction(()=>!!window.FiveVFiveGame?.read().battle?.whiteWolf);return battle();};
 const back=async place=>{
  await page.reload();assert.equal(await page.locator('#returnBattle').textContent(),'返回'+place);
  await page.locator('#returnBattle').tap();await page.waitForURL(u=>decodeURI(u.pathname).endsWith('/討董會盟.html'));await stage(place);
 };
 await go('index.html');
 if(offline){
  await page.evaluate(()=>navigator.serviceWorker.ready);
  await page.waitForFunction(()=>!!navigator.serviceWorker.controller,null,{timeout:65000});await context.setOffline(true);
 }
 if(!offline){
  await seed({letter:'listed'});assert.equal(await point('白狼坡').count(),0);assert.equal(await page.evaluate(()=>WhiteWolf.eligible()),false);
  await seed({finale:'handedOver',scene:'白狼坡',invalid:true});assert.equal(await point('趙雲').count(),0);
  await seed({faction:'魏',scene:'白狼坡',invalid:true});assert.equal(await point('趙雲').count(),0);
 }
 await seed(offline?{}:{faction:null});
 await enter();const art=page.locator('#backdrop');assert.equal(await art.getAttribute('src'),'白狼坡-v1.webp');assert.equal(await art.evaluate(async img=>{await img.decode();return img.naturalWidth+'×'+img.naturalHeight;}),'1024×1536');
 assert.equal(await point('迎敵').count(),0);assert.deepEqual(await progress(),{});
 await speak('邊民');await finish();assert.deepEqual(await progress(),{});
 await speak('趙雲');await page.locator('#nextLine').tap();await page.reload();await stage('白狼坡');assert.deepEqual(await progress(),{});
 await finish();assert.equal((await progress()).scouted,true);
 if(!offline&&process.env.DONG_52_SCREENSHOT)await page.screenshot({path:process.env.DONG_52_SCREENSHOT,fullPage:false});
 await speak('迎敵');await pick('稍作準備');assert.equal(await battle(),null);
 await speak('回軍營');await stage('北平軍營');await enter();assert.equal((await progress()).scouted,true);
 if(!offline){
  await go('index.html');await page.locator('[data-page="journey"]').first().tap();await page.getByText('繼續北平行旅',{exact:true}).tap();await stage('白狼坡');
 }
 let b=await start();assert.equal(b.terrain,'mountain');assert.deepEqual(b.enemies.map(u=>u.name),['邊塞騎兵','北地斥候','邊塞騎兵','北地斥候']);
 assert(b.enemies.every(u=>u.troop&&u.hp>0&&u.attack>0));assert.equal(b.returnPage,'討董會盟.html');
 assert.deepEqual(await page.evaluate(()=>FiveVFiveGame.read().party.map(u=>u.name)),['劉備','關羽','張飛']);
 await page.reload();assert.equal((await battle()).id,b.id);
 if(!offline){
  const first=b.whiteWolf.runId;assert.equal(await page.evaluate(()=>WhiteWolf.settle('forged','victory',999999)),false);
  await page.locator('#retreat').tap();await back('北平軍營');assert(!(await progress()).wonRun);assert.equal((await progress()).last.outcome,'retreat');
  await enter();assert.equal(await point('迎敵').count(),0);await scout();b=await start();
  assert.notEqual(b.whiteWolf.runId,first);assert.equal(await page.evaluate(id=>WhiteWolf.settle(id,'victory',999999),first),false);
  await page.evaluate(()=>{const g=FiveVFiveGame;g.setMode('auto');const s=g.read();s.party.forEach(u=>u.hp=0);localStorage.setItem(g.key,JSON.stringify(s));g.step();});
  assert.equal((await battle()).outcome,'defeat');await back('北平軍營');assert(!(await progress()).wonRun);assert.equal((await progress()).last.outcome,'defeat');
  await page.evaluate(()=>{const g=FiveVFiveGame,s=g.read();s.party.forEach(u=>u.hp=u.max);localStorage.setItem(g.key,JSON.stringify(s));});
  await enter();assert.equal(await point('迎敵').count(),0);await scout();b=await start();
 }
 const won=await page.evaluate(()=>{
  const g=FiveVFiveGame,s=g.read();s.battle.enemies.forEach(u=>{u.hp=1;u.def=0;});s.party.forEach(u=>{u.hp=u.max;});localStorage.setItem(g.key,JSON.stringify(s));
  g.setMode('auto');let ticks=0;while(!g.read().battle.outcome&&ticks++<300)g.step();
  const state=g.read();return {outcome:state.battle.outcome,coins:state.coins,run:state.battle.whiteWolf.runId,loot:state.battle.officerLootNames||[]};
 });
 assert.equal(won.outcome,'victory');assert(won.coins>43210);assert.deepEqual(won.loot,[]);await back('白狼坡');
 assert.equal((await progress()).wonRun,won.run);assert(!(await progress()).checked);assert.equal(await point('迎敵').count(),0);
 assert.equal(await page.evaluate(run=>{const before=localStorage.getItem(WhiteHorseUIKey());return WhiteWolf.settle(run,'victory',999999)&&before===localStorage.getItem(WhiteHorseUIKey());function WhiteHorseUIKey(){return 'sgk-swallow-interface-preview-v1';}},won.run),true);
 await speak('回軍營');await stage('北平軍營');await speak('公孫瓚');await absent('交回邊民名冊');await finish();assert(!(await progress()).reported);
 await enter();await speak('趙雲');await page.locator('#nextLine').tap();await page.reload();assert(!(await progress()).checked);
 await finish();await dismiss();assert((await progress()).checked);assert(!(await progress()).reported);
 await speak('回軍營');await stage('北平軍營');await speak('公孫瓚');await pick('稍後再交');assert(!(await progress()).reported);
 await speak('公孫瓚');await pick('交回邊民名冊');await page.locator('#nextLine').tap();await page.reload();assert(!(await progress()).reported);
 await finish();await dismiss();assert((await progress()).reported);await speak('公孫瓚');await absent('交回邊民名冊');await finish();
 await enter();await speak('趙雲');await finish();await speak('回軍營');await stage('北平軍營');assert((await progress()).reported);
 const p=await profile();assert.deepEqual(p.storyEvents.northLetter,{phase:'routed'});assert.deepEqual(p.storyEvents.dongFinale,{phase:'departed'});
 assert.deepEqual(p.storyEvents.dongHulao,hulao);assert.deepEqual(p.storyEvents.existing,{keep:true});assert.deepEqual(p.rewards,{...rewards,wallet:{...rewards.wallet,coins:won.coins}});
 assert.deepEqual(p.unlocks.story.heroes,['劉備','關羽','張飛']);assert.deepEqual(p.chests,{story:{trainingXP:120}});
 assert.deepEqual(Object.keys(p.storyEvents).sort(),['dongCoalition','dongFinale','dongHulao','dongRelief','dongSishui','existing','northEscort','northLetter']);
 const final=await page.evaluate(()=>FiveVFiveGame.read());assert.equal(final.battle,null);assert.equal(final.coins,won.coins);assert.equal(final.world.current,'陳留');
 assert.equal(await page.evaluate(()=>WorldTravel.unlocked('北平')),false);
 assert.equal(await page.evaluate(k=>localStorage.getItem(k),defense),'{"sentinel":"other edition"}');
 assert.equal(await point('赴平原').count(),1);assert.deepEqual(await page.evaluate(()=>PingyuanUI.progress()),{});assert.deepEqual(bad,[]);
 assert(await page.locator('#hotspots button').evaluateAll(buttons=>buttons.every(b=>{const r=document.createRange();r.selectNodeContents(b.firstElementChild);const text=r.getBoundingClientRect(),box=b.getBoundingClientRect();return text.left>=box.left-1&&text.right<=box.right+1;})),'mobile signs fit');
 await context.close();console.log('PASS '+(offline?'completely offline service worker':'390×844 true Swallow home, fail/retry')+' 白狼坡 scout→battle→末車清點→北平軍營交冊, no recruit/5-3/loot/map unlock');
}
(async()=>{let b;try{verifyPack();b=await playwright.chromium.launch(bin?{executablePath:bin,args:['--no-sandbox']}:{channel:'msedge'});await run(b,false);await run(b,true);}finally{await b?.close();server.close();}})().catch(e=>{console.error(e);process.exitCode=1;});
