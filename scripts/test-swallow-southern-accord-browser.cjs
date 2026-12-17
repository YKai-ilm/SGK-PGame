'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto');
let playwright;try{playwright=require('playwright');}catch{playwright=require('/opt/codex/runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright');}
const PORT=process.env.PORT||'43314';process.env.PORT=PORT;
const server=require('./serve.cjs'),main='sgk-swallow-interface-preview-v1',city='sgk-swallow-xuzhou-story-v1',party='sgk-swallow-party-v1';
const origin='南中舊驛',office='南中山寨',base='http://127.0.0.1:'+PORT+'/swallow/';
const verifiedPath=process.env.REUNION_194_VERIFIED_SAVE;
function assets(){
 const root=path.resolve(__dirname,'../dist/swallow'),items=JSON.parse(fs.readFileSync(path.join(root,'offline-manifest.json'))).assets;
 const filename='南中山寨-v1.webp',hash=crypto.createHash('sha256').update(fs.readFileSync(path.join(root,filename))).digest('hex');
 assert.equal(hash,'fb1047b27d2344f35ccba1f46abdcb6c1ab8984b97336acf1605e547f8ad7097');
 assert.equal(items.find(x=>x.file===filename).hash,hash);
 assert(items.some(x=>x.file==='七縱定盟劇情.js'));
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
 },{save,city,place:office});
 await page.goto(base+'index.html');await page.locator('[data-page="journey"]').first().tap();await page.locator('#depart').tap();await stage(office);
 await page.waitForFunction(()=>NanzhongReunionUI.completed()&&!!window.SouthernAccordUI);
 const before=await profile();assert.equal(before.storyEvents.southernAccord,undefined);
 await speak('另議第七回');await pick('仍留寨外');await stage(office);
 await speak('另議第七回');await pick('確認另議');await stage(office);await page.locator('#backdrop').evaluate(img=>img.decode());
 for(const label of ['孟獲','諸葛亮','傳令兵']){assert.equal(await point('迎敵').count(),0);await speak(label);await finish();}
 async function open(){
  await speak('迎敵');await pick('開始作戰');await page.waitForURL('**/battle.html?campaign=1');
  await page.waitForFunction(()=>!!window.FiveVFiveGame?.read().battle?.southernAccord);return page.evaluate(()=>FiveVFiveGame.read().battle);
 }
 async function back(place){
  await page.reload();assert.equal(await page.locator('#returnBattle').textContent(),'返回'+place);
  await page.locator('#returnBattle').tap();await page.waitForURL(u=>decodeURI(u.pathname).endsWith('/徐州劇情.html'));await stage(place);
 }
 let battle=await open();assert.equal(battle.terrain,'forest');assert.deepEqual(battle.enemies.map(e=>e.name),['藤甲刀卒','孟獲','祝融','兀突骨','藤甲槍卒']);
 const id=battle.southernAccord.runId;
 await page.locator('#retreat').tap();await back(origin);await speak('赴南中山寨');await pick('確認赴山寨');await stage(office);
 battle=await open();assert.notEqual(battle.southernAccord.runId,id);
 const won=await page.evaluate(()=>{const g=FiveVFiveGame;g.setMode('auto');let n=0;while(!g.read().battle.outcome&&n++<2000)g.step();const s=g.read(),b=s.battle;return {outcome:b.outcome,reward:b.reward,loot:b.officerLootNames||[]};});
 assert.equal(won.outcome,'victory');assert.deepEqual(won.reward,{coins:312,xp:1434});assert.deepEqual(won.loot,[]);
 await back(office);assert.equal(await page.evaluate(()=>SouthernAccordUI.result()),null);
 const army=await data(party);
 await speak('看軍寨撤線');await finish();assert.equal(await point('孟獲').count(),0);
 const terms=offline?['兩地各存冊','渡口自治','借路不徵糧']:['渡口自治','借路不徵糧','兩地各存冊'];
 for(const label of terms){assert.equal(await point('孟獲').count(),0);await speak(label);await pick('確認條文');await finish();}
 await speak('孟獲');await finish();assert.equal(await page.evaluate(()=>SouthernAccordUI.result()),null);
 await speak('諸葛亮');
 await page.locator('#nextLine').tap();await page.reload();await stage(office);assert.equal(await page.evaluate(()=>SouthernAccordUI.result()),null);
 await finish();await pick('關閉');assert(await page.evaluate(()=>SouthernAccordUI.completed()));
 const report=await page.evaluate(()=>SouthernAccordUI.result());assert.deepEqual(report,{runId:battle.southernAccord.runId,accordRun:battle.southernAccord.runId,proofs:{ferry:'local-ferry-self-governed',passage:'no-requisition-by-emblem',ledgers:'dual-ledgers-south-and-chengdu'}});
 for(const n of ['領獎','招募孟獲','入民寨','赴祁山'])assert.equal(await point(n).count(),0,n);
 const after=await profile();assert.deepEqual(after.storyEvents,{...before.storyEvents,southernAccord:after.storyEvents.southernAccord});assert.deepEqual(after.unlocks,before.unlocks);
 assert.deepEqual(await data(party),army);assert.deepEqual(errors,[]);
 if(!offline&&process.env.NATIVE_STAGE_FIXTURE_OUT){
  const nativeStorage=await page.evaluate(keys=>Object.fromEntries(keys.map(k=>[k,localStorage.getItem(k)])),[main,city,party,'sgk-swallow-taoyuan-dialogue-v1']);
  fs.writeFileSync(process.env.NATIVE_STAGE_FIXTURE_OUT,JSON.stringify(nativeStorage));
 }
 console.log('PASS 390×844 '+(offline?'SW offline':'online')+' native forest victory, all separate proof cards and exact final closure.');
 await context.close();
}
(async()=>{try{
 if(!verifiedPath)throw Error('Set REUNION_194_VERIFIED_SAVE to the storage-map fixture exported after the actual 19-4 final line.');
 const save=JSON.parse(fs.readFileSync(verifiedPath,'utf8'));assert(save[main]&&save[city]&&save[party]);
 assets();const bin=process.env.BROWSER_EXECUTABLE;
 for(const offline of [false,true]){const b=await playwright.chromium.launch(bin?{executablePath:bin,args:['--no-sandbox']}:{channel:'msedge'});try{await run(b,offline,save);}finally{await b.close();}}
}finally{server.close();}})().catch(e=>{console.error(e);process.exitCode=1;});
