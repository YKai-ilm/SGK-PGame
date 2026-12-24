'use strict';
const checkPortrait=require('./check-classic-portrait-layout.cjs');
const fs=require('fs'),path=require('path'),os=require('os'),assert=require('assert/strict');
const {chromium}=require(path.join(os.homedir(),'.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright'));
const D=require('../variants/five-v-five/空城經典資料.js'),pk='sgk-swallow-interface-preview-v1',ck='sgk-swallow-xuzhou-story-v1';
process.env.PORT='43179';const server=process.env.LIVE?null:require('./serve.cjs'),base=process.env.LIVE||'http://127.0.0.1:43179/';
const out='.empty-city-verification';fs.mkdirSync(out,{recursive:true});
function controls(p){
 const point=n=>p.locator('#hotspots [data-name="'+n+'"]'),click=n=>point(n).click(),pick=n=>p.locator('#menu[open] #menuButtons').getByRole('button',{name:n,exact:true}).click();
 const place=n=>p.locator('#place').getByText(n,{exact:true}).waitFor();
 const finish=async()=>{for(let i=0;i<15;i++){if(await p.locator('#dialogue').isHidden())return;await p.locator('#nextLine').click();}throw Error('dialogue stuck');};
 const close=async()=>{if(await p.locator('#menu[open] #menuButtons').getByRole('button',{name:'關閉',exact:true}).isVisible())await pick('關閉');};
 const map=async()=>{await p.locator('#backdrop').evaluate(i=>i.decode());const collisions=await p.locator('#hotspots [data-name]').evaluateAll(es=>{const a=es.map(e=>({name:e.dataset.name,r:e.getBoundingClientRect()})),hits=[];for(let i=0;i<a.length;i++)for(let j=i+1;j<a.length;j++)if(Math.min(a[i].r.right,a[j].r.right)-Math.max(a[i].r.left,a[j].r.left)>2&&Math.min(a[i].r.bottom,a[j].r.bottom)-Math.max(a[i].r.top,a[j].r.top)>2)hits.push([a[i].name,a[j].name]);return hits;});assert.deepEqual(collisions,[],'card overlap');assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));};
 return {point,click,pick,place,finish,close,map};
}
async function walk(p,label){
 const {point,click,pick,place,finish,close,map}=controls(p);
 await place('街亭石口');assert.equal(await point('改道赴陳倉').count(),0);
 await click('西城');await place(D.outer);await map();await click('斥候');await finish();
 await click('西城城內');await place(D.town);await map();await p.screenshot({path:path.join(out,label+'-city.png')});
 for(const n of D.rooms){await click(n);await place('西城・'+n);await map();await p.reload();await place('西城・'+n);await click('離開');await place(D.town);}
 await click('糧吏');const lines=await p.evaluate(k=>JSON.parse(localStorage.getItem(k)).active.lines,ck);assert(lines.flat().some(x=>/井口|前哨/.test(x)));await finish();
 await click('縣衙');await click('諸葛亮');await finish();await click('離開');await click('離開');await click('守門軍士');await finish();await click('西城城內');await click('老者');await finish();
 await click('城樓');await place(D.tower);await map();await click('諸葛亮');await checkPortrait(p);await p.screenshot({path:path.join(out,label+'-qin.png')});
 await p.locator('#nextLine').click();await p.locator('#closeTalk').click();assert(await p.locator('#classicStoryArt').isHidden());await p.reload();if(await p.locator('#dialogue').isHidden())await p.locator('#resume').click();await p.locator('#classicStoryArt').waitFor();await finish();
 await click('瞭望軍士');await finish();await click('離開');await click('縣衙');await click('軍吏');await finish();await close();assert(await p.evaluate(()=>EmptyCityEpisode.complete()));
 await p.reload();await place(D.hall);await click('離開');await click('離開');await click('離開');await place('街亭石口');assert.equal(await point('改道赴陳倉').count(),1);
 await click('西城');await click('西城城內');await place(D.town);return controls(p);
}
async function native(browser,offline,order){
 const c=await browser.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true,serviceWorkers:offline?'allow':'block'}),p=await c.newPage(),errors=[];
 p.setDefaultTimeout(14000);p.on('pageerror',e=>{errors.push(e.message);console.error(e.message);});p.on('response',r=>{if(r.status()>=400)errors.push(r.status()+' '+decodeURI(r.url()));});
 const saves=await require('./city-interior-test-fixture.cjs')(),profile=JSON.parse(saves[pk]),prior={runId:'empty-city-browser-qishan',accordRun:'empty-city-browser-south'},runId='empty-city-browser-jieting';
 const j={prior,ping:prior.runId,blessing:prior.runId,order,wonRun:runId,last:{runId,outcome:'victory',order},confirmed:{runId,order},report:runId,emptyCityVersion:1};profile.storyEvents.jietingPlans=j;profile.storyEvents.emptyCity=undefined;saves[pk]=JSON.stringify(profile);const city=JSON.parse(saves[ck]);city.scene='街亭石口';city.active=null;saves[ck]=JSON.stringify(city);
 await p.addInitScript(({saves,prior})=>{if(!sessionStorage.getItem('empty-city-browser-seeded')){for(const[k,v]of Object.entries(saves))localStorage.setItem(k,v);sessionStorage.setItem('empty-city-browser-seeded','1');}let value;Object.defineProperty(window,'QishanExpeditionUI',{configurable:true,get:()=>value,set:v=>{value=v;v.result=()=>({...prior,recruit:'姜維'});}});},{saves,prior});
 await p.goto(base+'swallow/index.html');if(offline){await p.waitForFunction(()=>!!navigator.serviceWorker.controller,null,{timeout:90000});await c.setOffline(true);}
 await p.goto(base+'swallow/'+encodeURI('徐州劇情.html'));
 const x=await walk(p,'game-'+order+'-'+offline),{click,pick,place,finish,close}=x;
 const status=await p.evaluate(()=>({result:JietingPlansUI.result(),empty:EmptyCityEpisode.progress()}));assert.equal(status.empty.receipts.length,8);assert.equal(status.result.order,order);
 // Shop, lodging and roster use the real service adapter and return to the same room.
 await click('道具店');await click('雜貨掌櫃');await finish();assert.equal(await p.locator('#menuTitle').textContent(),'道具店');await pick('離開');await click('離開');
 await click('客棧');await click('客棧掌櫃');assert.match(await p.locator('#menuText').textContent(),/金幣/);const lodging=await p.evaluate(()=>({quote:TownLodging.quote('xicheng'),coins:FiveVFiveGame.read().coins}));await pick('是');await p.waitForFunction(coins=>FiveVFiveGame.read().coins===coins&&!document.querySelector('main').inert&&!TownLodging.pending(),lodging.coins-lodging.quote.total);assert(await p.evaluate(()=>{const s=FiveVFiveGame.read();return s.sp===s.spMax&&s.party.every(u=>u.hp===0||u.hp===u.max);}));await p.reload();assert.equal(await p.evaluate(()=>FiveVFiveGame.read().coins),lodging.coins-lodging.quote.total);await click('離開');
 await click('編輯所');await click('編籍吏');await pick('進入編輯候選隊伍');await p.waitForURL(/storyTeam=1/);await p.getByRole('link',{name:/返回/}).first().click();await place('西城・編輯所');await click('離開');
 await click('離開');await click('離開');await place('街亭石口');await click('改道赴陳倉');await pick('確認改走陳倉');await place('陳倉城外');
 await click('守門信使');await finish();await click('姜維（軍務）');await finish();await click('核後勤簿');await finish();await click('迎城外追軍');await pick('開始作戰');await p.waitForURL('**/battle.html?campaign=1');
 assert(await p.evaluate(()=>EmptyCityEpisode.complete()));assert(await p.evaluate(()=>!!FiveVFiveGame.read().battle?.chencangReturn));
 // Retreat through the real battle return without manufacturing a victory.
 await p.evaluate(()=>FiveVFiveGame.retreat());await p.reload();await p.locator('#returnBattle').click();await place('街亭石口');assert.equal(await p.evaluate(()=>ChencangReturnUI.progress().last.outcome),'retreat');assert(await p.evaluate(()=>EmptyCityEpisode.complete()));
 const final=await p.evaluate(k=>JSON.parse(localStorage.getItem(k)),pk);assert.deepEqual(final.storyEvents.jietingPlans,j);assert.deepEqual(final.storyEvents.baidiTestament,profile.storyEvents.baidiTestament);assert.equal(await p.evaluate(()=>localStorage.getItem('three-kingdoms-interface-preview-v1')),saves['three-kingdoms-interface-preview-v1']);assert.deepEqual(errors,[]);
 await c.close();console.log('PASS native '+order+' '+(offline?'offline':'online')+': nine rooms, 8 story steps, services, reload/art, actual Chencang battle/retreat and save preservation');
}
async function guide(browser,edition,width){
 const c=await browser.newContext({viewport:{width,height:844},isMobile:width===390,hasTouch:true,serviceWorkers:'block'}),p=await c.newPage(),errors=[];p.setDefaultTimeout(14000);p.on('pageerror',e=>errors.push(e.message));p.on('response',r=>{if(r.status()>=400)errors.push(r.status()+' '+decodeURI(r.url()));});
 await p.goto(base+'app-icon-192.png');await p.evaluate(()=>{localStorage.setItem('sgk-swallow-interface-preview-v1','{"sentinel":"swallow"}');localStorage.setItem('three-kingdoms-interface-preview-v1','{"sentinel":"defense"}');});
 await p.goto(base+edition+'/'+encodeURI('劇情場景圖鑑.html'));await p.locator('#atlasChapter').selectOption('20');await p.locator('#filters').getByRole('button',{name:'西城',exact:true}).click();assert.equal(await p.locator('#groups .card').count(),13);
 const card=p.locator('#groups .card').filter({has:p.getByRole('heading',{name:D.town,exact:true})});assert.match(await card.locator('.badge').textContent(),edition==='guide'?/規劃/:/已實裝/);assert((await card.textContent()).includes('驛站'));await card.getByText('進入空城連續重測 →',{exact:true}).click();
 for(const order of ['supply','rescue']){if(order==='rescue'){await p.locator('#route').selectOption(order);await controls(p).pick('確認重測');await p.waitForURL(/route=rescue/);}await walk(p,edition.replace('/','-')+'-'+width+'-'+order);}
 const probe=await c.newPage();await probe.goto(base+'app-icon-192.png');assert.deepEqual(await probe.evaluate(()=>[localStorage.getItem('sgk-swallow-interface-preview-v1'),localStorage.getItem('three-kingdoms-interface-preview-v1')]),['{"sentinel":"swallow"}','{"sentinel":"defense"}']);await probe.close();
 await p.goto(base+edition+'/'+encodeURI('蜀線第20章攻略.html'));await p.getByText('進入空城連續重測',{exact:true}).first().waitFor();assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));assert.deepEqual(errors,[]);await c.close();console.log('PASS '+edition+' '+width+': independent city grouping, 13 labeled scenes, both routes, art, room returns and formal-save isolation');
}
(async()=>{const b=await chromium.launch({channel:'msedge'});try{if(!process.env.GUIDE_ONLY){await native(b,false,'supply');await native(b,true,'rescue');}for(const width of [390,1280])for(const edition of ['guide','swallow/guide'])await guide(b,edition,width);}finally{await b.close();server?.close();}})().catch(e=>{console.error(e);server?.close();process.exitCode=1;});
