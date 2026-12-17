'use strict';
const assert=require('node:assert/strict'),crypto=require('node:crypto'),fs=require('node:fs'),path=require('node:path'),os=require('node:os');
let playwright;try{playwright=require('playwright');}catch{const user=path.join(os.homedir(),'.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright');playwright=require(fs.existsSync(user)?user:'/opt/codex/runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright');}
const PORT=process.env.PORT||'43293';process.env.PORT=PORT;
const server=require('./serve.cjs');
const main='sgk-swallow-interface-preview-v1',city='sgk-swallow-xuzhou-story-v1',party='sgk-swallow-party-v1',peach='sgk-swallow-taoyuan-dialogue-v1',defense='three-kingdoms-interface-preview-v1';
const prefix='http://127.0.0.1:'+PORT+'/swallow/';
const bin=process.env.BROWSER_EXECUTABLE;
const hash=b=>crypto.createHash('sha256').update(b).digest('hex');
function verifyPack(){
 const dist=path.resolve(__dirname,'../dist'),game=path.join(dist,'swallow'),source=path.join(__dirname,'handbook-world-scenes');
 const assets=JSON.parse(fs.readFileSync(path.join(game,'offline-manifest.json'))).assets;
 const scenes={'白帝夜燈-v1.webp':'baidi-evening-hall.webp','白帝夜燈劇情.js':null};
 for(const [name,src] of Object.entries(scenes)){
  const data=fs.readFileSync(path.join(game,name)),entry=assets.find(a=>a.file===name);
  assert.equal(entry.bytes,data.length);assert.equal(entry.hash,hash(data));if(src)assert.equal(entry.hash,hash(fs.readFileSync(path.join(source,src))));
 }
 assert.equal(assets.find(a=>a.file==='白帝夜燈-v1.webp').hash,'57c0de5f99c18921cd3ea70adf0caf0f78734dd8573a778ea0fc5b325328d581');
 const defense=JSON.parse(fs.readFileSync(path.join(dist,'offline-manifest.json'))).assets;
 assert(defense.every(a=>!Object.hasOwn(scenes,a.file)));
}
async function run(browser,offline,branch){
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
 const progress=async()=> ((await profile()).storyEvents.baidiTestament||{});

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
   const names=change.size===5?['劉備','關羽','張飛','糜竺','糜芳']:change.size===4?['劉備','關羽','張飛','糜竺']:['劉備','關羽','張飛'];
   localStorage.setItem(party,JSON.stringify({version:1,scene:'陳留',world:{current:'徐州'},progress:{routeKnown:true},coins:43210,villageCoinsReceived:43210,items:{protectionSmoke:2,revivalPill:3},party:names.map(name=>({name,hp:150,max:150,attack:80,speed:10,xp:0})),officers:Object.fromEntries(names.map(name=>[name,{level:16,stars:1,xp:0}])),battle:null,formation:'free',formationOrder:names.map((_,i)=>i)}));
  },{main,city,party,peach,defense,coal,relief,sishui,hulao,rewards,change});

 };
 const water={lantern:true,prepared:true,checked:true,wonRun:'prior-watergate',last:{runId:'prior-watergate',outcome:'victory'}};
 const split={arrived:true,briefed:true,wonRun:'prior-split',last:{runId:'prior-split',outcome:'victory'},routed:true};
 const drums={clerk:true,guanSeen:true,drums:3,wonRun:'prior-drums',last:{runId:'prior-drums',outcome:'victory'},zhangSeen:true,reunited:true,listed:true};
 const road='新野鄉路',xinyeFront='新野南道',rally='南道外・收隊處';
 const flags={xiapiWatergate:water,xiapiHandover:{phase:'closed'},xuduPlum:{phase:'routed'},xuduPassage:{phase:'warned'},xuzhouSplit:split,guchengLead:{phase:'warned'},guchengDrums:drums,runanSupport:{phase:'heard'},xinyeRelief:{phase:'heard'},longzhongVisits:{phase:'promised'}};
 const travel=async (label,dest)=>{await speak(label);await stage(dest);};
 const asset=async image=>{const el=page.locator('#backdrop');assert.equal(await el.getAttribute('src'),image);await el.evaluate(i=>i.decode());};
 const enter=async expected=>{await go('index.html');await page.locator('[data-page="journey"]').first().tap();await page.locator('#depart').tap();await stage(expected);await page.waitForFunction(()=>!!window.FiveVFiveGame&&!!window.ChengduAccessionUI);};
 const shot=async name=>{if(!offline&&process.env.DONG_184_DIR)await page.screenshot({path:path.join(process.env.DONG_184_DIR,name)});};
 const no=async label=>assert.equal(await point(label).count(),0,label);
 const dismiss=async()=>{if(await menu('關閉').count())await pick('關閉');};











 const jiameng='葭萌關道',mountain='雒城山徑';
 const consent={arrived:true,briefed:true,terms:true,prepared:true,wonRun:'old-133',last:{runId:'old-133',outcome:'victory'},huangAgreed:true,weiAgreed:true,closed:true};
 const prior={...flags,xinyeRetreat:{arrived:true,briefed:true,prepared:true,wonRun:'old-103',last:{runId:'old-103',outcome:'victory'},escorted:true,reported:true},fanchengEvacuation:{phase:'missing'},changbanRescue:{arrived:true,scattered:true,detour:true,fence:true,checked:true,wonRun:'old-112',last:{runId:'old-112',outcome:'victory'},reached:true,childDelivered:true},changbanRollCall:{phase:'heard'},chaisangCouncil:{phase:'ready'},redCliffsEscort:{arrived:true,briefed:true,prepared:true,wonRun:'old-122',last:{runId:'old-122',outcome:'victory'},checked:true,reported:true},huarongRelief:{phase:'closed'},jianglingCouncil:{phase:'filed',readReplies:{武陵:true,長沙:true,桂陽:true,零陵:true}},southernValley:{arrived:true,briefed:true,noticeArranged:true,noticeDelivered:true,guardChecked:true,wonRun:'old-132',last:{runId:'old-132',outcome:'victory'},grainReturned:true,ferryLedgerRecorded:true,reported:true}};

 const ready={...prior,changshaNegotiation:consent,guiyangSettlement:{phase:'filed'}};

 const sealed={...ready,jiangkouAlliance:{phase:'sealed'}}, closed={...ready,jiangkouAlliance:{phase:'recorded'}};

 const pre={...closed,fuchengGarrison:{phase:'accepted'}};

 const supplyWin={arrived:true,briefed:true,warned:true,guardChecked:true,wonRun:'old-142',last:{runId:'old-142',outcome:'victory'},folkChecked:true,crossingReported:true};
 const storyEvents={...pre,jiamengRelief:{...supplyWin,closed:true}};
 const tent='雒城軍帳',front='成都城郊',run='old-143',eastRun='old-151',size=offline?5:4;
 const confirmed={arrived:true,briefed:true,guardChecked:true,wonRun:run,last:{runId:run,outcome:'victory'},medicBriefed:true,fate:'recovering',fateRun:run,route:'rescue',treatedRun:run};
 const conference={arrived:true,briefed:true,ordered:true,northSent:true,eastSent:true,closed:true};
 const east={arrived:true,frontEntered:true,briefed:true,warned:true,prepared:true,wonRun:eastRun,last:{runId:eastRun,outcome:'victory'},released:true,assured:true,agreed:true,reported:true};
 const north={arrived:true,briefed:true,heard:true,signed:true,horsesLogged:true,agreed:true,northReport:true};
 const seal={arrived:true,heard:true,briefed:true,marketMarked:true,granaryMarked:true,wonRun:'old-153',last:{runId:'old-153',outcome:'victory'},witnessed:true,sealPlaced:true,closed:true};
 const origin='襄樊外圍',ferry='江口荒渡',yangRun='old-161',dingRun='old-162',waterRun='old-163',xiangRun='old-171';
 const freight={arrived:true,heard:true,scouted:true,wonRun:yangRun,last:{runId:yangRun,outcome:'victory'},convoyChecked:true,lampChecked:true,closed:true};
 const record={arrived:true,observed:true,briefed:true,leftOrder:true,rightOrder:true,wonRun:dingRun,last:{runId:dingRun,outcome:'victory'},leftReport:dingRun,rightReport:dingRun,deathReport:dingRun,casualty:{name:'夏侯淵',status:'deadConfirmed',runId:dingRun},closed:dingRun};
 const hanshui={arrived:true,heard:true,ordered:true,frontChecked:true,storesChecked:true,wonRun:waterRun,last:{runId:waterRun,outcome:'victory'},withdrawalReport:waterRun,jingzhouLetter:waterRun};
 const xiangfan={arrived:true,heard:true,instructed:true,cityLetter:true,ferryLetter:true,wonRun:xiangRun,last:{runId:xiangRun,outcome:'victory'},routeReport:xiangRun,jingzhouReport:xiangRun};
 const old={...storyEvents,luochengSignal:confirmed,luochengConference:conference,bajunParley:east,machaoLetter:north,chengduSeal:seal,yangpingFreight:freight,dingjunOrders:record,hanshuiCamp:hanshui};
 const deploy=async(change={},scene=origin)=>{
  await seed({scene,size,storyEvents:{...old,xiangfanLetters:xiangfan,...change}});
  await page.evaluate(({k,name,style})=>{const q=JSON.parse(localStorage.getItem(k));q.playerOfficer={version:1,id:'case-172',name,style,rank:0,level:1,rebirth:0,fragments:0,xp:0,points:{str:0,int:0,lead:0,body:0,agi:0,charm:0}};localStorage.setItem(k,JSON.stringify(q));},{k:main,name:offline?'青蘭':'長明',style:offline?'謀':'武'});
  await enter(scene===ferry?'徐州城':scene);
 };
 const toFerry=async()=>{await speak('赴荒渡');await pick('確認赴荒渡');await stage(ferry);};
 const field='麥城外・夜渡',altar='成都郊壇';
 const done=()=>page.evaluate(()=>ChengduAccessionUI.completed());
 const names=['關羽','關平','周倉'],map=a=>Object.fromEntries(names.map((n,i)=>[n,a[i]]));
 const entries=Object.fromEntries(names.map(n=>[n,{state:'待查',match:'未合',checked:true}]));
 const liaison={arrived:true,ferrymanHeard:true,listAsked:true,entries,closed:'ferry-liaison-readback-v1'};
 const runId='old-173';
 const carry=branch==='loss'?{path:'loss',jingzhou:'loss',fates:map(['dead','dead','dead']),sources:map(['rear-guan-fall','rear-ping-fall','rear-zhou-fall'])}
  :branch==='captives'?{path:'prison',jingzhou:'captives',fates:map(['captured','captured','rescued']),sources:map(['post-guan-witness','post-ping-witness','post-zhou-return'])}
  :{path:'river',jingzhou:'rescue',fates:map(['rescued','captured','rescued']),sources:map(['river-guan-medical','river-ping-prison-list','river-zhou-medical'])};
 const route={arrived:true,ferrymanHeard:true,liaisonHeard:true,reported:true,wonRun:runId,last:{runId,outcome:'victory'},closed:{runId,...carry}};
 const toField=async()=>{await speak('赴麥城外');await pick('確認赴麥城外');await stage(field);};
 const toAltar=async()=>{await speak('赴成都郊壇');await pick('確認赴郊壇');await stage(altar);};
 const forest='夷陵山林',hall='白帝城・託孤',ticket='old-182',robe=offline?'keep':'change',yilingRun='old-183';
 const ceremony={status:'ceremonyRecorded',runId,jingzhou:carry.jingzhou};
 const watch={
  runId,jingzhou:carry.jingzhou,heard:true,briefed:true,route:robe,ticket,closed:ticket,
  ...(offline?{watchFirst:ticket,watchSecond:ticket,result:{subject:'張飛',status:'deadConfirmed',expedition:'otherAppointment',ticket}}:{aliveSeen:ticket,medicalNote:ticket,result:{subject:'張飛',status:'rescued',expedition:'convalescing',ticket}})
 };
 const recovered=branch==='loss'?[]:branch==='captives'?['關羽','關平']:['關平'];
 const yiling={caseRun:runId,branch,watchTicket:ticket,watchStatus:watch.result.status,heard:true,ordered:true,trailChecked:true,wonRun:yilingRun,last:{runId:yilingRun,outcome:'victory'},
  retreatTaken:yilingRun,rearCount:yilingRun,branchReport:yilingRun,closed:yilingRun,...(recovered.length?{recovered:Object.fromEntries(recovered.map(n=>[n,yilingRun]))}:{lossChecked:yilingRun})};
 const goForest=async(change={},scene=forest)=>{
  await seed({scene,size,storyEvents:{...old,xiangfanLetters:xiangfan,jiangkouRollCall:liaison,maichengRoutes:route,chengduAccession:ceremony,langzhongWatch:watch,yilingRetreat:yiling,...change}});
  await enter(scene===hall?'徐州城':scene);
 };
 const depart=async()=>{await speak('赴白帝');await pick('確認赴白帝');await stage(hall);};
 const final=()=>page.evaluate(()=>BaidiTestamentUI.result());
 const army=()=>page.evaluate(()=>FiveVFiveGame.read());
 await go('index.html');if(offline){await page.waitForFunction(()=>!!navigator.serviceWorker.controller,null,{timeout:65000});await context.setOffline(true);}
 await goForest({yilingRetreat:{...yiling,caseRun:'wrong-maicheng'}},'閬中東征營');await no('赴白帝');
 await goForest({},hall);await no('醫官');
 await goForest({yilingRetreat:{...yiling,closed:undefined}});await no('赴白帝');
 await speak('參軍');await page.locator('#nextLine').tap();await page.reload();await stage(forest);await no('赴白帝');await finish();await dismiss();
 const before=await profile(),beforeArmy=await army();
 await speak('赴白帝');await pick('稍後再去');await stage(forest);assert.deepEqual(await progress(),{});
 await depart();await asset('白帝夜燈-v1.webp');await no('劉備');await no('核遺命');
 await speak('醫官');await page.locator('#nextLine').tap();await page.reload();await stage(hall);await no('劉備');await finish();assert.equal((await progress()).careHeard,yilingRun);assert.equal((await progress()).mandateSpoken,undefined);
 await speak('劉備');await finish();assert.equal((await progress()).mandateSpoken,yilingRun);assert.equal((await progress()).mandateReceived,undefined);await no('核遺命');
 await speak('諸葛亮');await finish();assert.equal((await progress()).mandateReceived,yilingRun);await no('尚書');
 await speak('核遺命');await pick('稍後核封');assert.equal((await progress()).sealChecked,undefined);
 await travel('回夷陵',forest);await depart();await speak('核遺命');await pick('確認核封');await finish();assert.equal((await progress()).sealChecked,yilingRun);
 assert.equal((await progress()).succession,undefined);assert.equal(await final(),null);
 await speak('尚書');await page.locator('#nextLine').tap();assert.match(await page.locator('#line').textContent(),/交由劉禪承統/);
 await page.reload();await stage(hall);assert.equal(await final(),null);assert.equal((await progress()).succession,undefined);await finish();await dismiss();
 assert.deepEqual(await final(),{caseRun:runId,yilingRun,branch,succession:'劉禪'});
 for(const n of ['赴尚書臺','去成都','入白帝城','劉備','迎敵','領詔'])await no(n);
 await shot('白帝夜燈-承統末句後手機驗證.png');await travel('回夷陵',forest);await depart();await speak('看禮簿');await finish();
 const after=await profile();assert.deepEqual(after,{...before,storyEvents:{...before.storyEvents,baidiTestament:await progress()}});
 assert.deepEqual(await army(),beforeArmy);assert.deepEqual(bad,[]);assert.equal(await page.evaluate(k=>localStorage.getItem(k),defense),'{"sentinel":"other edition"}');
 console.log('PASS '+branch+' 真390×844 '+(offline?'全斷網':'線上')+'，真夷陵末句、病居可往返、照護/領命/核封/承統分記，不寫人物生死／隊物、不開19-1。');await context.close();
}
(async()=>{try{verifyPack();for(const [offline,branch] of [[false,'rescue'],[true,'loss']]){const b=await playwright.chromium.launch(bin?{executablePath:bin,args:['--no-sandbox']}:{channel:'msedge'});try{await run(b,offline,branch);}finally{await b.close();}}}finally{server.close();}})().catch(e=>{console.error(e);process.exitCode=1;});
