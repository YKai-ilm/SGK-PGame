'use strict';
const assert=require('node:assert/strict'),crypto=require('node:crypto'),fs=require('node:fs'),path=require('node:path'),os=require('node:os');
let playwright;try{playwright=require('playwright');}catch{const user=path.join(os.homedir(),'.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright');playwright=require(fs.existsSync(user)?user:'/opt/codex/runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright');}
const PORT=process.env.PORT||'42824';process.env.PORT=PORT;
const server=require('./serve.cjs');
const main='sgk-swallow-interface-preview-v1',city='sgk-swallow-xuzhou-story-v1',party='sgk-swallow-party-v1',peach='sgk-swallow-taoyuan-dialogue-v1',defense='three-kingdoms-interface-preview-v1';
const prefix='http://127.0.0.1:'+PORT+'/swallow/';
const bin=process.env.BROWSER_EXECUTABLE;
const hash=b=>crypto.createHash('sha256').update(b).digest('hex');
function verifyPack(){
 const game=path.resolve(__dirname,'../dist/swallow'),manifest=JSON.parse(fs.readFileSync(path.join(game,'offline-manifest.json')));
 for(const [file,original,checksum] of [
 ['平原城內-v1.webp','pingyuan.webp','64a62b59b83ad9901a6f69531d5c44f6d0020e60e93d060b517a5db42b1dc6f1'],
 ['平原驛道-v1.webp','road.webp','8e380a91a7150da8732e906099798dc6fe61c62227a58625a1dd1d67f6f11387']
 ]){
  const b=fs.readFileSync(path.join(game,file)),record=manifest.assets.find(x=>x.file===file);
  assert.equal(hash(b),checksum);assert.equal(hash(b),hash(fs.readFileSync(path.join(__dirname,'sishui-walkthrough/assets',original))));
  assert.equal(hash(b),record.hash);assert.equal(b.length,record.bytes);
 }
 assert(manifest.assets.some(x=>x.file==='平原話別劇情.js'));
 assert(!manifest.assets.some(x=>/^平原.+\.png$|^徐州北門.+\.png$/.test(x.file)));
 const tower=JSON.parse(fs.readFileSync(path.resolve(__dirname,'../dist/offline-manifest.json')));
 assert(!tower.assets.some(x=>/^平原話別劇情|^平原城內-v1|^平原驛道-v1/.test(x.file)));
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
 const progress=()=>page.evaluate(()=>PingyuanUI.progress());
 const ready=()=>page.evaluate(()=>PingyuanUI.completed());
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
   localStorage.setItem(main,JSON.stringify({version:1,mode:'story',storyFaction:change.faction===undefined?'蜀':change.faction,tutorial:{status:'skipped'},teams:{},unlocks:{story:{heroes:['劉備','關羽','張飛'],letters:[]},battle:{heroes:[],letters:[]}},storyEvents:{dongCoalition:coal,dongRelief:relief,dongSishui:sishui,dongHulao:{...hulao,...change.hulao},existing:{keep:true},dongFinale:{phase:change.finale===undefined?"departed":change.finale},northLetter:{phase:'routed'},northEscort:{wonRun:'old-52',checked:true,reported:true,...change.escort},...change.storyEvents},rewards,chests:{story:{trainingXP:120}}}));
   localStorage.setItem(city,JSON.stringify({scene:change.scene||'北平軍營',flags:{},history:[]}));
   localStorage.setItem(peach,JSON.stringify({party:['關羽','張飛']}));
   localStorage.setItem(party,JSON.stringify({version:1,scene:'陳留',world:{current:'陳留'},progress:{routeKnown:true},coins:43210,villageCoinsReceived:43210,items:{protectionSmoke:2,revivalPill:3},party:['劉備','關羽','張飛'].map(name=>({name,hp:150,max:150,attack:80,speed:10,xp:0})),battle:null,formation:'front3'}));
  },{main,city,party,peach,defense,coal,relief,sishui,hulao,rewards,change});
  await go('討董會盟.html');await stage(change.invalid?'陳留':'北平軍營');
 };


 const art=async name=>{
  const img=page.locator('#backdrop');assert.equal(await img.getAttribute('src'),name);
  assert.equal(await img.evaluate(async i=>{await i.decode();return i.naturalWidth+'x'+i.naturalHeight;}),'1024x1536');
 };
 const shot=async name=>{if(!offline&&process.env.DONG_53_SCREENSHOT)await page.screenshot({path:path.join(path.dirname(process.env.DONG_53_SCREENSHOT),name),fullPage:false});};
 const camp=async()=>{await speak('城門');await pick('沿原路返北平軍營');await stage('北平軍營');};
 const road=async()=>{await speak('城門');await pick('出城往平原驛道');await stage('平原驛道');};
 const inTown=async()=>{await speak('回城內');await stage('平原城內');};
 const dismiss=async()=>{if(await menu('關閉').count())await pick('關閉');};
 await go('index.html');
 if(offline){
  await page.evaluate(()=>navigator.serviceWorker.ready);
  await page.waitForFunction(()=>!!navigator.serviceWorker.controller,null,{timeout:65000});await context.setOffline(true);
 }
 if(!offline)for(const change of [
  {escort:{wonRun:undefined,checked:false,reported:false}},{escort:{checked:false,reported:false}},{escort:{reported:false}},
  {escort:{reported:'true'}},{scene:'平原驛道',escort:{reported:false},invalid:true,storyEvents:{pingyuanFarewell:{phase:'heard'}}},
  {faction:'吳',invalid:true}
 ]){
  await seed(change);assert.equal(await point('赴平原').count(),0);assert.equal(await ready(),false);
 }
 await seed(offline?{}:{faction:null});
 await go('index.html');
 const claims=await page.evaluate(k=>{
  const current=JSON.parse(localStorage.getItem(k));
  current.playerOfficer={version:1,id:'pingyuan-old-save-test',name:'驗證君',style:'武',rank:0,level:1,rebirth:0,fragments:0,xp:0,points:{str:0,int:0,lead:0,body:0,agi:0,charm:0}};
  const captured=['chapter-4-3','chapter-4-4','chapter-4'].map(id=>ProgressRewards.claim(current,id));
  localStorage.setItem(k,JSON.stringify(current));
  return {captured,rewards:current.rewards,chests:current.chests,fragments:current.playerOfficer.fragments};
 },main);
 assert.deepEqual(claims.captured.map(r=>r.playerFragments),[10,10,20]);assert.equal(claims.fragments,40);
 assert.equal(claims.captured[2].chestCount,1);await go('討董會盟.html');await stage('北平軍營');

 await speak('赴平原');await pick('稍後再去');await stage('北平軍營');assert.deepEqual(await progress(),{});
 assert.equal(await page.evaluate(()=>{try{PingyuanUI.finish('pingyuan-farewell:heard');return false;}catch{return true;}}),true);
 await speak('赴平原');await pick('確認赴平原');await page.locator('#nextLine').tap();await page.reload();
 await stage('北平軍營');assert.deepEqual(await progress(),{});await finish();await stage('平原城內');await art('平原城內-v1.webp');await shot('平原城內-手機驗證.png');
 assert.equal(await point('公孫瓚').count(),0);assert.equal(await point('趙雲').count(),0);assert.equal(await point('驛卒').count(),0);
 await camp();assert.deepEqual(await progress(),{phase:'arrived'});await speak('赴平原');await pick('確認赴平原');await stage('平原城內');
 await road();await art('平原驛道-v1.webp');await shot('平原驛道-手機驗證.png');
 assert.equal(await point('趙雲').count(),0);assert.equal(await point('驛卒').count(),0);await speak('歇腳處');await finish();await inTown();await road();
 await speak('公孫瓚');await page.locator('#nextLine').tap();await page.reload();await stage('平原驛道');assert.deepEqual(await progress(),{phase:'arrived'});
 await finish();assert.deepEqual(await progress(),{phase:'settled'});assert.equal(await point('驛卒').count(),0);
 if(!offline){
  await go('index.html');await page.locator('[data-page="journey"]').first().tap();await page.getByText('繼續平原行旅',{exact:true}).tap();await stage('平原驛道');
 }
 await inTown();await camp();await speak('赴平原');await pick('確認赴平原');await stage('平原城內');await road();
 await speak('趙雲');await page.locator('#nextLine').tap();await page.reload();assert.deepEqual(await progress(),{phase:'settled'});await finish();
 assert.deepEqual(await progress(),{phase:'parted'});assert.equal(await point('趙雲').count(),0);
 await inTown();await road();await speak('驛卒');await page.locator('#nextLine').tap();await page.reload();
 assert.deepEqual(await progress(),{phase:'parted'});await finish();await stage('平原驛道');
 assert.equal(await ready(),true);assert.match(await page.locator('#menu[open]').textContent(),/徐州口信已記下.*赴徐州/);
 await shot('徐州口信-手機驗證.png');await dismiss();
 for(const npc of ['公孫瓚','趙雲','驛卒'])assert.equal(await point(npc).count(),0);
 await inTown();await road();await page.reload();await stage('平原驛道');assert.deepEqual(await progress(),{phase:'heard',beihaiVersion:1});assert.equal(await point('太史慈').count(),1);assert.equal(await point('赴徐州').count(),0);
 await inTown();await camp();await stage('北平軍營');assert.equal(await ready(),true);
 const p=await profile(),esc=p.storyEvents.northEscort;
 assert.deepEqual(esc,{wonRun:'old-52',checked:true,reported:true});
 assert.deepEqual(p.storyEvents.northLetter,{phase:'routed'});assert.deepEqual(p.storyEvents.dongFinale,{phase:'departed'});
 assert.deepEqual(p.storyEvents.dongHulao,hulao);assert.deepEqual(p.storyEvents.existing,{keep:true});assert.deepEqual(p.rewards,claims.rewards);assert.equal(p.playerOfficer.fragments,40);
 assert.deepEqual(p.unlocks.story.heroes,['劉備','關羽','張飛']);assert.deepEqual(p.chests,claims.chests);
 assert.equal(await page.evaluate(k=>{const old=localStorage.getItem(k),v=JSON.parse(old);return ['chapter-4-3','chapter-4-4','chapter-4'].every(id=>ProgressRewards.claim(v,id)===null)&&JSON.stringify(v)===old;},main),true,'once claimed, past chapter rewards never reissue');
 assert.deepEqual(Object.keys(p.storyEvents).sort(),['dongCoalition','dongFinale','dongHulao','dongRelief','dongSishui','existing','northEscort','northLetter','pingyuanFarewell']);
 const b=await page.evaluate(()=>FiveVFiveGame.read());assert.equal(b.battle,null);assert.equal(b.coins,43210);assert.equal(b.world.current,'陳留');
 assert.equal(await page.evaluate(()=>WorldTravel.unlocked('平原')),false);assert.equal(await page.evaluate(k=>localStorage.getItem(k),defense),'{"sentinel":"other edition"}');
 assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));assert.deepEqual(bad,[]);
 await context.close();console.log('PASS '+(offline?'completely offline service worker':'390×844 true Swallow home and old save')+' 北平交冊→平原城↔驛道→公孫瓚/趙雲/驛卒, no 徐州 transfer or 6-1/reward/roster/map state');
}
(async()=>{let b;try{verifyPack();b=await playwright.chromium.launch(bin?{executablePath:bin,args:['--no-sandbox']}:{channel:'msedge'});await run(b,false);await run(b,true);}finally{await b?.close();server.close();}})().catch(e=>{console.error(e);process.exitCode=1;});
