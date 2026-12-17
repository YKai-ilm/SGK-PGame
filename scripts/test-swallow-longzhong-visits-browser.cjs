'use strict';
const assert=require('node:assert/strict'),crypto=require('node:crypto'),fs=require('node:fs'),path=require('node:path'),os=require('node:os');
let playwright;try{playwright=require('playwright');}catch{const user=path.join(os.homedir(),'.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright');playwright=require(fs.existsSync(user)?user:'/opt/codex/runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright');}
const PORT=process.env.PORT||'43012';process.env.PORT=PORT;
const server=require('./serve.cjs');
const main='sgk-swallow-interface-preview-v1',city='sgk-swallow-xuzhou-story-v1',party='sgk-swallow-party-v1',peach='sgk-swallow-taoyuan-dialogue-v1',defense='three-kingdoms-interface-preview-v1';
const prefix='http://127.0.0.1:'+PORT+'/swallow/';
const bin=process.env.BROWSER_EXECUTABLE;
const hash=b=>crypto.createHash('sha256').update(b).digest('hex');
function verifyPack(){
 const dist=path.resolve(__dirname,'../dist'),game=path.join(dist,'swallow'),sources=path.join(__dirname,'handbook-world-scenes');
 const assets=JSON.parse(fs.readFileSync(path.join(game,'offline-manifest.json'))).assets;
 const files={'隆中茅廬外-v1.webp':'longzhong-cottage.webp','隆中草堂-v1.webp':'longzhong-hall.webp','茅廬三訪劇情.js':null};
 for(const [name,src] of Object.entries(files)){
  const data=fs.readFileSync(path.join(game,name)),entry=assets.find(a=>a.file===name);
  assert.equal(entry.bytes,data.length);assert.equal(entry.hash,hash(data));if(src)assert.equal(entry.hash,hash(fs.readFileSync(path.join(sources,src))));
 }
 assert.equal(assets.find(a=>a.file==='隆中茅廬外-v1.webp').hash,'41334424a6997d3b0242efbdf851e25d83f4df58cb177c0269eecbc374d526af');
 assert.equal(assets.find(a=>a.file==='隆中草堂-v1.webp').hash,'a8a87dac329343930947c17ebacf8621db313f4df3245a4dceb2940114641903');
 assert.notEqual(assets.find(a=>a.file==='隆中茅廬外-v1.webp').hash,assets.find(a=>a.file==='隆中草堂-v1.webp').hash);
 assert(assets.every(a=>!/^隆中.*\.png$/.test(a.file)));
 const defense=JSON.parse(fs.readFileSync(path.join(dist,'offline-manifest.json'))).assets;assert(defense.every(a=>!Object.hasOwn(files,a.file)));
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
 const progress=async()=> (await profile()).storyEvents.longzhongVisits;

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
   localStorage.setItem(main,JSON.stringify({version:1,mode:'story',storyFaction:change.faction===undefined?'蜀':change.faction,tutorial:{status:'skipped'},teams:{},unlocks:{story:{heroes:['劉備','關羽','張飛'],letters:[]},battle:{heroes:[],letters:[]}},storyEvents:{dongCoalition:coal,dongRelief:relief,dongSishui:sishui,dongHulao:{...hulao,...change.hulao},existing:{keep:true},dongFinale:{phase:change.finale===undefined?"departed":change.finale},northLetter:{phase:'routed'},northEscort:{wonRun:'old-52',checked:true,reported:true,...change.escort},pingyuanFarewell:{phase:change.phase||'heard'},xuzhouRelief:{phase:change.reliefPhase||'listed'},xuzhouEvacuation:{handed:true,placed:true,scouted:true,checked:true,wonRun:'old-62',last:{runId:'old-62',outcome:'victory'},...change.evac},xuzhouSeal:{phase:change.seal||'news'},xiaopeiStay:{phase:change.pei||'routed'},...change.storyEvents},rewards,chests:{story:{trainingXP:120}}}));
   localStorage.setItem(city,JSON.stringify({scene:change.scene||'小沛至下邳交界',flags:{introduced:true,accepted:true,oldQuest:true},history:[]}));
   localStorage.setItem(peach,JSON.stringify({party:['關羽','張飛']}));
   const prior={name:'趙雲',hp:150,max:150,attack:80,speed:10,xp:44,growthVersion:1};
   if(change.zhu){
    const p=JSON.parse(localStorage.getItem(main));p.unlocks.story.heroes.push('諸葛亮');p.unlocks.battle.heroes.push('諸葛亮');localStorage.setItem(main,JSON.stringify(p));
   }
   localStorage.setItem(party,JSON.stringify({version:1,scene:'陳留',world:{current:'徐州'},progress:{routeKnown:true},coins:43210,villageCoinsReceived:43210,items:{protectionSmoke:2,revivalPill:3},party:['劉備','關羽','張飛'].map(name=>({name,hp:150,max:150,attack:80,speed:10,xp:0})),battle:null,...(change.zhu?{party:[...['劉備','關羽','張飛'].map(name=>({name,hp:150,max:150,attack:80,speed:10,xp:0})),{name:'諸葛亮',hp:150,max:150,attack:80,speed:10,xp:63,growthVersion:1}],officers:{諸葛亮:{xp:63,level:8,stars:2}},shop:{heroes:['諸葛亮'],fragments:{諸葛亮:11}}}:{}),formation:'front3',formationOrder:change.legacy==='active'?[1,0,2,3]:[1,0,2],...(change.legacy==='active'?{party:[...['劉備','關羽','張飛'].map(name=>({name,hp:150,max:150,attack:80,speed:10,xp:0})),prior]}:{}),...(change.legacy==='reserve'?{reserves:{趙雲:prior}}:{}),...(change.legacy==='collected'?{shop:{heroes:['趙雲'],fragments:{趙雲:7}}}:{}),...(change.legacy?{officers:{趙雲:{xp:44,level:7,stars:2}}}:{})}));
  },{main,city,party,peach,defense,coal,relief,sishui,hulao,rewards,change});

 };
 const water={lantern:true,prepared:true,checked:true,wonRun:'prior-watergate',last:{runId:'prior-watergate',outcome:'victory'}};
 const split={arrived:true,briefed:true,wonRun:'prior-split',last:{runId:'prior-split',outcome:'victory'},routed:true};
 const drums={clerk:true,guanSeen:true,drums:3,wonRun:'prior-drums',last:{runId:'prior-drums',outcome:'victory'},zhangSeen:true,reunited:true,listed:true};
 const road='新野鄉路',outside='隆中茅廬外',hall='隆中草堂';
 const flags={xiapiWatergate:water,xiapiHandover:{phase:'closed'},xuduPlum:{phase:'routed'},xuduPassage:{phase:'warned'},xuzhouSplit:split,guchengLead:{phase:'warned'},guchengDrums:drums,runanSupport:{phase:'heard'},xinyeRelief:{phase:'heard'}};
 const travel=async (label,dest)=>{await speak(label);await stage(dest);};
 const asset=async image=>{const el=page.locator('#backdrop');assert.equal(await el.getAttribute('src'),image);await el.evaluate(i=>i.decode());};
 const enter=async expected=>{await go('index.html');await page.locator('[data-page="journey"]').first().tap();await page.locator('#depart').tap();await stage(expected);await page.waitForFunction(()=>!!window.FiveVFiveGame&&!!window.LongzhongVisitsUI);};
 const shot=async name=>{if(!offline&&process.env.DONG_102_DIR)await page.screenshot({path:path.join(process.env.DONG_102_DIR,name)});};
 const no=async label=>assert.equal(await point(label).count(),0,label);
 const dismiss=async()=>{if(await menu('關閉').count())await pick('關閉');};
 const pause=async()=>{if(await page.locator('#resume').isVisible())await page.locator('#resume').tap();await page.locator('#closeTalk').tap();};
 const roster=()=>page.evaluate(()=>{const g=FiveVFiveGame,s=g.read();return {party:s.party.map(x=>x.name),order:s.formationOrder,formation:s.formation,items:s.items,battle:s.battle,heroes:s.shop?.heroes,frags:s.shop?.fragments,training:s.trainingXP||0,names:SwallowGrowth.names(s),zhaoStoryOnly:SwallowGrowth.storyOnly('趙雲',s),zhu:s.officers?.諸葛亮};});
 async function depart(){await speak('赴隆中');await pick('確認赴隆中');await stage(outside);}
 const check=async phase=>assert.deepEqual(await progress(),phase?{phase}:undefined);
 await go('index.html');
 if(offline){
  await page.evaluate(()=>navigator.serviceWorker.ready);
  await page.waitForFunction(()=>!!navigator.serviceWorker.controller,null,{timeout:65000});await context.setOffline(true);
 }else for(const [newFlags,scene,expected] of [
  [{...flags,xinyeRelief:{phase:'agreed'}},road,road],
  [{...flags,xinyeRelief:{phase:'agreed'},longzhongVisits:{phase:'promised'}},hall,'徐州城'],
  [{...flags,longzhongVisits:{phase:'secondDone'}},hall,'徐州城'],
  [flags,outside,'徐州城']
 ]){
  await seed({scene,storyEvents:newFlags});await enter(expected);await no('赴隆中');await no('童子');await no('諸葛亮');
 }
 await seed({scene:road,zhu:!offline,storyEvents:flags});await enter(road);
 const baseline=await roster(),unlocks=(await profile()).unlocks;
 assert.equal(baseline.zhaoStoryOnly,true);assert.equal(baseline.names.includes('諸葛亮'),!offline);
 await speak('赴隆中');await pick('稍後再去');await stage(road);await check();
 await depart();await asset('隆中茅廬外-v1.webp');await check('first');await shot('隆中茅廬外-手機驗證.png');
 for(const n of ['入草堂','諸葛亮','看留圖'])await no(n);
 await speak('童子');assert.match(await page.locator('#line').textContent(),/今日不在/);
 await page.locator('#nextLine').tap();await page.reload();await stage(outside);await check('first');await pause();await travel('回鄉路',road);await check('first');
 await depart();await speak('童子');await finish();await check('firstDone');
 await page.reload();await stage(outside);await no('入草堂');await no('看留圖');await speak('童子');assert.match(await page.locator('#line').textContent(),/請先回新野鄉路/);await finish();await check('firstDone');
 await travel('回鄉路',road);await check('second');await depart();await no('看留圖');await no('入草堂');
 await speak('童子');assert.match(await page.locator('#line').textContent(),/托我留圖/);await finish();await check('mapReady');await no('入草堂');
 await travel('回鄉路',road);await check('mapReady');await depart();
 await speak('看留圖');await page.locator('#nextLine').tap();await page.reload();await stage(outside);await check('mapReady');await finish();await check('secondDone');
 await speak('童子');assert.match(await page.locator('#line').textContent(),/請先回新野鄉路/);await finish();await no('入草堂');
 await travel('回鄉路',road);await check('third');await page.reload();await stage(road);await depart();await no('入草堂');
 await speak('童子');assert.match(await page.locator('#line').textContent(),/今天才在草堂/);await finish();await check('invited');await stage(outside);
 await shot('隆中茅廬三訪-手機驗證.png');await travel('入草堂',hall);await asset('隆中草堂-v1.webp');await shot('隆中草堂-手機驗證.png');
 await speak('諸葛亮');assert.match(await page.locator('#line').textContent(),/爭一城/);await page.locator('#nextLine').tap();
 await page.reload();await stage(hall);await check('invited');await pause();await travel('回茅廬外',outside);await travel('入草堂',hall);
 await speak('諸葛亮');await page.locator('#nextLine').tap();await page.locator('#nextLine').tap();
 assert.match(await page.locator('#line').textContent(),/可隨軍參謀/);await check('invited');await finish();await dismiss();await check('promised');
 await page.reload();await stage(hall);assert.equal(await page.evaluate(()=>LongzhongVisitsUI.completed()),true);
 await speak('諸葛亮');assert.match(await page.locator('#line').textContent(),/已說定/);await finish();
 for(const n of ['入隊','諸葛亮卡','赴南道','新野南道','曹仁','李典','迎敵'])await no(n);
 await travel('回茅廬外',outside);await travel('回鄉路',road);await check('promised');
 await depart();await travel('入草堂',hall);await check('promised');await travel('回茅廬外',outside);await travel('回鄉路',road);await travel('回汝南','汝南營地');
 const p=await profile();assert.deepEqual(p.rewards,rewards);assert.deepEqual(p.storyEvents.runanSupport,{phase:'heard'});assert.deepEqual(p.storyEvents.xinyeRelief,{phase:'heard'});
 assert.deepEqual(p.unlocks,unlocks);assert.deepEqual(p.chests,{story:{trainingXP:120}});assert.deepEqual(await roster(),baseline);
 assert.equal(await page.evaluate(k=>localStorage.getItem(k),defense),'{"sentinel":"other edition"}');
 assert.equal(await page.evaluate(()=>FiveVFiveGame.worldCurrent()),'徐州');assert.deepEqual(bad,[]);
 await context.close();console.log('PASS '+(offline?'完全斷網／諸葛亮未收藏':'真首頁390×844 舊10-1、不足前置拒絕／諸葛亮舊收藏+已上陣不變')+' 一訪不在、二訪留圖需另看、兩趟真回、三訪自入草堂再聽末句；中途退出／重載、可重訪，無圖道具、戰、獎、10-3或新招募');
}
(async()=>{let b;try{verifyPack();b=await playwright.chromium.launch(bin?{executablePath:bin,args:['--no-sandbox']}:{channel:'msedge'});await run(b,false);await run(b,true);}finally{await b?.close();server.close();}})().catch(e=>{console.error(e);process.exitCode=1;});
