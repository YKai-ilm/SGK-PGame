'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto');
let playwright;try{playwright=require('playwright');}catch{playwright=require('/opt/codex/runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright');}
const PORT=process.env.PORT||'43310';process.env.PORT=PORT;
const server=require('./serve.cjs'),main='sgk-swallow-interface-preview-v1',city='sgk-swallow-xuzhou-story-v1',party='sgk-swallow-party-v1';
const origin='白帝城・託孤',office='成都尚書臺',base='http://127.0.0.1:'+PORT+'/swallow/';
const verifiedPath=process.env.BAIDI_184_VERIFIED_SAVE;
function assets(){
 const root=path.resolve(__dirname,'../dist/swallow'),items=JSON.parse(fs.readFileSync(path.join(root,'offline-manifest.json'))).assets;
 const filename='成都尚書臺-v1.webp',hash=crypto.createHash('sha256').update(fs.readFileSync(path.join(root,filename))).digest('hex');
 assert.equal(hash,'9eee41ad981943db0e8468e7a5a957229aed4ff5eb2099f415329cfc5ff6c8c2');
 assert.equal(items.find(x=>x.file===filename).hash,hash);
 assert(items.some(x=>x.file==='兩道詔書劇情.js'));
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
 // Fixture is captured by the real 18-4 browser suite immediately after final readback, not hand-seeded proof.
 await page.evaluate(({save,city,origin})=>{
  for(const [k,v] of Object.entries(save))localStorage.setItem(k,typeof v==='string'?v:JSON.stringify(v));
  const location=JSON.parse(localStorage.getItem(city)||'{}');localStorage.setItem(city,JSON.stringify({...location,scene:origin,active:null}));
 },{save,city,origin});
 await page.goto(base+'index.html');await page.locator('[data-page="journey"]').first().tap();await page.locator('#depart').tap();await stage(origin);
 await page.waitForFunction(()=>!!window.BaidiTestamentUI?.result?.()&&!!window.SouthernDecreesUI);
 const before=await profile(),army=await data(party);assert.equal(before.storyEvents.southernDecrees,undefined);
 await speak('赴尚書臺');await pick('稍後再去');await stage(origin);assert.deepEqual(await profile(),before);
 const enter=async()=>{await speak('赴尚書臺');await pick('確認赴尚書臺');await stage(office);};
 await enter();await page.locator('#backdrop').evaluate(img=>img.decode());
 for(const label of ['劉禪','諸葛亮']){await speak(label);await finish();}
 await speak('南中問路案');assert.match(await page.locator('#line').textContent(),/先遣使通吳/);await finish();
 await speak('東務案');await pick('稍後再送');assert.equal((await profile()).storyEvents.southernDecrees.sent,undefined);
 await speak('東務案');await pick('確認送東渡');await finish();assert.deepEqual((await profile()).storyEvents.southernDecrees.sent,{east:'wu-eastern-crossing'});
 await speak('回白帝');await stage(origin);await enter();
 await speak('南中問路案');await pick('確認送山驛');await finish();assert.equal(await page.evaluate(()=>SouthernDecreesUI.completed()),false);
 await speak('使節');await page.locator('#nextLine').tap();await page.reload();await stage(office);
 assert.equal(await page.evaluate(()=>SouthernDecreesUI.completed()),false);await finish();if(await page.locator('#menu[open] button').count())await pick('關閉');
 assert.equal(await page.evaluate(()=>SouthernDecreesUI.completed()),true);
 for(const label of ['赴瀘水','渡河','迎敵','領獎','入成都'])assert.equal(await point(label).count(),0,label);
 const after=await profile();assert.deepEqual(after,{...before,storyEvents:{...before.storyEvents,southernDecrees:after.storyEvents.southernDecrees}});
 assert.deepEqual(await data(party),army);assert.deepEqual(errors,[]);
 if(!offline&&process.env.NATIVE_STAGE_FIXTURE_OUT){
  const nativeStorage=await page.evaluate(keys=>Object.fromEntries(keys.map(k=>[k,localStorage.getItem(k)])),[main,city,party,'sgk-swallow-taoyuan-dialogue-v1']);
  fs.writeFileSync(process.env.NATIVE_STAGE_FIXTURE_OUT,JSON.stringify(nativeStorage));
 }
 console.log('PASS 390×844 '+(offline?'SW offline':'online')+' from verified Baidi 18-4 save, separate sends, return/resume, no other writes or 19-2.');
 await context.close();
}
(async()=>{try{
 if(!verifiedPath)throw Error('Set BAIDI_184_VERIFIED_SAVE to the storage-map fixture exported after the actual 18-4 final line.');
 const save=JSON.parse(fs.readFileSync(verifiedPath,'utf8'));assert(save[main]&&save[city]&&save[party]);
 assets();const bin=process.env.BROWSER_EXECUTABLE;
 for(const offline of [false,true]){const b=await playwright.chromium.launch(bin?{executablePath:bin,args:['--no-sandbox']}:{channel:'msedge'});try{await run(b,offline,save);}finally{await b.close();}}
}finally{server.close();}})().catch(e=>{console.error(e);process.exitCode=1;});
