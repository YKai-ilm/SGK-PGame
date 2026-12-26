'use strict';
const assert=require('assert/strict'),D=require('../variants/five-v-five/漢中經典資料.js'),seed=require('./hanzhong-episode/browser-fixture.cjs'),{chromium}=require(process.env.USERPROFILE+'/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright');
process.env.PORT='42966';const server=process.env.SGK_TEST_ORIGIN?null:require('./serve.cjs'),origin=process.env.SGK_TEST_ORIGIN||'http://127.0.0.1:42966';
(async()=>{let browser;try{browser=await chromium.launch({channel:'msedge',headless:true});for(const edition of (process.env.HANZHONG_EDITION?[process.env.HANZHONG_EDITION]:['swallow','defense','game'])){
 const offline=edition==='game'&&process.env.HANZHONG_OFFLINE==='1',width=+(process.env.HANZHONG_WIDTH||390),ctx=await browser.newContext({viewport:{width,height:844},isMobile:true,hasTouch:true,serviceWorkers:offline?'allow':'block'}),p=await ctx.newPage(),errors=[];p.setDefaultTimeout(14000);p.on('pageerror',e=>errors.push(e.message));p.on('response',r=>{if(r.status()>=400)errors.push(r.status()+' '+decodeURI(r.url()));});await p.addInitScript(offline=>{window.GameAudioShell=true;if(!offline)delete Navigator.prototype.serviceWorker;},offline);
 const point=n=>p.locator('#hotspots [data-name="'+n+'"]'),click=n=>point(n).tap(),pick=n=>p.locator('#menu[open] #menuButtons').getByRole('button',{name:n,exact:true}).tap(),place=()=>p.locator('#place').textContent(),dismiss=async()=>{if(await p.locator('#menu[open] #menuButtons').getByRole('button',{name:'關閉',exact:true}).count())await pick('關閉');};
 async function finish(){for(let i=0;i<20;i++){if(await p.locator('#resume').isVisible())await p.locator('#resume').tap();if(!await p.locator('#dialogue').isVisible())break;await p.locator('#nextLine').tap();}await dismiss();}
 async function travel(label,to){await click(label);assert.equal(await place(),to);await p.locator('#backdrop').evaluate(i=>i.decode());}
 if(edition==='game'){await p.goto(origin+'/swallow/主介面流程預覽.html');if(offline){await p.evaluate(()=>navigator.serviceWorker.ready);await p.waitForFunction(()=>!!navigator.serviceWorker.controller,null,{timeout:65000});await ctx.setOffline(true);}await seed(p);await p.goto(origin+'/swallow/徐州劇情.html');}
 else {await p.goto(origin+(edition==='swallow'?'/swallow':'')+'/guide/漢中經典互動模擬.html');
  await click('赴陽平');await pick('確認赴陽平谷口');assert.equal(await place(),'漢中陽平谷口');
  for(const label of ['軍糧官','斥候']){await click(label);await finish();}
  await click('迎敵');await pick('模擬撤退');assert.equal(await place(),'成都城郊');
  await click('赴陽平');await pick('確認赴陽平谷口');await click('迎敵');await pick('模擬勝利');
  for(const label of ['核後車','核梁燈']){await click(label);await finish();}
  await travel('入關覆核','陽平關關內');await travel('守備署','陽平關守備署');await click('參軍');await p.locator('#nextLine').tap();await p.reload();assert(!await p.evaluate(()=>YangpingFreightUI.completed()));await finish();assert(await p.evaluate(()=>YangpingFreightUI.completed()));await travel('回關內','陽平關關內');await travel('返回關外','漢中陽平谷口');
 }
 const baseline=await p.evaluate(()=>({items:HanzhongClassic.read().storyItems,rewards:HanzhongClassic.read().rewards,old:HanzhongClassic.read().storyEvents.luochengSignal}));
 for(const e of D.episodes){
  async function enter(){await click(e.id==='dingjun'?'上定軍山':'赴漢水');await pick(e.id==='dingjun'?'確認上山':'確認赴蜀營');assert.equal(await place(),e.origin);}
  await enter();
  async function move(to){for(let i=0;i<8&&(await place())!==to;i++){const current=await place(),queue=[[current,[]]],seen=new Set([current]);let route;while(queue.length){const[n,path]=queue.shift();if(n===to){route=path;break;}for(const l of e.scenes.find(s=>s.name===n)?.links||[])if(!seen.has(l[0])){seen.add(l[0]);queue.push([l[0],[...path,l]]);}}assert(route?.length,current+' -> '+to);await travel(route[0][1],route[0][0]);}assert.equal(await place(),to);}
  async function battle(outcome){await move(e.battleScene);await click('迎敵');if(edition!=='game'){await pick(outcome==='victory'?'模擬勝利':'模擬撤退');return;}
   await pick('開始作戰');await p.waitForURL(u=>/\/battle(?:\.html)?$/.test(u.pathname)&&u.searchParams.get('campaign')==='1');await p.waitForFunction(k=>!!FiveVFiveGame.read().battle?.[k],e.progressKey);assert(!await p.evaluate(k=>window[k].won(),e.model));
   if(outcome==='retreat')await p.locator('#retreat').tap();else{const result=await p.evaluate(()=>{const g=FiveVFiveGame;g.setMode('auto');let n=0;while(!g.read().battle.outcome&&n++<5000)g.step();return g.read().battle.outcome;});assert.equal(result,'victory');}
   await p.reload();await p.locator('#returnBattle').tap();await p.waitForURL(u=>/\/徐州劇情(?:\.html)?$/.test(decodeURI(u.pathname)));
  }
  for(let i=0;i<e.steps.length;i++){
   const st=e.steps[i];if(i===e.battleAfter){await battle('retreat');assert.equal(await place(),e.back);assert.equal(await p.evaluate(id=>HanzhongClassic.index(id),e.id),i);await enter();await battle('victory');assert.equal(await place(),e.origin);if(e.id==='dingjun')assert(!await p.evaluate(()=>DingjunOrders.confirmed()));}
   await move(st.scene);await click(st.label);
   if(st.art){await p.locator('#classicStoryArt').waitFor({state:'visible'});await p.locator('#classicStoryArt img').evaluate(i=>i.decode());assert(await p.locator('#classicStoryArt img').evaluate(i=>i.naturalWidth===1024&&i.naturalHeight===1536));await p.screenshot({path:'.hanzhong-'+edition+'-'+e.id+'-'+width+'.png'});await p.locator('#nextLine').tap();await p.reload();assert.equal(await p.evaluate(id=>HanzhongClassic.index(id),e.id),i);}
   await finish();assert.equal(await p.evaluate(id=>HanzhongClassic.index(id),e.id),i+1);
   if(i===1){await move(e.origin);await travel('離開',e.back);await enter();}
  }
  assert(await p.evaluate(id=>HanzhongClassic.complete(id),e.id));assert(await p.evaluate(ui=>window[ui].completed(),e.ui));
  await move(e.origin);await travel('離開',e.back);await enter();assert.equal(await point('迎敵').count(),0);
  if(edition==='game'){await move(e.scenes.at(-1).name);await p.goto(origin+'/swallow/主介面流程預覽.html');await p.locator('[data-page="journey"]').first().tap();assert.match(await p.locator('#content').innerText(),new RegExp(e.scenes.at(-1).name));await p.locator('#depart').tap();await p.waitForURL(u=>/\/徐州劇情(?:\.html)?$/.test(decodeURI(u.pathname)));assert.equal(await place(),e.scenes.at(-1).name);await move(e.origin);}
 }
 assert.equal(await point('赴襄樊').count(),1);const after=await p.evaluate(()=>({items:HanzhongClassic.read().storyItems,rewards:HanzhongClassic.read().rewards,old:HanzhongClassic.read().storyEvents.luochengSignal}));assert.deepEqual(after.items,baseline.items);assert.deepEqual(after.old,baseline.old);if(edition!=='game')assert.deepEqual(after.rewards,baseline.rewards);else assert.equal(await p.evaluate(()=>localStorage.getItem('three-kingdoms-interface-preview-v1')),'{"sentinel":1}');
 assert(!await p.evaluate(()=>document.documentElement.scrollWidth>innerWidth+1));
 if(edition==='game'){
  await p.evaluate(()=>{const s=HanzhongClassic.read();delete s.storyEvents.hanzhongClassics;delete s.storyEvents.hanshuiCamp;s.storyEvents.dingjunOrders={arrived:true};localStorage.setItem(HanzhongClassic.key,JSON.stringify(s));localStorage.setItem(HanzhongClassic.city,JSON.stringify({scene:'定軍山麓',active:null}));});await p.reload();await click('觀旗兵');await finish();assert(await p.evaluate(()=>DingjunOrders.progress().observed));assert(!await p.evaluate(()=>HanzhongClassic.required('dingjun')));
  await p.evaluate(()=>{const s=HanzhongClassic.read(),r='legacy-won';s.storyEvents.dingjunOrders={arrived:true,observed:true,briefed:true,leftOrder:true,rightOrder:true,wonRun:r,last:{runId:r,outcome:'victory'},leftReport:r,rightReport:r,deathReport:r,closed:r,casualty:{name:'夏侯淵',status:'deadConfirmed',runId:r}};s.storyEvents.hanshuiCamp={arrived:true};localStorage.setItem(HanzhongClassic.key,JSON.stringify(s));localStorage.setItem(HanzhongClassic.city,JSON.stringify({scene:'漢水蜀營',active:null}));});await p.reload();await click('參軍');await finish();assert(await p.evaluate(()=>HanshuiCamp.progress().heard));assert(!await p.evaluate(()=>HanzhongClassic.required('hanshui')));
 }
 assert.deepEqual(errors,[]);console.log('PASS Hanzhong',edition,width,offline?'OFFLINE':'ONLINE','18 steps, native/sim retreat and victory, six scene round trips, art reload, home resume, next chapter gate, old-save continuity and save separation');await ctx.close();
 }}finally{await browser?.close();server?.close();}})().catch(e=>{console.error(e);process.exitCode=1;});
