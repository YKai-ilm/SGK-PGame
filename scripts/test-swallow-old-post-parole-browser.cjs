'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto');
let playwright;try{playwright=require('playwright');}catch{playwright=require('/opt/codex/runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright');}
const PORT=process.env.PORT||'43312';process.env.PORT=PORT;
const server=require('./serve.cjs'),main='sgk-swallow-interface-preview-v1',city='sgk-swallow-xuzhou-story-v1',party='sgk-swallow-party-v1';
const origin='瀘水渡口',office='南中舊驛',base='http://127.0.0.1:'+PORT+'/swallow/';
const verifiedPath=process.env.LUSHUI_192_VERIFIED_SAVE;
function assets(){
 const root=path.resolve(__dirname,'../dist/swallow'),items=JSON.parse(fs.readFileSync(path.join(root,'offline-manifest.json'))).assets;
 const filename='南中舊驛-v1.webp',hash=crypto.createHash('sha256').update(fs.readFileSync(path.join(root,filename))).digest('hex');
 assert.equal(hash,'667aa16c8ed1c7b5fea08bc41d83fc6be9a0fa0cf65b8521c4b62b3eec77d6bd');
 assert.equal(items.find(x=>x.file===filename).hash,hash);
 assert(items.some(x=>x.file==='營門兩縱劇情.js'));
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
 // Captured after the genuine 19-2 result, never synthesize victory or ready flags.
 await page.evaluate(({save,city,origin})=>{
  for(const [k,v] of Object.entries(save))localStorage.setItem(k,typeof v==='string'?v:JSON.stringify(v));
  const location=JSON.parse(localStorage.getItem(city)||'{}');localStorage.setItem(city,JSON.stringify({...location,scene:origin,active:null}));
 },{save,city,origin});
 await page.goto(base+'index.html');await page.locator('[data-page="journey"]').first().tap();await page.locator('#depart').tap();await stage(origin);
 await page.waitForFunction(()=>!!window.LushuiTriageUI?.result?.()&&!!window.OldPostParoleUI);
 const before=await profile(),army=await data(party);assert.equal(before.storyEvents.oldPostParole,undefined);
 await speak('赴南中舊驛');await pick('稍後再去');await stage(origin);assert.deepEqual(await profile(),before);
 const enter=async()=>{await speak('赴南中舊驛');await pick('確認赴舊驛');await stage(office);};
 await enter();await page.locator('#backdrop').evaluate(img=>img.decode());
 assert.equal(await point('第二回放行').count(),0);
 await speak('核第一冊');await finish();await speak('第一回放行');await pick('稍後放行');
 assert.equal((await profile()).storyEvents.oldPostParole.released,undefined);
 await speak('第一回放行');await pick('確認放行');await finish();
 assert.deepEqual((await profile()).storyEvents.oldPostParole.released,{first:'first-release-to-fields'});
 await speak('回瀘水');await stage(origin);await enter();assert.equal(await point('第一回放行').count(),0);
 await speak('核第二冊');await finish();await speak('第二回放行');await pick('確認放行');await finish();
 assert.deepEqual((await profile()).storyEvents.oldPostParole.released,{first:'first-release-to-fields',second:'second-release-route-explained'});
 await speak('孟獲');assert.match(await page.locator('#line').textContent(),/第一次入你營.*第二次/);await finish();
 await speak('諸葛亮');assert.match(await page.locator('#line').textContent(),/你不欠我/);await finish();
 await speak('孟獲');await page.locator('#nextLine').tap();assert.match(await page.locator('#line').textContent(),/不帶你替我擬的降表/);await page.reload();await stage(office);
 assert.equal(await page.evaluate(()=>OldPostParoleUI.completed()),false);await finish();await pick('關閉');
 assert.equal(await page.evaluate(()=>OldPostParoleUI.completed()),true);
 for(const label of ['赴山寨','迎敵','加入隊伍','領獎','借糧','議盟'])assert.equal(await point(label).count(),0,label);
 const after=await profile();assert.deepEqual(after,{...before,storyEvents:{...before.storyEvents,oldPostParole:after.storyEvents.oldPostParole}});
 assert.deepEqual(await data(party),army);assert.deepEqual(errors,[]);
 await speak('回瀘水');await stage(origin);await enter();assert.equal(await point('管驛人').count(),1);
 if(!offline&&process.env.NATIVE_STAGE_FIXTURE_OUT){
  const nativeStorage=await page.evaluate(keys=>Object.fromEntries(keys.map(k=>[k,localStorage.getItem(k)])),[main,city,party,'sgk-swallow-taoyuan-dialogue-v1']);
  fs.writeFileSync(process.env.NATIVE_STAGE_FIXTURE_OUT,JSON.stringify(nativeStorage));
 }
 console.log('PASS 390×844 '+(offline?'SW offline':'online')+' from genuine 19-2 save, distinct twice-released records, exact original final discourse, no 19-4 route.');
 await context.close();
}
(async()=>{try{
 if(!verifiedPath)throw Error('Set LUSHUI_192_VERIFIED_SAVE to the storage-map fixture exported after the actual 19-2 final line.');
 const save=JSON.parse(fs.readFileSync(verifiedPath,'utf8'));assert(save[main]&&save[city]&&save[party]);
 assets();const bin=process.env.BROWSER_EXECUTABLE;
 for(const offline of [false,true]){const b=await playwright.chromium.launch(bin?{executablePath:bin,args:['--no-sandbox']}:{channel:'msedge'});try{await run(b,offline,save);}finally{await b.close();}}
}finally{server.close();}})().catch(e=>{console.error(e);process.exitCode=1;});
