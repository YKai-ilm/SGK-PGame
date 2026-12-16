'use strict';
const assert=require('node:assert/strict'),crypto=require('node:crypto'),fs=require('node:fs'),path=require('node:path'),os=require('node:os');
let playwright;try{playwright=require('playwright');}catch{const user=path.join(os.homedir(),'.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright');playwright=require(fs.existsSync(user)?user:'/opt/codex/runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright');}
const PORT=process.env.PORT||'42816';process.env.PORT=PORT;
const server=require('./serve.cjs');
const main='sgk-swallow-interface-preview-v1',city='sgk-swallow-xuzhou-story-v1',party='sgk-swallow-party-v1',peach='sgk-swallow-taoyuan-dialogue-v1',defense='three-kingdoms-interface-preview-v1';
const prefix='http://127.0.0.1:'+PORT+'/swallow/';
const bin=process.env.BROWSER_EXECUTABLE;
const hash=b=>crypto.createHash('sha256').update(b).digest('hex');
function verifyPack(){
 const game=path.resolve(__dirname,'../dist/swallow'),manifest=JSON.parse(fs.readFileSync(path.join(game,'offline-manifest.json')));
 const file='討董章末劇情.js',record=manifest.assets.find(x=>x.file===file),data=fs.readFileSync(path.join(game,file));
 assert.equal(record.hash,hash(data));assert.equal(record.bytes,data.length);
 const tower=JSON.parse(fs.readFileSync(path.resolve(__dirname,'../dist/offline-manifest.json')));
 assert.ok(!tower.assets.some(x=>x.file===file),'Swallow only');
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
 const progress=()=>page.evaluate(()=>DongFinaleUI.progress());
 const ready=()=>page.evaluate(()=>DongFinaleUI.northernInvitationReady());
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
   localStorage.setItem(main,JSON.stringify({version:1,mode:'story',storyFaction:change.faction===undefined?'蜀':change.faction,tutorial:{status:'skipped'},teams:{},unlocks:{story:{heroes:['劉備','關羽','張飛'],letters:[]},battle:{heroes:[],letters:[]}},storyEvents:{dongCoalition:coal,dongRelief:relief,dongSishui:sishui,dongHulao:{...hulao,...change.hulao},existing:{keep:true},...change.storyEvents},rewards,chests:{story:{trainingXP:120}}}));
   localStorage.setItem(city,JSON.stringify({scene:'聯軍營地',flags:{},history:[]}));
   localStorage.setItem(peach,JSON.stringify({party:['關羽','張飛']}));
   localStorage.setItem(party,JSON.stringify({version:1,scene:'陳留',world:{current:'陳留'},progress:{routeKnown:true},coins:43210,villageCoinsReceived:43210,items:{protectionSmoke:2,revivalPill:3},party:['劉備','關羽','張飛'].map(name=>({name,hp:150,max:150,attack:80,speed:10,xp:0})),battle:null,formation:'front3'}));
  },{main,city,party,peach,defense,coal,relief,sishui,hulao,rewards,change});
  await go('討董會盟.html');await stage('聯軍營地');
 };
 const exitOrdinary=async()=>{await speak('離開');await pick(/^返回陳留$/);await stage('陳留');};
 const back=async()=>{await speak('離開');await pick('前往聯軍營地');await stage('聯軍營地');};
 const noFinalExit=async()=>{await speak('離開');await absent('整隊離營');await pick('留下');};
 const noExternal=async()=>{
  const p=await profile();assert.deepEqual(p.rewards,rewards);assert.deepEqual(p.storyEvents.dongCoalition,coal);assert.deepEqual(p.storyEvents.dongRelief,relief);
  assert.deepEqual(p.storyEvents.dongSishui,sishui);assert.deepEqual(p.storyEvents.dongHulao,hulao);assert.deepEqual(p.storyEvents.existing,{keep:true});
  assert.deepEqual(p.unlocks.story.heroes,['劉備','關羽','張飛']);assert.deepEqual(p.chests,{story:{trainingXP:120}});
  const b=await page.evaluate(()=>FiveVFiveGame.read());assert.equal(b.battle,null);assert.equal(b.coins,43210);
  assert.equal(b.world.current,'陳留');assert.deepEqual(b.items.protectionSmoke,2);
  assert.deepEqual(Object.keys(p.storyEvents).sort(),['dongCoalition','dongFinale','dongHulao','dongRelief','dongSishui','existing']);
  assert.equal(await page.evaluate(k=>localStorage.getItem(k),defense),'{"sentinel":"other edition"}');
 };
 await go('index.html');
 if(offline){
  await page.evaluate(()=>navigator.serviceWorker.ready);
  await page.waitForFunction(()=>!!navigator.serviceWorker.controller,null,{timeout:55000});await context.setOffline(true);
 }
 if(!offline)for(const change of [
  {hulao:{wonRun:undefined,checked:false,reported:false}},{hulao:{checked:false,reported:false}},
  {hulao:{reported:false}},{hulao:{reported:'true'}},{hulao:{wonRun:'',reported:true}},
  {faction:'魏'},{storyEvents:{dongSishui:{reported:false}}}
 ]){
  await seed(change);await speak('曹操');await absent('聽曹操說明');await finish();
  await noFinalExit();assert.deepEqual(await progress(),{});assert.equal(await ready(),false);
 }
 await seed(offline?{}:{faction:null});
 await speak('公孫瓚');await absent('聽公孫瓚相邀');await finish();
 await speak('軍需吏');await absent('交接軍務');await finish();await noFinalExit();
 assert.deepEqual(await progress(),{});
 assert.equal(await page.evaluate(()=>{
  try{DongFinaleUI.finish('dong-finale:departed');return false;}catch{return !DongFinaleUI.complete();}
 }),true);
 await speak('曹操');await pick('稍後再談');await exitOrdinary();
 await speak('客棧');await finish();
 if(await page.locator('#menu[open]').count())await page.locator('#menu[open] #menuButtons button').last().tap();
 if(await point('離開').count()&&(await page.locator('#place').textContent())!=='陳留')await speak('離開');
 await stage('陳留');await back();assert.deepEqual(await progress(),{});
 await speak('曹操');await pick('聽曹操說明');await page.locator('#nextLine').tap();
 assert.deepEqual(await progress(),{});
 await page.reload();await stage('聯軍營地');await finish();assert.deepEqual(await progress(),{phase:'debated'});
 await speak('曹操');await finish();assert.deepEqual(await progress(),{phase:'debated'});
 await speak('軍需吏');await absent('交接軍務');await finish();await noFinalExit();
 await speak('公孫瓚');await pick('聽公孫瓚相邀');await page.locator('#nextLine').tap();
 assert.equal(await ready(),false);await page.reload();await finish();
 assert.deepEqual(await progress(),{phase:'invited'});assert.equal(await ready(),false);await noFinalExit();
 await speak('軍需吏');await pick('稍後再談');await exitOrdinary();await back();
 assert.deepEqual(await progress(),{phase:'invited'});
 await speak('軍需吏');await pick('交接軍務');await page.locator('#nextLine').tap();
 assert.deepEqual(await progress(),{phase:'invited'});await page.reload();await finish();
 assert.deepEqual(await progress(),{phase:'handedOver'});assert.equal(await ready(),false);
 await exitOrdinary();assert.equal(await ready(),false);await back();
 await speak('軍需吏');await finish();assert.deepEqual(await progress(),{phase:'handedOver'});
 await speak('離開');await pick('整隊離營');await page.locator('#nextLine').tap();
 assert.equal(await ready(),false);await page.reload();await stage('聯軍營地');await finish();
 await stage('陳留');assert.deepEqual(await progress(),{phase:'departed'});assert.equal(await ready(),true);
 assert.match(await page.locator('#menu[open]').textContent(),/北地邀約已記下.*尚未領取/);
 if(!offline&&process.env.DONG_FINALE_SCREENSHOT)await page.screenshot({path:process.env.DONG_FINALE_SCREENSHOT,fullPage:false});
 if(await menu('關閉').count())await pick('關閉');
 if(await page.locator('#menu[open]').count())await page.locator('#menu[open] #menuButtons button').last().tap();
 await page.reload();await stage('陳留');await back();await noFinalExit();
 await speak('公孫瓚');await finish();await speak('曹操');await finish();
 await speak('軍需吏');await finish();await speak('袁紹');await finish();
 assert.deepEqual(await progress(),{phase:'departed'});await noExternal();
 assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
 assert.deepEqual(bad,[]);
 await context.close();console.log('PASS '+(offline?'service-worker completely offline':'390×844 true Swallow entry and old save')+' debate → invitation → handover → chosen departure; no reward, no auto chapter five; tower unaffected');
}
(async()=>{let b;try{verifyPack();b=await playwright.chromium.launch(bin?{executablePath:bin,args:['--no-sandbox']}:{channel:'msedge'});await run(b,false);await run(b,true);}finally{await b?.close();server.close();}})().catch(e=>{console.error(e);process.exitCode=1;});