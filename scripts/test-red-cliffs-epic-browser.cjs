'use strict';
const assert=require('assert/strict'),fs=require('fs'),path=require('path'),os=require('os');
const {chromium}=require(path.join(os.homedir(),'.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright'));
const D=require('../variants/five-v-five/赤壁經典資料.js');
process.env.PORT='43163';const server=require('./serve.cjs'),base='http://127.0.0.1:43163/';
const key='sgk-swallow-interface-preview-v1',city='sgk-swallow-xuzhou-story-v1',party='sgk-swallow-party-v1';
const dir=path.resolve('.red-cliffs-verification');fs.mkdirSync(dir,{recursive:true});
function fixture(){
 const victory={arrived:true,briefed:true,prepared:true,wonRun:'prior',last:{runId:'prior',outcome:'victory'},checked:true,reported:true};
 const storyEvents={dongCoalition:{ordered:true,registered:true,introduced:true,briefed:true,completed:true},dongRelief:{ordered:true,briefed:true,won:true,wonRun:'prior',handedOver:true,completed:true},dongSishui:{...victory,ordered:true,challenged:true},dongHulao:{...victory,ordered:true,challenged:true},dongFinale:{phase:'departed'},northLetter:{phase:'routed'},northEscort:victory,pingyuanFarewell:{phase:'heard'},xuzhouRelief:{phase:'listed'},xuzhouEvacuation:{...victory,handed:true,placed:true,scouted:true},xuzhouSeal:{phase:'news'},xiaopeiStay:{phase:'routed'},xiapiWatergate:{...victory,lantern:true},xiapiHandover:{phase:'closed'},xuduPlum:{phase:'routed'},xuduPassage:{phase:'warned'},xuzhouSplit:{...victory,routed:true},guchengLead:{phase:'warned'},guchengDrums:{...victory,clerk:true,guanSeen:true,zhangSeen:true,drums:3,reunited:true,listed:true},runanSupport:{phase:'heard'},xinyeRelief:{phase:'heard'},longzhongVisits:{phase:'promised'},xinyeRetreat:{...victory,escorted:true},fanchengEvacuation:{phase:'missing'},changbanRescue:{...victory,scattered:true,detour:true,fence:true,reached:true,childDelivered:true},changbanRollCall:{phase:'heard'},chaisangCouncil:{phase:'ready'}};
 return {version:1,mode:'story',storyFaction:'蜀',tutorial:{status:'skipped'},teams:{},unlocks:{story:{heroes:['劉備','關羽','張飛'],letters:[]},battle:{heroes:[],letters:[]}},storyEvents,rewards:{wallet:{coins:43210,diamonds:32},history:[{unique:'old-achievement'}]},chests:{story:{trainingXP:120}}};
}
async function run(browser,edition,real=false,offline=false){
 const context=await browser.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true,serviceWorkers:offline?'allow':'block'}),page=await context.newPage();page.setDefaultTimeout(12000);
 const errors=[];page.on('pageerror',e=>errors.push(e.message));page.on('response',r=>{if(r.status()>=400&&!r.url().endsWith('favicon.ico'))errors.push(r.status()+' '+r.url());});
 const prefix=real?'swallow/':edition==='swallow'?'swallow/guide/':'guide/';
 await page.goto(base+(real?'swallow/index.html':'app-icon.svg'));
 if(offline){await page.waitForFunction(()=>!!navigator.serviceWorker.controller,null,{timeout:65000});await context.setOffline(true);}
 await page.evaluate(({key,city,party,p})=>{
  localStorage.setItem(key,JSON.stringify(p));localStorage.setItem(city,JSON.stringify({scene:'柴桑江營',flags:{introduced:true,accepted:true,oldQuest:true},history:[]}));
  localStorage.setItem('three-kingdoms-interface-preview-v1','{"sentinel":"defense"}');localStorage.setItem('sgk-swallow-taoyuan-dialogue-v1',JSON.stringify({party:['關羽','張飛']}));
  const names=['劉備','關羽','張飛','糜竺'];localStorage.setItem(party,JSON.stringify({version:1,scene:'陳留',world:{current:'徐州'},progress:{routeKnown:true},coins:43210,villageCoinsReceived:43210,items:{protectionSmoke:2,revivalPill:3},party:names.map(name=>({name,hp:150,max:150,attack:80,speed:10,xp:0})),officers:Object.fromEntries(names.map(name=>[name,{level:8,stars:1,xp:0}])),battle:null,formation:'free',formationOrder:names.map((_,i)=>i)}));
 },{key,city,party,p:fixture()});
 const before=await page.evaluate(()=>Object.fromEntries(Object.entries(localStorage).filter(([k])=>!k.startsWith('sgk-guide-'))));errors.length=0;
 const point=n=>page.locator('#hotspots [data-name="'+n+'"]');
 const click=async n=>{try{
  if(await page.evaluate(()=>document.body.dataset.redCliffsPortrait==='true')){
   const v=await page.evaluate(()=>{const m=document.querySelector('.map').getBoundingClientRect(),ps=[...document.querySelectorAll('#hotspots [data-name]')].map(e=>({name:e.dataset.name,r:e.getBoundingClientRect()})),overlap=[];for(let i=0;i<ps.length;i++)for(let j=i+1;j<ps.length;j++)if(Math.min(ps[i].r.right,ps[j].r.right)-Math.max(ps[i].r.left,ps[j].r.left)>2&&Math.min(ps[i].r.bottom,ps[j].r.bottom)-Math.max(ps[i].r.top,ps[j].r.top)>2)overlap.push([ps[i].name,ps[j].name]);return {ratio:m.width/m.height,wide:document.documentElement.scrollWidth>innerWidth+1,overlap};});
   assert(Math.abs(v.ratio-2/3)<.01);assert.equal(v.wide,false);assert.deepEqual(v.overlap,[],'portrait cards overlap');
  }
await point(n).scrollIntoViewIfNeeded();await point(n).tap();}catch(e){await page.screenshot({path:path.join(dir,'failure.png'),fullPage:true});console.error(n,await page.evaluate(()=>[...document.querySelectorAll('.stage,.map,#hotspots button')].map(x=>({name:x.dataset.name||x.className,rect:x.getBoundingClientRect().toJSON(),scroll:x.scrollLeft,width:x.scrollWidth}))));throw e;}};
 const place=()=>page.locator('#place').innerText();
 const finish=async()=>{for(let i=0;i<12;i++){if(await page.locator('#dialogue').isHidden())return;await page.locator('#nextLine').tap();}throw Error('stuck dialogue');};
 const menu=n=>page.locator('#menu[open] button').getByText(n,{exact:true});
 if(real){await page.goto(base+'swallow/index.html');await page.locator('[data-page="journey"]').first().tap();await page.locator('#depart').tap();await point('議盟廳').waitFor();await click('議盟廳');}
 else await page.goto(base+prefix+encodeURI('赤壁經典互動模擬.html'));
 for(let i=0;i<D.steps.length;i++){
  const step=D.steps[i];
  // Travel only by visible exit cards; repeated locations really return to the hall/pier.
  while(await place()!==step[1]){
   const at=await place();const routes={
    [D.hall]:{[D.fleet]:'前往江岸'},[D.fleet]:{[D.dock]:'借箭船埠',[D.hall]:'離開',[D.altar]:'七星壇',[D.fire]:'火攻觀江臺'},
    [D.dock]:{[D.boat]:'登草船',[D.hall]:'議盟廳'},[D.boat]:{[D.dock]:'離開'},[D.altar]:{[D.fire]:'火攻觀江臺'}};
   const label=routes[at]?.[step[1]];assert(label,at+' → '+step[1]);await click(label);
  }
  await click(step[2]);
  if(i===3||i===10){await page.locator('#nextLine').tap();await page.reload();await page.locator('#nextLine').waitFor();}
  await finish();assert.equal(await page.evaluate(()=>RedCliffsEpicData.index(RedCliffsEpic.progress())),i+1);
  if([1,4,13].includes(i)){await page.locator('#backdrop').evaluate(i=>i.decode());await page.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))));await page.screenshot({path:path.join(dir,(real?'game':edition)+'-step-'+i+'.png'),fullPage:true});}
 }
 await click('接應水寨');await click('黃蓋');await finish();await click('周瑜');await finish();await click('迎敵');await menu('開始作戰').tap();
 if(real){
  await page.waitForURL('**/battle.html?campaign=1');await page.waitForFunction(()=>!!window.FiveVFiveGame?.read().battle?.redCliffsEscort);
  const result=await page.evaluate(()=>{const g=FiveVFiveGame;g.setMode('auto');let n=0;while(!g.read().battle.outcome&&n++<2000)g.step();return g.read().battle;});assert.equal(result.outcome,'victory');
  await page.reload();await page.locator('#returnBattle').tap();await page.waitForURL(u=>decodeURI(u.pathname).endsWith('/徐州劇情.html'));
 }else{
  await menu('模擬撤退').tap();assert.equal(await place(),'柴桑江營');await click('接應水寨');assert.equal(await page.evaluate(()=>RedCliffsEpicData.index(RedCliffsEpic.progress())),14);
  await click('迎敵');await menu('開始作戰').tap();await menu('模擬勝利').tap();
 }
 await click('清點舟');await finish();await click('魯肅');await finish();
 assert.equal(await page.evaluate(()=>RedCliffsEscortUI.completed()),true);
 await page.reload();assert.equal(await page.evaluate(()=>RedCliffsEscortUI.completed()),true);
 await page.locator('#backdrop').evaluate(i=>i.decode());await page.screenshot({path:path.join(dir,(real?'game':edition)+'-after.png'),fullPage:true});
 if(!real){await click('華容道');await page.waitForURL('**/'+encodeURI('華容經典互動模擬.html'));await page.locator('#place').getByText('赤壁水寨',{exact:true}).waitFor();await page.locator('#hotspots [data-name="赴華容"]').click();await page.getByRole('button',{name:'確認赴華容道',exact:true}).click();await page.locator('#hotspots [data-name="軍議帳"]').waitFor();const probe=await context.newPage();await probe.goto(base+'app-icon.svg');const after=await probe.evaluate(()=>Object.fromEntries(Object.entries(localStorage).filter(([k])=>!k.startsWith('sgk-guide-'))));assert.deepEqual(after,before,'simulation changed formal storage');await probe.close();}
 else{const after=await page.evaluate(k=>JSON.parse(localStorage.getItem(k)),key);assert.deepEqual(after.rewards.history,fixture().rewards.history);assert.deepEqual(after.chests,fixture().chests);assert.equal(after.storyEvents.redCliffsEpic.receipts.length,14);}
 assert.deepEqual(errors,[]);console.log('PASS '+(offline?'fully offline ':'')+(real?'native game victory':edition+' isolated trial')+' mobile: 14 actions, real exits, reload, settlement, preservation');await context.close();
}
(async()=>{const browser=await chromium.launch({channel:'msedge'});try{await run(browser,'swallow');await run(browser,'defense');await run(browser,'swallow',true);await run(browser,'swallow',true,true);}finally{await browser.close();server.close();}})().catch(e=>{console.error(e);process.exitCode=1;server.close();});
