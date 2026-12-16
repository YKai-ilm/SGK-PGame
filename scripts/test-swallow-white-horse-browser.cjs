'use strict';
const assert=require('node:assert/strict'),crypto=require('node:crypto'),fs=require('node:fs'),path=require('node:path'),os=require('node:os');
let playwright;try{playwright=require('playwright');}catch{const user=path.join(os.homedir(),'.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright');playwright=require(fs.existsSync(user)?user:'/opt/codex/runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright');}
const PORT=process.env.PORT||'42819';process.env.PORT=PORT;
const server=require('./serve.cjs');
const main='sgk-swallow-interface-preview-v1',city='sgk-swallow-xuzhou-story-v1',party='sgk-swallow-party-v1',peach='sgk-swallow-taoyuan-dialogue-v1',defense='three-kingdoms-interface-preview-v1';
const prefix='http://127.0.0.1:'+PORT+'/swallow/';
const bin=process.env.BROWSER_EXECUTABLE;
const hash=b=>crypto.createHash('sha256').update(b).digest('hex');
function verifyPack(){
 const game=path.resolve(__dirname,'../dist/swallow'),manifest=JSON.parse(fs.readFileSync(path.join(game,'offline-manifest.json')));
 const objects={'北平城內-v1.webp':'beiping.webp','北平軍營-v1.webp':'camp.webp'};
 for(const [name,guide] of Object.entries(objects)){
  const record=manifest.assets.find(x=>x.file===name),data=fs.readFileSync(path.join(game,name));
  assert.equal(record.hash,hash(data));assert.equal(record.bytes,data.length);
  assert.equal(record.hash,hash(fs.readFileSync(path.join(__dirname,'sishui-walkthrough/assets',guide))));
 }
 assert(manifest.assets.some(x=>x.file==='白馬軍書劇情.js'));
 assert(!manifest.assets.some(x=>/^北平.+\.png$|^北平城門-v1|^平原城內-v1|^白狼坡-v1/.test(x.file)));
 const tower=JSON.parse(fs.readFileSync(path.resolve(__dirname,'../dist/offline-manifest.json')));
 assert.ok(!tower.assets.some(x=>/^白馬軍書劇情|^北平城內-v1|^北平軍營-v1/.test(x.file)),'Swallow only');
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
 const progress=()=>page.evaluate(()=>WhiteHorseUI.progress());
 const ready=()=>page.evaluate(()=>WhiteHorseUI.routeReady());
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
   localStorage.setItem(main,JSON.stringify({version:1,mode:'story',storyFaction:change.faction===undefined?'蜀':change.faction,tutorial:{status:'skipped'},teams:{},unlocks:{story:{heroes:['劉備','關羽','張飛'],letters:[]},battle:{heroes:[],letters:[]}},storyEvents:{dongCoalition:coal,dongRelief:relief,dongSishui:sishui,dongHulao:{...hulao,...change.hulao},existing:{keep:true},dongFinale:{phase:change.finale===undefined?"departed":change.finale},...change.storyEvents},rewards,chests:{story:{trainingXP:120}}}));
   localStorage.setItem(city,JSON.stringify({scene:change.scene||'陳留',flags:{},history:[]}));
   localStorage.setItem(peach,JSON.stringify({party:['關羽','張飛']}));
   localStorage.setItem(party,JSON.stringify({version:1,scene:'陳留',world:{current:'陳留'},progress:{routeKnown:true},coins:43210,villageCoinsReceived:43210,items:{protectionSmoke:2,revivalPill:3},party:['劉備','關羽','張飛'].map(name=>({name,hp:150,max:150,attack:80,speed:10,xp:0})),battle:null,formation:'front3'}));
  },{main,city,party,peach,defense,coal,relief,sishui,hulao,rewards,change});
  await go('討董會盟.html');await stage('陳留');
 };

 const picture=async name=>{
  const img=page.locator('#backdrop');assert.equal(await img.getAttribute('src'),name);
  assert.equal(await img.evaluate(async el=>{await el.decode();return el.naturalWidth+'x'+el.naturalHeight;}),'1024x1536');
 };
 const sceneShot=async name=>{if(!offline&&process.env.DONG_51_SCREENSHOT)await page.screenshot({path:path.join(path.dirname(process.env.DONG_51_SCREENSHOT),name),fullPage:false});};
 const camp=async()=>{await speak('往城門');await stage('北平城門');await speak('赴軍營');await stage('北平軍營');};
 const cityBack=async()=>{await speak('回城門');await stage('北平城門');await speak('回城內');await stage('北平城內');};
 await go('index.html');
 if(offline){
  await page.evaluate(()=>navigator.serviceWorker.ready);
  await page.waitForFunction(()=>!!navigator.serviceWorker.controller,null,{timeout:65000});await context.setOffline(true);
 }
 if(!offline)for(const change of [
  {finale:'debated'},{finale:'invited'},{finale:'handedOver'},{faction:'魏'},
  {hulao:{reported:false}},{finale:null,scene:'北平軍營',storyEvents:{northLetter:{phase:'routed'}}},
 ]){
  await seed(change);await speak('離開');await absent(/應北地邀約|返回北平/);await pick('留下');
  assert.equal(await ready(),false);assert.equal(await page.evaluate(()=>WhiteHorseUI.shouldResume()),false);
 }
 await seed(offline?{}:{faction:null});
 await speak('離開');await pick('應北地邀約');await pick('稍後再去');await stage('陳留');
 assert.deepEqual(await progress(),{});assert.equal(await page.evaluate(()=>WorldTravel.unlocked('北平')),false);
 await speak('離開');await pick('應北地邀約');await pick('確認北行');await page.locator('#nextLine').tap();
 assert.deepEqual(await progress(),{});await page.reload();await stage('陳留');await finish();await stage('北平城內');
 assert.deepEqual(await progress(),{phase:'arrived'});await picture('北平城內-v1.webp');await sceneShot('北平城內-手機驗證.png');
 for(const [room,label] of [['役所','北平役所'],['客棧','北平客棧']]){
  await speak(room);await stage(label);await speak('離開');await stage('北平城內');
 }
 await speak('往城門');await stage('北平城門');await picture('北平城內-v1.webp');await sceneShot('北平城門-手機驗證.png');await page.reload();await stage('北平城門');
 await speak('回城內');await stage('北平城內');
 await camp();await picture('北平軍營-v1.webp');assert.equal(await point('白狼坡').count(),0);
 await speak('軍吏');await finish();assert.deepEqual(await progress(),{phase:'arrived'});assert.equal(await point('白狼坡').count(),0);
 await speak('公孫瓚');await pick('稍後再談');await cityBack();await camp();
 await speak('公孫瓚');await pick('領邊民名冊');await page.locator('#nextLine').tap();
 assert.deepEqual(await progress(),{phase:'arrived'});await page.reload();await finish();
 assert.deepEqual(await progress(),{phase:'listed'});assert.equal(await ready(),false);
 assert.equal(await point('白狼坡').count(),0);await speak('公孫瓚');await finish();await cityBack();await camp();
 assert.deepEqual(await progress(),{phase:'listed'});await speak('軍吏');await page.locator('#nextLine').tap();
 assert.equal(await ready(),false);await page.reload();await finish();
 await pick('關閉');assert.deepEqual(await progress(),{phase:'routed'});assert.equal(await ready(),true);
 assert(await page.locator('#hotspots button').evaluateAll(buttons=>buttons.every(b=>{const r=document.createRange();r.selectNodeContents(b.firstElementChild);const text=r.getBoundingClientRect(),box=b.getBoundingClientRect();return text.left>=box.left-1&&text.right<=box.right+1;})),'camp names fit touch-width signs');
 if(!offline&&process.env.DONG_51_SCREENSHOT)await page.screenshot({path:process.env.DONG_51_SCREENSHOT,fullPage:false});
 await speak('白狼坡');assert.match(await page.locator('#menu[open]').textContent(),/5-2.*尚未開放/);await pick('關閉');await stage('北平軍營');
 assert.equal(await point('趙雲').count(),0);assert.equal(await point('平原').count(),0);
 for(const n of ['公孫瓚','軍吏']){await speak(n);await finish();}
 await cityBack();await speak('客棧');await stage('北平客棧');await go('index.html');await page.locator('[data-page="journey"]').first().tap();
 await page.getByText('繼續北平行旅',{exact:true}).tap();await stage('北平客棧');await speak('離開');await stage('北平城內');
 await camp();await stage('北平軍營');assert.equal(await ready(),true);assert.equal(await page.evaluate(()=>WorldTravel.unlocked('北平')),false);
 const p=await profile();assert.deepEqual(p.storyEvents.northLetter,{phase:'routed'});assert.deepEqual(p.storyEvents.dongFinale,{phase:'departed'});
 assert.deepEqual(p.storyEvents.dongHulao,hulao);assert.deepEqual(p.storyEvents.existing,{keep:true});assert.deepEqual(p.rewards,rewards);
 assert.deepEqual(p.unlocks.story.heroes,['劉備','關羽','張飛']);assert.deepEqual(p.chests,{story:{trainingXP:120}});
 assert.deepEqual(Object.keys(p.storyEvents).sort(),['dongCoalition','dongFinale','dongHulao','dongRelief','dongSishui','existing','northLetter']);
 const b=await page.evaluate(()=>FiveVFiveGame.read());assert.equal(b.battle,null);assert.equal(b.coins,43210);assert.equal(b.world.current,'陳留');
 assert.equal(await page.evaluate(k=>localStorage.getItem(k),defense),'{"sentinel":"other edition"}');
 assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));assert.deepEqual(bad,[]);
 await context.close();console.log('PASS '+(offline?'completely offline service worker':'390×844 old save and true Swallow home')+' voluntary 陳留→北平城內↔城門↔軍營; ordered roster/slope direction, 5-2 guard, no map/reward/card/battle');
}
(async()=>{let b;try{verifyPack();b=await playwright.chromium.launch(bin?{executablePath:bin,args:['--no-sandbox']}:{channel:'msedge'});await run(b,false);await run(b,true);}finally{await b?.close();server.close();}})().catch(e=>{console.error(e);process.exitCode=1;});
