'use strict';
// Run after the production build: BROWSER_EXECUTABLE=/path/to/chromium node scripts/test-swallow-chaisang-supply-browser.cjs
// Uses the existing serve.cjs (PREVIEW_ROOT defaults to dist), two new touch contexts, and an isolated synthetic old save.
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),os=require('node:os');
let pw;try{pw=require('playwright');}catch{const user=path.join(os.homedir(),'.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright');pw=require(fs.existsSync(user)?user:'/opt/codex/runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright');}
const port=process.env.PORT||'43146';process.env.PORT=port;
const server=require('./serve.cjs'),url='http://127.0.0.1:'+port+'/swallow/';
const keys={main:'sgk-swallow-interface-preview-v1',town:'sgk-swallow-xuzhou-story-v1',party:'sgk-swallow-party-v1',peach:'sgk-swallow-taoyuan-dialogue-v1',defense:'three-kingdoms-interface-preview-v1'};
const camp='柴桑江營',bridge='長坂橋頭',water='赤壁水寨';
async function run(browser,offline){
 const ctx=await browser.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true,serviceWorkers:offline?'allow':'block'});
 try{
  const page=await ctx.newPage(),errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  const point=n=>page.locator('#hotspots [data-name="'+n+'"]');
  const choice=n=>page.locator('#menu[open] #menuButtons').getByRole('button',{name:n,exact:true});
  const pick=n=>choice(n).tap();
  const stage=n=>page.locator('#place').getByText(n,{exact:true}).waitFor();
  async function finishTalk(){
   for(let i=0;i<8;i++){
    if(!await page.evaluate(k=>!!JSON.parse(localStorage.getItem(k)||'{}').active,keys.town))return;
    if(await page.locator('#dialogue').isHidden()&&await page.locator('#resume').isVisible())await page.locator('#resume').tap();
    await page.locator('#nextLine').tap();
   }
   throw Error('NPC dialogue did not finish');
  }
  async function enterGame(){
   await page.goto(url+'index.html');await page.locator('[data-page="journey"]').first().tap();await page.locator('#depart').tap();
   await stage(camp);await page.waitForFunction(()=>window.ChaisangCouncilUI?.completed()===true);
  }
  const snapshot=()=>page.evaluate(k=>({party:FiveVFiveGame.read(),profile:JSON.parse(localStorage.getItem(k.main)),defense:localStorage.getItem(k.defense)}),keys);
  const assertNoReceipt=s=>assert.equal(s.party.chaisangMedicalUsed,undefined);
  const leaveForWater=async()=>{await point('赴水寨').tap();await pick('確認赴赤壁水寨');await stage(water);await point('黃蓋').waitFor();};
  await page.goto(url+'index.html');
  if(offline){
   await page.waitForFunction(()=>!!navigator.serviceWorker.controller,null,{timeout:65000});
   await ctx.setOffline(true);assert.equal(await page.evaluate(()=>navigator.onLine),false);
  }
  await page.evaluate(({k,camp})=>{
   // Same pre-12-1 chain as the chapter browser test. Seed the old cleared camp without the new receipt.
   const won=(id,more)=>({wonRun:id,last:{runId:id,outcome:'victory'},...more});
   const names=['劉備','關羽','張飛'];
   localStorage.setItem(k.main,JSON.stringify({version:1,mode:'story',storyFaction:'蜀',tutorial:{status:'skipped'},teams:{},unlocks:{story:{heroes:[...names,'諸葛亮'],letters:[]},battle:{heroes:[],letters:[]}},rewards:{wallet:{coins:43210,diamonds:32},history:[{unique:'legacy'}]},chests:{story:{trainingXP:120}},storyEvents:{
    dongCoalition:{ordered:true,registered:true,introduced:true,briefed:true,completed:true},
    dongRelief:{ordered:true,briefed:true,won:true,wonRun:'old-42',handedOver:true,completed:true},
    dongSishui:{ordered:true,briefed:true,challenged:true,wonRun:'old-43',checked:true,reported:true},
    dongHulao:won('old-44',{ordered:true,briefed:true,challenged:true,checked:true,reported:true}),dongFinale:{phase:'departed'},
    northLetter:{phase:'routed'},northEscort:{wonRun:'old-52',checked:true,reported:true},pingyuanFarewell:{phase:'heard'},xuzhouRelief:{phase:'listed'},
    xuzhouEvacuation:won('old-62',{handed:true,placed:true,scouted:true,checked:true}),xuzhouSeal:{phase:'news'},xiaopeiStay:{phase:'routed'},
    xiapiWatergate:won('old-72',{lantern:true,prepared:true,checked:true}),xiapiHandover:{phase:'closed'},xuduPlum:{phase:'routed'},xuduPassage:{phase:'warned'},
    xuzhouSplit:won('old-83',{arrived:true,briefed:true,routed:true}),guchengLead:{phase:'warned'},guchengDrums:won('old-92',{clerk:true,guanSeen:true,drums:3,zhangSeen:true,reunited:true,listed:true}),
    runanSupport:{phase:'heard'},xinyeRelief:{phase:'heard'},longzhongVisits:{phase:'promised'},
    xinyeRetreat:won('old-103',{arrived:true,briefed:true,prepared:true,escorted:true,reported:true}),fanchengEvacuation:{phase:'missing'},
    changbanRescue:won('old-112',{arrived:true,scattered:true,detour:true,fence:true,checked:true,reached:true,childDelivered:true}),changbanRollCall:{phase:'heard'},
    chaisangCouncil:{phase:'ready'}
   }}));
   localStorage.setItem(k.town,JSON.stringify({scene:camp,flags:{introduced:true,accepted:true,oldQuest:true},history:[]}));
   localStorage.setItem(k.peach,JSON.stringify({party:['關羽','張飛']}));
   localStorage.setItem(k.defense,JSON.stringify({sentinel:'other edition'}));
   localStorage.setItem(k.party,JSON.stringify({version:1,scene:'陳留',world:{current:'徐州'},progress:{routeKnown:true},coins:43210,villageCoinsReceived:43210,items:{protectionSmoke:2,revivalPill:3},party:names.map(name=>({name,hp:150,max:150,attack:80,speed:10,xp:0})),officers:Object.fromEntries([...names,'諸葛亮'].map(name=>[name,{level:8,stars:1,xp:0}])),reserves:{諸葛亮:{name:'諸葛亮',hp:150,max:150,attack:80,speed:10,xp:0}},support:{strategist:'諸葛亮'},battle:null,formation:'free',formationOrder:[0,1,2]}));
  },{k:keys,camp});
  await enterGame();
  await page.locator('#backdrop').evaluate(i=>i.decode());
  const fixture=injure=>page.evaluate(({key,injure})=>{
   const s=FiveVFiveGame.read();
   for(const u of FiveVFiveGame.supplyUnits(s))u.hp=u.max;
   s.sp=s.spMax;
   if(injure){s.party[0].hp=Math.max(1,Math.floor(s.party[0].max/3));s.party[1].hp=s.party[1].max-1;s.party[2].hp=0;s.reserves['諸葛亮'].hp=Math.max(1,Math.floor(s.reserves['諸葛亮'].max/2));s.sp=Math.floor(s.spMax/2);}
   localStorage.setItem(key,JSON.stringify(s));
  },{key:keys.party,injure});
  // At full HP + full SP the military NPC is still visible, but offers dialogue, not a claim.
  await fixture(false);const full=await snapshot();assertNoReceipt(full);
  await point('軍需').tap();await page.locator('#line').filter({hasText:/現在不必補.*留著/}).waitFor();assert.equal(await choice('領用江營醫糧').count(),0);await finishTalk();
  assert.deepEqual(await snapshot(),full);
  // Only one injury setup; don't change the fixture after deferring, claiming, or reloading.
  await fixture(true);const injured=await snapshot();assertNoReceipt(injured);
  await point('軍需').tap();assert.match(await page.locator('#menuText').textContent(),/25%生命.*20%.*不復活/);await pick('先留著');
  assert.deepEqual(await snapshot(),injured);
  await point('回橋頭').tap();await stage(bridge);await point('赴柴桑').tap();await pick('確認赴柴桑江營');await stage(camp);
  await leaveForWater();await point('回柴桑').tap();await stage(camp);
  const before=await snapshot();assert.deepEqual(before.party,injured.party);assertNoReceipt(before);
  const expected=structuredClone(before),sp=Math.min(expected.party.spMax-expected.party.sp,Math.max(1,Math.floor(expected.party.spMax*.20)));
  const units=[...expected.party.party],present=new Set(units.map(u=>u.name));for(const role of ['strategist','quartermaster']){const u=expected.party.reserves?.[expected.party.support?.[role]];if(u&&!present.has(u.name)){units.push(u);present.add(u.name);}}
  let total=0;for(const u of units){if(u.hp<=0)continue;const gain=Math.min(u.max-u.hp,Math.max(1,Math.floor(u.max*.25)));u.hp+=gain;total+=gain;}
  expected.party.sp+=sp;expected.party.chaisangMedicalUsed=true;assert(total>0&&sp>0);
  await point('軍需').tap();await pick('領用江營醫糧');
  await page.waitForFunction(({key})=>JSON.parse(localStorage.getItem(key)).chaisangMedicalUsed===true,{key:keys.party});
  assert.match(await page.locator('#menuText').textContent(),new RegExp(total+' 生命、'+sp+' 計策值'));
  if(await choice('關閉').isVisible())await pick('關閉');
  assert.deepEqual(await snapshot(),expected);
  await page.reload();await stage(camp);
  if(offline)assert.equal(await page.evaluate(()=>navigator.onLine),false);
  await point('軍需').tap();await page.locator('#line').filter({hasText:/這份醫糧已領過/}).waitFor();assert.equal(await choice('領用江營醫糧').count(),0);await finishTalk();
  assert.deepEqual(await snapshot(),expected);
  await leaveForWater();assert.deepEqual(await snapshot(),expected);
  assert.deepEqual(errors,[]);
  console.log('PASS '+(offline?'真實 SW／已斷網':'連線')+' 390×844 觸控：軍需要求、滿值不扣、延後、往返水寨、同一存檔止重領，精確生命及計策、正式存檔其餘資料不動。');
 }finally{await ctx.close();}
}
(async()=>{try{const bin=process.env.BROWSER_EXECUTABLE,b=await pw.chromium.launch(bin?{executablePath:bin,args:['--no-sandbox']}:{channel:'msedge'});try{for(const offline of [false,true])await run(b,offline);}finally{await b.close();}}finally{server.close();}})().catch(e=>{console.error(e);process.exitCode=1;});
