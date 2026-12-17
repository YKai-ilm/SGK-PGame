'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto');
let playwright;try{playwright=require('playwright');}catch{playwright=require('/opt/codex/runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright');}
const PORT=process.env.PORT||'43313';process.env.PORT=PORT;
const server=require('./serve.cjs'),main='sgk-swallow-interface-preview-v1',city='sgk-swallow-xuzhou-story-v1',party='sgk-swallow-party-v1';
const origin='南中舊驛',office='南中山寨',base='http://127.0.0.1:'+PORT+'/swallow/';
const verifiedPath=process.env.OLD_POST_193_VERIFIED_SAVE;
function assets(){
 const root=path.resolve(__dirname,'../dist/swallow'),items=JSON.parse(fs.readFileSync(path.join(root,'offline-manifest.json'))).assets;
 const filename='南中山寨-v1.webp',hash=crypto.createHash('sha256').update(fs.readFileSync(path.join(root,filename))).digest('hex');
 assert.equal(hash,'fb1047b27d2344f35ccba1f46abdcb6c1ab8984b97336acf1605e547f8ad7097');
 assert.equal(items.find(x=>x.file===filename).hash,hash);
 assert(items.some(x=>x.file==='山寨再會劇情.js'));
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
 // Capture the genuine preceding episode's native save after its final line.
 await page.evaluate(({save,city,place})=>{
  for(const [k,v] of Object.entries(save))localStorage.setItem(k,typeof v==='string'?v:JSON.stringify(v));
  const location=JSON.parse(localStorage.getItem(city)||'{}');localStorage.setItem(city,JSON.stringify({...location,scene:place,active:null}));
 },{save,city,place:origin});
 await page.goto(base+'index.html');await page.locator('[data-page="journey"]').first().tap();await page.locator('#depart').tap();await stage(origin);
 await page.waitForFunction(()=>OldPostParoleUI.completed()&&!!window.NanzhongReunionUI);
 const before=await profile();assert.equal(before.storyEvents.nanzhongReunion,undefined);
 await speak('赴南中山寨');await pick('稍後再去');await stage(origin);
 await speak('赴南中山寨');await pick('確認赴山寨');await stage(office);await page.locator('#backdrop').evaluate(img=>img.decode());
 for(const label of ['核第三回','核第四回','寨使','祝融','諸葛亮']){assert.equal(await point('迎敵').count(),0);await speak(label);await finish();}
 async function open(){
  await speak('迎敵');await pick('開始作戰');await page.waitForURL('**/battle.html?campaign=1');
  await page.waitForFunction(()=>!!window.FiveVFiveGame?.read().battle?.nanzhongReunion);return page.evaluate(()=>FiveVFiveGame.read().battle);
 }
 async function back(place){
  await page.reload();assert.equal(await page.locator('#returnBattle').textContent(),'返回'+place);
  await page.locator('#returnBattle').tap();await page.waitForURL(u=>decodeURI(u.pathname).endsWith('/徐州劇情.html'));await stage(place);
 }
 let battle=await open();assert.equal(battle.terrain,'forest');assert.deepEqual(battle.enemies.map(e=>e.name),['寨外刀卒','祝融','寨外槍卒','孟獲','寨外弓卒']);
 const id=battle.nanzhongReunion.runId;
 await page.locator('#retreat').tap();await back(origin);await speak('赴南中山寨');await pick('確認赴山寨');await stage(office);
 battle=await open();assert.notEqual(battle.nanzhongReunion.runId,id);
 const won=await page.evaluate(()=>{const g=FiveVFiveGame;g.setMode('auto');let n=0;while(!g.read().battle.outcome&&n++<2000)g.step();const s=g.read(),b=s.battle;return {outcome:b.outcome,reward:b.reward,loot:b.officerLootNames||[]};});
 assert.equal(won.outcome,'victory');assert.deepEqual(won.reward,{coins:247,xp:1116});assert.deepEqual(won.loot,[]);
 await back(office);assert.equal(await page.evaluate(()=>NanzhongReunionUI.result()),null);
 const army=await data(party);
 assert.equal(await point('祝融').count(),0);
 await speak('核寨方傷者');await finish();assert.equal(await point('祝融').count(),0);
 await speak('核蜀方傷者');await finish();await speak('祝融');await finish();
 await speak('核第六回嚮導');await finish();
 await speak('第六回放回');await pick('先不放行');assert.equal(await point('軍記官').count(),0);
 await speak('第六回放回');await pick('確認放回');await finish();await speak('軍記官');
 await page.locator('#nextLine').tap();await page.reload();await stage(office);assert.equal(await page.evaluate(()=>NanzhongReunionUI.result()),null);
 await finish();await pick('關閉');assert(await page.evaluate(()=>NanzhongReunionUI.completed()));
 const report=await page.evaluate(()=>NanzhongReunionUI.result());assert.deepEqual(report,{runId:battle.nanzhongReunion.runId,lushuiRun:before.storyEvents.oldPostParole.lushuiRun,bothCasualtyGroupsReceived:true,guideExchangeVerified:true,sixthReleaseVerified:true,allianceAgreed:false});
 for(const n of ['領獎','招募孟獲','入民寨','赴祁山'])assert.equal(await point(n).count(),0,n);
 const after=await profile();assert.deepEqual(after.storyEvents,{...before.storyEvents,nanzhongReunion:after.storyEvents.nanzhongReunion});assert.deepEqual(after.unlocks,before.unlocks);
 assert.deepEqual(await data(party),army);assert.deepEqual(errors,[]);
 if(!offline&&process.env.NATIVE_STAGE_FIXTURE_OUT){
  const nativeStorage=await page.evaluate(keys=>Object.fromEntries(keys.map(k=>[k,localStorage.getItem(k)])),[main,city,party,'sgk-swallow-taoyuan-dialogue-v1']);
  fs.writeFileSync(process.env.NATIVE_STAGE_FIXTURE_OUT,JSON.stringify(nativeStorage));
 }
 console.log('PASS 390×844 '+(offline?'SW offline':'online')+' native forest victory, all separate proof cards and exact final closure.');
 await context.close();
}
(async()=>{try{
 if(!verifiedPath)throw Error('Set OLD_POST_193_VERIFIED_SAVE to the storage-map fixture exported after the actual 19-3 final line.');
 const save=JSON.parse(fs.readFileSync(verifiedPath,'utf8'));assert(save[main]&&save[city]&&save[party]);
 assets();const bin=process.env.BROWSER_EXECUTABLE;
 for(const offline of [false,true]){const b=await playwright.chromium.launch(bin?{executablePath:bin,args:['--no-sandbox']}:{channel:'msedge'});try{await run(b,offline,save);}finally{await b.close();}}
}finally{server.close();}})().catch(e=>{console.error(e);process.exitCode=1;});
