'use strict';
const fs=require('node:fs'),path=require('node:path'),os=require('node:os'),assert=require('node:assert/strict');
const pw=require(path.join(os.homedir(),'.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright'));
process.env.PORT='43525';const server=process.env.LIVE?null:require('./serve.cjs'),base=process.env.LIVE||'http://127.0.0.1:43525/';
const M=require('../variants/five-v-five/一統續篇資料.js'),pk='sgk-swallow-interface-preview-v1',ck='sgk-swallow-xuzhou-story-v1';
const prior={wuzhangRun:'browser-verified-20-5',ending:'withdraw',pass:'weiwater-seal-registered'};
function route(p,from,to){const q=[[from,[]]],seen=new Set([from]);while(q.length){const [at,path]=q.shift();if(at===to)return path;for(const e of M.scenes.find(s=>s.id===at).exits){const s=M.scenes.find(v=>v.id===e.target);if(s&&!seen.has(s.id)&&e.requires.every(k=>M.has(p,k))&&M.available(p,s)){seen.add(s.id);q.push([s.id,[...path,e]]);}}}throw Error('no walking route '+from+' -> '+to);}
(async()=>{const browser=await pw.chromium.launch({channel:'msedge',headless:true}),results=[];try{
 for(const first of (process.env.GUIDE_ONLY?[]:['west','east'])){
  const saves=await require('./city-interior-test-fixture.cjs')(),old=JSON.parse(saves[pk]);delete old.storyEvents.unification;saves[pk]=JSON.stringify(old);const city=JSON.parse(saves[ck]);city.scene='長安外關';city.active=null;saves[ck]=JSON.stringify(city);
  const c=await browser.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true,serviceWorkers:'block'}),p=await c.newPage(),errors=[];p.on('pageerror',e=>errors.push(e.message));p.setDefaultTimeout(15000);
  // Only the 21-1 boundary result is a fixture. All 21-2–25-3 UI, walking and battle settlement below are release code.
  await p.addInitScript(({saves,prior})=>{if(!sessionStorage.getItem('uni-seed')){for(const[k,v]of Object.entries(saves))localStorage.setItem(k,v);sessionStorage.setItem('uni-seed','1');}let value;Object.defineProperty(window,'WeiwaterUI',{configurable:true,get:()=>value,set:v=>{value=v;v.result=()=>prior;}});},{saves,prior});
  // A valid empty continuation binds the checked boundary, without unlocking any new action.
  await p.addInitScript(({pk,prior})=>{if(!sessionStorage.getItem('uni-state')){const a=JSON.parse(localStorage.getItem(pk));a.storyEvents.unification={version:1,prior,caseId:'browser-'+prior.wuzhangRun,proofs:{},routes:{},departed:{},support:{},battles:{},seals:{}};localStorage.setItem(pk,JSON.stringify(a));sessionStorage.setItem('uni-state','1');}},{pk,prior});
  await p.goto(base+'swallow/'+encodeURI('徐州劇情.html'));
  const point=n=>p.locator('#hotspots [data-name="'+n+'"]'),pick=n=>p.locator('#menu[open] #menuButtons').getByRole('button',{name:n,exact:true}).tap();
  const progress=()=>p.evaluate(()=>UnificationUI.progress());
  const finish=async()=>{for(let n=0;n<20;n++){const a=await p.evaluate(k=>JSON.parse(localStorage.getItem(k)||'{}').active,ck);if(!a){if(await p.locator('#menu[open]').count()&&(await p.locator('#menuTitle').textContent())==='提示')await pick('關閉');return;}if(await p.locator('#dialogue').isHidden())await p.locator('#resume').tap();await p.locator('#nextLine').tap();}throw Error('dialogue stuck');};
  const walk=async to=>{const q=await progress(),name=await p.evaluate(k=>JSON.parse(localStorage.getItem(k)).scene,ck),from=M.scenes.find(s=>s.name===name)?.id;for(const e of route(q,from,to)){await point(e.label).tap();assert.equal(await p.evaluate(k=>JSON.parse(localStorage.getItem(k)).scene,ck),M.scenes.find(s=>s.id===e.target).name);}};
  const act=async id=>{const a=M.actions.find(a=>a.id===id);await walk(a.scene);await point(a.who).tap();if(await p.locator('#menu[open]').count())await pick(a.label);if(id==='changanHandover'){assert(!M.has(await progress(),id));await p.locator('#closeTalk').tap();await p.reload();}await finish();assert(M.has(await progress(),id),'not recorded '+id);};
  const fight=async(id,outcome)=>{
   const b=M.battles[id];await walk(b.scene);await point(b.label).tap();await pick('開始作戰');await p.waitForURL(/battle(?:\.html)?(?:\?|$)/);await p.waitForFunction(()=>window.FiveVFiveGame?.read().battle?.unification);
   const meta=await p.evaluate(()=>{const s=FiveVFiveGame.read();return {coins:s.coins,meta:s.battle.unification,enemies:s.battle.enemies.map(u=>u.name),kind:s.battle.kind,terrain:s.battle.terrain};});assert.equal(meta.enemies.length,5);assert.equal(meta.kind,'story');assert.equal(meta.meta.stage,id);
   if(outcome==='retreat')await p.locator('#retreat').tap();
   else {
    // Controlled health fixture forces an outcome through the real combat loop; no outcome or receipt is fabricated.
    const got=await p.evaluate(outcome=>{const g=FiveVFiveGame,s=g.read();if(outcome==='victory')for(const u of s.battle.enemies){u.hp=1;u.def=0;u.mdef=0;}else for(const u of s.party)u.hp=0;localStorage.setItem(g.key,JSON.stringify(s));g.setMode('charge');for(let n=0;n<600&&!g.read().battle.outcome;n++){if(g.read().battle.phase!=='executing')g.setMode('charge');g.step();}return g.read().battle.outcome;},outcome);assert.equal(got,outcome);
    await p.reload();
   }
   await p.waitForFunction(()=>!!FiveVFiveGame.read().battle.outcome);
   const ended=await p.evaluate(()=>{const s=FiveVFiveGame.read();return {coins:s.coins,reward:s.battle.reward,outcome:s.battle.outcome};});
   await p.locator('#returnBattle').tap();await p.waitForURL(/徐州|%E5%BE%90/);await p.waitForFunction(()=>!!window.UnificationUI?.progress());
   const q=await progress();assert.equal(q.last.outcome,outcome);assert.equal(q.last.runId,meta.meta.runId);assert.equal(await p.evaluate(k=>JSON.parse(localStorage.getItem(k)).scene,ck),M.scenes.find(s=>s.id===(outcome==='victory'?b.scene:b.retreat)).name);
   if(outcome==='victory'){assert(ended.coins>meta.coins,'native gold reward');assert(M.has(q,'battle:'+id));}
   else assert(!M.has(q,'battle:'+id));
   const snapshot=await p.evaluate(k=>localStorage.getItem(k),pk);await p.reload();assert.equal(await p.evaluate(k=>localStorage.getItem(k),pk),snapshot,'reload repeated settlement');
   if(outcome==='defeat')await p.evaluate(()=>{const g=FiveVFiveGame,s=g.read();for(const u of s.party)u.hp=u.max;s.expedition={...s.expedition,hp:{}};localStorage.setItem(g.key,JSON.stringify(s));});
   results.push({battle:id,outcome,nativeEngine:true,returned:true});
  };
  const stage=async chapter=>{for(const a of M.actions.filter(a=>a.stage.startsWith(chapter+'-'))){if(a.depart)continue;if(first==='east'&&a.group){const id=Object.keys(M.battles).find(k=>k===a.group);if(id){if(id==='changan'){await fight(id,'retreat');await fight(id,'defeat');}await fight(id,'victory');continue;}}if(await p.evaluate(id=>UnificationStory.can(UnificationUI.progress(),id,UnificationStory.actions.find(a=>a.id===id).scene),a.id))await act(a.id);}};
  await stage(21);await act(first==='west'?'departWest':'departEast');await stage(first==='west'?22:23);if(first==='east')await stage(24);
  assert(!M.bothSeals(await progress()));await act(first==='west'?'departEast':'departWest');await stage(first==='west'?23:22);if(first==='west')await stage(24);await stage(25);assert(await p.evaluate(()=>UnificationUI.completed()));
  const completed=await progress();await point('史官').tap();await finish();assert.deepEqual(await progress(),completed,'revisit reward');await p.screenshot({path:'.tmp-unification-ending-'+first+'.png'});
  // Walk every new scene, including each city's six fixed facilities, and decode its actual published background.
  let sceneCount=0;const overlaps=[];for(const s of M.scenes){if(!M.available(completed,s))continue;await walk(s.id);await p.locator('#backdrop').evaluate(i=>i.decode());const outside=await p.locator('#hotspots [data-name]').evaluateAll(es=>es.filter(e=>{const r=e.getBoundingClientRect(),m=e.closest('.map').getBoundingClientRect();return r.left<m.left-2||r.right>m.right+2||r.top<m.top-2||r.bottom>m.bottom+2;}).map(e=>e.dataset.name));assert.deepEqual(outside,[],s.name+' points out of bounds');sceneCount++;
   const collision=await p.locator('#hotspots [data-name]').evaluateAll(es=>{const pairs=[];for(let i=0;i<es.length;i++)for(let j=i+1;j<es.length;j++){const a=es[i].getBoundingClientRect(),b=es[j].getBoundingClientRect();if(Math.min(a.right,b.right)-Math.max(a.left,b.left)>1&&Math.min(a.bottom,b.bottom)-Math.max(a.top,b.top)>1)pairs.push([es[i].dataset.name,es[j].dataset.name]);}return pairs;});if(collision.length)overlaps.push({scene:s.name,pairs:collision});
   if(first==='west'&&M.cities.some(v=>v.id===s.id)||s.id==='tongInner')await p.screenshot({path:'.tmp-unification-scene-'+s.id+'.png'});
   if(first==='west'&&s.service){const f=s.service.facility;await point(s.actors[0].who).tap();
    if(['武器店','防具店','道具店'].includes(f)){await finish();assert.equal(await p.locator('#menuTitle').textContent(),f,s.name+' service');assert((await p.locator('#menuButtons button').count())>=4,s.name+' empty stock');await pick('離開');}
    else if(f==='客棧'){assert.equal(await p.locator('#menuTitle').textContent(),'確認住宿');await pick('是');await p.waitForFunction(()=>!TownLodging.pending());await p.waitForFunction(()=>!document.querySelector('main').inert);assert.equal(await p.evaluate(k=>JSON.parse(localStorage.getItem(k)).scene,ck),s.name);}
    else if(f==='役所'){await pick('詢問居民登記');await finish();}else await finish();
   }
  }
  fs.writeFileSync('.tmp-unification-overlaps-'+first+'.json',JSON.stringify(overlaps,null,2));
  await walk('outer');assert.equal(await p.evaluate(()=>localStorage.getItem('three-kingdoms-interface-preview-v1')),saves['three-kingdoms-interface-preview-v1']);assert.deepEqual(errors,[]);results.push({game:first,completed:'25-3',scenesWalked:sceneCount,viewport:'390×844',defenseUnchanged:true});await c.close();
 }
 for(const width of (process.env.GAME_ONLY?[]:[390,1280])){
  const c=await browser.newContext({viewport:{width,height:900},serviceWorkers:'block'}),p=await c.newPage(),errors=[];p.on('pageerror',e=>errors.push(e.message));
  await p.addInitScript(()=>{localStorage.setItem('sgk-swallow-interface-preview-v1','{"sentinel":"swallow"}');localStorage.setItem('three-kingdoms-interface-preview-v1','{"sentinel":"defense"}');});
  await p.goto(base+'swallow/guide/'+encodeURI('場景重測.html?scene=shu-21-2'));
  await p.getByRole('button',{name:'從21-2重新開始',exact:true}).click();
  if(width===1280)await p.getByLabel('渭水病況',{exact:true}).selectOption('resting');
  const guideProgress=()=>p.evaluate(()=>UnificationPreviewState.ui.progress()),guidePoint=n=>p.locator('.uni-map [data-scene-label='+JSON.stringify(n)+']');
  const guideFinish=async()=>{for(let i=0;i<20&&await p.locator('.uni-dialog').isVisible();i++)await p.locator('.uni-dialog button').last().click();};
  const guideWalk=async to=>{const q=await guideProgress(),name=await p.evaluate(()=>UnificationPreviewState.state.scene),from=M.scenes.find(s=>s.name===name).id;for(const e of route(q,from,to)){await guidePoint(e.label).click();assert.equal(await p.evaluate(()=>UnificationPreviewState.state.scene),M.scenes.find(s=>s.id===e.target).name);}};
  const guideAct=async id=>{const a=M.actions.find(a=>a.id===id);await guideWalk(a.scene);await guidePoint(a.who).click();const option=p.locator('.uni-dialog').getByRole('button',{name:a.label,exact:true});if(await option.count())await option.click();await guideFinish();assert(M.has(await guideProgress(),id),'guide failed '+id);};
  const guideStage=async chapter=>{for(const a of M.actions.filter(a=>a.stage.startsWith(chapter+'-'))){if(a.depart)continue;if(width===390&&a.group){const b=M.battles[a.group];await guideWalk(b.scene);await guidePoint(b.label).click();await p.locator('.uni-dialog').getByRole('button',{name:'開始作戰',exact:true}).click();await p.locator('.uni-dialog').getByRole('button',{name:'模擬勝利',exact:true}).click();assert(M.has(await guideProgress(),'battle:'+b.id));continue;}if(await p.evaluate(id=>{const a=UnificationStory.actions.find(v=>v.id===id);return UnificationStory.can(UnificationPreviewState.ui.progress(),id,a.scene,UnificationPreviewState.context());},a.id))await guideAct(a.id);}};
  await guideStage(21);await guideAct(width===390?'departEast':'departWest');await guideStage(width===390?23:22);if(width===390)await guideStage(24);await guideAct(width===390?'departWest':'departEast');await guideStage(width===390?22:23);if(width!==390)await guideStage(24);await guideStage(25);assert(await p.evaluate(()=>UnificationPreviewState.ui.completed()));await p.reload();assert(await p.evaluate(()=>UnificationPreviewState.ui.completed()));
  await p.screenshot({path:'.tmp-unification-guide-ending-'+width+'.png'});
  for(const ch of M.chapters)for(const[id]of ch.stages){await p.getByLabel('重測起點',{exact:true}).selectOption(id);await p.getByRole('button',{name:'從所選章節重測',exact:true}).click();await p.locator('.uni-map img').evaluate(i=>i.decode());assert.equal(await p.evaluate(()=>UnificationPreviewState.state.scene),M.scenes.find(s=>s.id===M.actions.find(a=>a.stage===id&&!a.route).scene).name,id);assert(await p.evaluate(id=>{const a=UnificationStory.actions.find(a=>a.stage===id&&!a.route);return UnificationStory.can(UnificationPreviewState.ui.progress(),a.id,a.scene,UnificationPreviewState.context());},id),'chapter start not ready '+id);}
  await p.getByRole('button',{name:'從21-2重新開始',exact:true}).click();await p.locator('.uni-map').getByRole('button',{name:'外關軍吏',exact:true}).click();for(let i=0;i<5&&await p.locator('.uni-dialog').isVisible();i++)await p.locator('.uni-dialog button').last().click();assert(await p.evaluate(()=>UnificationStory.has(UnificationPreviewState.ui.progress(),'outerSeal')));await p.reload();assert(await p.evaluate(()=>UnificationStory.has(UnificationPreviewState.ui.progress(),'outerSeal')));
  await p.goto(base+'swallow/guide/'+encodeURI('劇情場景圖鑑.html'));for(const ch of M.chapters){await p.locator('#atlasChapter').selectOption(String(ch.id));assert((await p.locator('#groups .card').count())>0);}
  assert.equal(await p.evaluate(()=>localStorage.getItem('sgk-swallow-interface-preview-v1')),'{"sentinel":"swallow"}');assert.equal(await p.evaluate(()=>localStorage.getItem('three-kingdoms-interface-preview-v1')),'{"sentinel":"defense"}');assert.deepEqual(errors,[]);results.push({guide:width,all14SectionStarts:true,reload:true,isolated:true});await c.close();
 }
 fs.writeFileSync('.tmp-unification-browser-results.json',JSON.stringify(results,null,2));console.log('PASS',JSON.stringify(results));
 }finally{await browser.close();server?.close();}})().catch(e=>{console.error(e);server?.close();process.exitCode=1;});
