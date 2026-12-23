'use strict';
const fs=require('fs'),path=require('path'),os=require('os'),assert=require('assert/strict');
const {chromium}=require(path.join(os.homedir(),'.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright'));
const D=require('../variants/five-v-five/華容經典資料.js'),pk='sgk-swallow-interface-preview-v1',ck='sgk-swallow-xuzhou-story-v1';
process.env.PORT='43179';const server=process.env.LIVE?null:require('./serve.cjs'),base=process.env.LIVE||'http://127.0.0.1:43179/';
const out='.huarong-verification';fs.mkdirSync(out,{recursive:true});
function controls(p){
 const point=n=>p.locator('#hotspots [data-name="'+n+'"],#hotspots [aria-label="'+n+'"]'),click=n=>point(n).click(),pick=n=>p.locator('#menu[open] #menuButtons').getByRole('button',{name:n,exact:true}).click(),place=n=>p.locator('#place').getByText(n,{exact:true}).waitFor();
 const finish=async()=>{for(let i=0;i<15;i++){if(await p.locator('#dialogue').isHidden())return;await p.locator('#nextLine').click();}throw Error('dialogue stuck');};
 const close=async()=>{const b=p.locator('#menu[open] #menuButtons').getByRole('button',{name:'關閉',exact:true});if(await b.isVisible())await b.click();};
 const map=async()=>{await p.locator('#backdrop').evaluate(i=>i.decode());const hits=await p.locator('#hotspots [data-name]').evaluateAll(es=>{const a=es.map(e=>({name:e.dataset.name,r:e.getBoundingClientRect()})),hits=[];for(let i=0;i<a.length;i++)for(let j=i+1;j<a.length;j++)if(Math.min(a[i].r.right,a[j].r.right)-Math.max(a[i].r.left,a[j].r.left)>2&&Math.min(a[i].r.bottom,a[j].r.bottom)-Math.max(a[i].r.top,a[j].r.top)>2)hits.push([a[i].name,a[j].name]);return hits;});assert.deepEqual(hits,[],'card overlap');assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));};
 return {point,click,pick,place,finish,close,map};
}
async function walk(p,label){
 const {point,click,pick,place,finish,close,map}=controls(p);
 await place('赤壁水寨');await click('赴華容');await pick('確認赴華容道');await place(D.road);await map();assert.equal(await point('赴南渡').count(),0);
 await click('軍議帳');await place(D.hall);await map();await click('諸葛亮');await finish();await click('關羽');await finish();await click('離開');await place(D.road);
 for(const n of ['前哨','看軍盔','問逃難者','劉備']){await click(n);await finish();}await click('確認留路');await pick('確認留路');await finish();await close();assert.equal(await point('赴南渡').count(),0);
 await click('往歇腳棚');await pick('確認往歇腳棚');await place('華容避難歇腳處');await click('逃難者');await finish();await click('前哨');await finish();await click('離開');await place(D.road);
 await click('探路軍士');await finish();await click('華容山口');await place(D.pass);await map();await p.screenshot({path:path.join(out,label+'-pass.png')});
 await click('曹操');await p.locator('#classicStoryArt img').evaluate(i=>i.decode());await p.screenshot({path:path.join(out,label+'-block.png')});await p.locator('#nextLine').click();await p.locator('#closeTalk').click();await p.reload();await place(D.pass);if(await p.locator('#dialogue').isHidden())await p.locator('#resume').click();await p.locator('#classicStoryArt img').evaluate(i=>i.decode());await finish();
 await click('關羽');await finish();await click('讓開道路');await p.locator('#classicStoryArt img').evaluate(i=>i.decode());await p.screenshot({path:path.join(out,label+'-release.png')});await finish();assert.equal(await point('曹操').count(),0);await click('巡路軍士');await finish();await click('離開');await place(D.road);
 await click('軍議帳');await place(D.hall);await click('關羽');await finish();await click('離開');await p.reload();await place(D.road);assert.equal(await point('赴南渡').count(),0);await click('軍議帳');await click('劉備');await finish();await click('諸葛亮');await finish();await close();assert(await p.evaluate(()=>HuarongClassic.complete()));
 await click('離開');await place(D.road);await click('赴南渡');await pick('確認赴江陵南渡');await place('江陵南渡');await map();await click('離開');await place(D.road);await click('離開');await place('赤壁水寨');
 const s=await p.evaluate(k=>JSON.parse(localStorage.getItem(k)),pk);assert.equal(s.storyEvents.huarongRelief.phase,'closed');assert.equal(s.storyEvents.huarongClassic.receipts.length,10);assert.deepEqual(s.storyEvents.huarongRefuge,{civilians:true,scout:true});
}
async function native(browser,offline){
 const c=await browser.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true,serviceWorkers:offline?'allow':'block'}),p=await c.newPage(),errors=[];p.setDefaultTimeout(16000);p.on('pageerror',e=>errors.push(e.message));p.on('response',r=>{if(r.status()>=400)errors.push(r.status()+' '+decodeURI(r.url()));});
 const saves=await require('./city-interior-test-fixture.cjs')(),profile=JSON.parse(saves[pk]);delete profile.storyEvents.huarongRelief;delete profile.storyEvents.huarongRefuge;delete profile.storyEvents.huarongClassic;delete profile.storyEvents.jianglingCouncil;saves[pk]=JSON.stringify(profile);const city=JSON.parse(saves[ck]);city.scene='赤壁水寨';city.active=null;saves[ck]=JSON.stringify(city);
 await p.addInitScript(s=>{if(!sessionStorage.getItem('huarong-test-seeded')){for(const[k,v]of Object.entries(s))localStorage.setItem(k,v);sessionStorage.setItem('huarong-test-seeded','1');}},saves);
 await p.goto(base+'swallow/index.html');if(offline){await p.waitForFunction(()=>!!navigator.serviceWorker.controller,null,{timeout:90000});await c.setOffline(true);}await p.goto(base+'swallow/'+encodeURI('徐州劇情.html'));
 await walk(p,'game-'+(offline?'offline':'online'));const final=await p.evaluate(k=>JSON.parse(localStorage.getItem(k)),pk);for(const k of Object.keys(profile.storyEvents))assert.deepEqual(final.storyEvents[k],profile.storyEvents[k],k);for(const k of ['items','coins','rewards'])assert.deepEqual(final[k],profile[k],k);
 assert.equal(await p.evaluate(()=>localStorage.getItem('three-kingdoms-interface-preview-v1')),saves['three-kingdoms-interface-preview-v1']);assert.deepEqual(errors,[]);await c.close();console.log('PASS native Huarong '+(offline?'fully offline':'online')+': ten steps, actual prior chain, civilians, art/reload, roundtrip Jiangling and no reward/fate changes');
}
async function guide(browser,edition,width){
 const c=await browser.newContext({viewport:{width,height:844},isMobile:width===390,hasTouch:true,serviceWorkers:'block'}),p=await c.newPage(),errors=[];p.setDefaultTimeout(16000);p.on('pageerror',e=>errors.push(e.message));p.on('response',r=>{if(r.status()>=400)errors.push(r.status()+' '+decodeURI(r.url()));});
 await p.goto(base+'app-icon-192.png');await p.evaluate(()=>{localStorage.setItem('sgk-swallow-interface-preview-v1','{"sentinel":"swallow"}');localStorage.setItem('three-kingdoms-interface-preview-v1','{"sentinel":"defense"}');});
 await p.goto(base+edition+'/'+encodeURI('劇情場景圖鑑.html'));await p.locator('#atlasChapter').selectOption('12');const road=p.locator('#groups .card').filter({has:p.getByRole('heading',{name:'華容道',exact:true})});if(await road.count())assert((await road.textContent()).includes('軍議帳'),'old road atlas missing new entry');const card=p.locator('#groups .card').filter({has:p.getByRole('heading',{name:D.pass,exact:true})});assert.match(await card.locator('.badge').textContent(),edition==='guide'?/規劃/:/已實裝/);await card.getByText('進入華容連續重測 →',{exact:true}).click();
 await walk(p,edition.replace('/','-')+'-'+width);await p.goto(base+edition+'/'+encodeURI('行旅手冊.html'));assert.equal(await p.evaluate(()=>localStorage.getItem('sgk-swallow-interface-preview-v1')),'{"sentinel":"swallow"}');assert.equal(await p.evaluate(()=>localStorage.getItem('three-kingdoms-interface-preview-v1')),'{"sentinel":"defense"}');
 await p.goto(base+edition+'/'+encodeURI('場景重測.html')+'?scene=shu-12-3');await p.waitForURL(url=>/^\/[^?#]*華容經典互動模擬(?:\.html)?$/.test(decodeURI(url.pathname)));assert.deepEqual(errors,[]);await c.close();console.log('PASS '+edition+' '+width+': atlas labels/status, full Huarong route, event art, room exits, Jiangling and isolated saves');
}
(async()=>{const browser=await chromium.launch({channel:'msedge',headless:true});try{if(!process.env.GUIDE_ONLY){await native(browser,false);await native(browser,true);}for(const w of [390,1280])for(const e of ['guide','swallow/guide'])await guide(browser,e,w);}finally{await browser.close();server?.close();}})().catch(e=>{console.error(e);server?.close();process.exitCode=1;});
