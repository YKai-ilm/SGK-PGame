'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto');
let playwright;try{playwright=require('playwright');}catch{playwright=require('/opt/codex/runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright');}
const PORT=process.env.PORT||'43311';process.env.PORT=PORT;
const server=require('./serve.cjs'),main='sgk-swallow-interface-preview-v1',city='sgk-swallow-xuzhou-story-v1',party='sgk-swallow-party-v1';
const origin='成都尚書臺',office='瀘水渡口',base='http://127.0.0.1:'+PORT+'/swallow/';
const verifiedPath=process.env.CHANCELLERY_191_VERIFIED_SAVE;
function assets(){
 const root=path.resolve(__dirname,'../dist/swallow'),items=JSON.parse(fs.readFileSync(path.join(root,'offline-manifest.json'))).assets;
 const filename='瀘水渡口-v1.webp',hash=crypto.createHash('sha256').update(fs.readFileSync(path.join(root,filename))).digest('hex');
 assert.equal(hash,'8638a4798d7fa58727d419d1f49dbb40018ebbcbb221d06c4cff384bed8cc362');
 assert.equal(items.find(x=>x.file===filename).hash,hash);
 assert(items.some(x=>x.file==='瀘水採診劇情.js'));
}
async function run(browser,offline,save){
 const context=await browser.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true,serviceWorkers:offline?'allow':'block'});
 const page=await context.newPage(),errors=[];
 page.on('pageerror',e=>errors.push(e.message));page.on('response',r=>{if(r.status()>=400)errors.push(r.status()+' '+r.url());});
 const point=n=>page.locator('#hotspots [data-name="'+n+'"]'),speak=n=>point(n).tap();
 const pick=n=>page.locator('#menu[open] #menuButtons button').getByText(n,{exact:true}).tap();
 const stage=n=>page.locator('#place').getByText(n,{exact:true}).waitFor();
 const profile=()=>page.evaluate(k=>JSON.parse(localStorage.getItem(k)),main);
 const data=k=>page.evaluate(k=>localStorage.getItem(k),k);
 async function finish(){
  for(let i=0;i<12;i++){
   if(!(JSON.parse(await data(city)||'{}').active))return;
   if(await page.locator('#resume').isVisible())await page.locator('#resume').tap();
   await page.locator('#nextLine').tap();
  }
  assert.fail('dialogue stuck');
 }
 await page.goto(base+'index.html');
 if(offline){await page.waitForFunction(()=>!!navigator.serviceWorker.controller,null,{timeout:65000});await context.setOffline(true);}
 // Fixture captured from actual 19-1 last-line confirmation; no 19-2 flags synthesized.
 await page.evaluate(({save,city,origin})=>{
  for(const [k,v] of Object.entries(save))localStorage.setItem(k,typeof v==='string'?v:JSON.stringify(v));
  const location=JSON.parse(localStorage.getItem(city)||'{}');localStorage.setItem(city,JSON.stringify({...location,scene:origin,active:null}));
 },{save,city,origin});
 await page.goto(base+'index.html');await page.locator('[data-page="journey"]').first().tap();await page.locator('#depart').tap();await stage(origin);
 await page.waitForFunction(()=>!!window.SouthernDecreesUI?.completed()&&!!window.LushuiTriageUI);
 const before=await profile();assert.equal(before.storyEvents.lushuiTriage,undefined);
 assert.equal(await point('赴瀘水').count(),0);
 if(!offline){await speak('核東渡回牒');await finish();assert.equal(await point('赴瀘水').count(),0);}
 await speak('核山驛回報');await page.locator('#nextLine').tap();await page.reload();await stage(origin);assert.equal(await point('赴瀘水').count(),0);await finish();
 await speak('赴瀘水');await pick('稍後再去');await stage(origin);
 const enter=async()=>{await speak('赴瀘水');await pick('確認赴瀘水');await stage(office);};
 await enter();await page.locator('#backdrop').evaluate(img=>img.decode());
 await speak('望石階');await finish();await stage(office);
 for(const label of ['醫工','諸葛亮','問嚮導']){assert.equal(await point('迎敵').count(),0);await speak(label);await finish();}
 async function open(){
  await speak('迎敵');await pick('開始作戰');await page.waitForURL('**/battle.html?campaign=1');
  await page.waitForFunction(()=>!!window.FiveVFiveGame?.read().battle?.lushuiTriage);return page.evaluate(()=>FiveVFiveGame.read().battle);
 }
 async function back(place){
  await page.reload();assert.equal(await page.locator('#returnBattle').textContent(),'返回'+place);
  await page.locator('#returnBattle').tap();await page.waitForURL(u=>decodeURI(u.pathname).endsWith('/徐州劇情.html'));await stage(place);
 }
 let b=await open();assert.equal(b.terrain,'water');assert.deepEqual(b.enemies.map(e=>e.name),['渡口刀卒','董荼那','渡口槍卒','阿會喃','渡口弓卒']);
 const original=b.lushuiTriage.runId;
 await page.locator('#retreat').tap();await back(origin);await enter();b=await open();assert.notEqual(b.lushuiTriage.runId,original);
 const result=await page.evaluate(()=>{const g=FiveVFiveGame;g.setMode('auto');let n=0;while(!g.read().battle.outcome&&n++<2000)g.step();const s=g.read(),b=s.battle;return {outcome:b.outcome,coins:s.coins,reward:b.reward,loot:b.officerLootNames||[]};});
 assert.equal(result.outcome,'victory');assert.deepEqual(result.reward,{coins:241,xp:1086});assert.deepEqual(result.loot,[]);
 await back(office);
 const army=await data(party);assert.equal(await page.evaluate(()=>LushuiTriageUI.result()),null);assert.equal(await point('放回嚮導').count(),0);
 await speak('核病者渡冊');await finish();
 await speak('放回嚮導');await pick('稍後處理');assert.equal(await point('醫工').count(),0);
 await speak('放回嚮導');await pick('確認放行');await finish();assert.equal(await page.evaluate(()=>LushuiTriageUI.result()),null);
 await speak('醫工');await page.locator('#nextLine').tap();await page.reload();await stage(office);assert.equal(await page.evaluate(()=>LushuiTriageUI.result()),null);await finish();await pick('關閉');
 const done=await page.evaluate(()=>LushuiTriageUI.result());assert.equal(done.waterGuidesReturned,2);assert.equal(done.mengHuoTalkPending,true);
 for(const label of ['赴舊驛','見孟獲','迎敵','領獎','渡河'])assert.equal(await point(label).count(),0,label);
 const after=await profile();assert.deepEqual(after.storyEvents,{...before.storyEvents,lushuiTriage:after.storyEvents.lushuiTriage});
 assert.deepEqual(after.unlocks,before.unlocks);assert.deepEqual(await data(party),army);assert.deepEqual(errors,[]);
 await speak('回尚書臺');await stage(origin);await enter();assert.deepEqual(await page.evaluate(()=>LushuiTriageUI.result()),done);
 if(!offline&&process.env.NATIVE_STAGE_FIXTURE_OUT){
  const nativeStorage=await page.evaluate(keys=>Object.fromEntries(keys.map(k=>[k,localStorage.getItem(k)])),[main,city,party,'sgk-swallow-taoyuan-dialogue-v1']);
  fs.writeFileSync(process.env.NATIVE_STAGE_FIXTURE_OUT,JSON.stringify(nativeStorage));
 }
 console.log('PASS 390×844 '+(offline?'SW offline without east reply':'online independent east reply')+' from verified 19-1 save, true native water encounter, close after separate boat and release, no 19-3.');
 await context.close();
}
(async()=>{try{
 if(!verifiedPath)throw Error('Set CHANCELLERY_191_VERIFIED_SAVE to the storage-map fixture exported after the actual 19-1 final line.');
 const save=JSON.parse(fs.readFileSync(verifiedPath,'utf8'));assert(save[main]&&save[city]&&save[party]);
 assets();const bin=process.env.BROWSER_EXECUTABLE;
 for(const offline of [false,true]){const b=await playwright.chromium.launch(bin?{executablePath:bin,args:['--no-sandbox']}:{channel:'msedge'});try{await run(b,offline,save);}finally{await b.close();}}
}finally{server.close();}})().catch(e=>{console.error(e);process.exitCode=1;});
