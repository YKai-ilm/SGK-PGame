'use strict';
const fs=require('node:fs'),path=require('node:path'),os=require('node:os'),assert=require('node:assert/strict');
const pw=require(path.join(os.homedir(),'.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright'));
process.env.PORT='43477';const server=require('./serve.cjs'),base='http://127.0.0.1:43477/swallow/';
const {towns,all}=require('./city-interior-catalog.cjs'),fixture=require('./city-interior-test-fixture.cjs');
const ck='sgk-swallow-xuzhou-story-v1',pk='sgk-swallow-interface-preview-v1';
(async()=>{const browser=await pw.chromium.launch({channel:'msedge',headless:true}),save=await fixture();
 try{for(const offline of [false,true]){
  const c=await browser.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true,serviceWorkers:offline?'allow':'block'}),p=await c.newPage(),errors=[];
  p.setDefaultTimeout(9000);p.on('pageerror',e=>errors.push(e.message));p.on('response',r=>{if(r.status()>=400)errors.push(r.status()+' '+r.url());});
  await p.goto(base+'index.html');if(offline){await p.waitForFunction(()=>!!navigator.serviceWorker.controller,null,{timeout:90000});await c.setOffline(true);}
  await p.evaluate(save=>{for(const [k,v]of Object.entries(save))localStorage.setItem(k,v);},save);
  const place=n=>p.locator('#place').getByText(n,{exact:true}).waitFor(),point=n=>p.locator('#hotspots [data-name="'+n+'"]');
  async function jump(n){await p.evaluate(({ck,n})=>{let s=JSON.parse(localStorage.getItem(ck));s.scene=n;s.active=null;localStorage.setItem(ck,JSON.stringify(s));},{ck,n});await p.goto(base+encodeURI('徐州劇情.html'));await place(n);}
  async function decode(){await p.locator('#backdrop').evaluate(i=>i.decode());}
  async function clearDialogue(){for(let i=0;i<12;i++){if(!await p.evaluate(ck=>JSON.parse(localStorage.getItem(ck)).active,ck))break;if(await p.locator('#resume').isVisible())await p.locator('#resume').tap();await p.locator('#nextLine').tap();}}
  for(const d of towns.filter(d=>d.chapter<20)){
   await jump(d.front);assert(await p.evaluate(id=>CityInteriorUI.available(CityInteriorUI.data.find(d=>d.id===id)),d.id),d.name+' gate');
   await point('往'+d.name).tap();await place(d.name);assert.equal(await p.locator('#backdrop').getAttribute('src'),d.image);await decode();
   const events=await p.evaluate(pk=>JSON.parse(localStorage.getItem(pk)).storyEvents,pk);
   // Real small-screen labels must remain distinct, within the scene.
   const overlap=await p.locator('#hotspots [data-name]').evaluateAll(es=>{let out=[];for(let i=0;i<es.length;i++)for(let j=i+1;j<es.length;j++){const a=es[i].getBoundingClientRect(),b=es[j].getBoundingClientRect();if(Math.min(a.right,b.right)-Math.max(a.left,b.left)>2&&Math.min(a.bottom,b.bottom)-Math.max(a.top,b.top)>2)out.push([es[i].dataset.name,es[j].dataset.name]);}return out;});assert.deepEqual(overlap,[],d.name+' label overlap');
   for(const [label,,,target]of d.points){if(target==='@front'||target==='城主府一'&&d.officeReturnsFront)continue;
    await point(label).tap();await place(d.name+'・'+target);await decode();await p.reload();await place(d.name+'・'+target);
    if(target==='民居'){await point('居民').tap();await clearDialogue();}
    if(target==='役所'){await point('書吏').tap();await p.locator('#menu[open] button').getByText('編籍室',{exact:true}).tap();await place(d.name+'・編輯所');await decode();}
    await point('回城內').tap();await place(d.name);
   }
   await point('返回城外').tap();await place(d.front);assert.deepEqual(await p.evaluate(pk=>JSON.parse(localStorage.getItem(pk)).storyEvents,pk),events,d.name+' mutated quest');
   if(!offline&&['gucheng-town','chengdu-town','baidi-town'].includes(d.id)){await point('往'+d.name).tap();await decode();await p.screenshot({path:'.tmp-'+d.id+'.png'});}
   console.log('PASS',offline?'offline':'online',d.name,'all rooms, labels, reload, original route, unchanged story');
  }
  await jump('許昌城內');await point('往市坊').tap();await place('許昌市坊');await point('民居').tap();await place('許昌市坊民居');await point('回市坊').tap();await place('許昌市坊');await point('回內城').tap();await place('許昌城內');
  // Removing the actual city owner event must close entry even for an old stored inside scene.
  await p.evaluate(pk=>{const s=JSON.parse(localStorage.getItem(pk));s.storyEvents.changshaNegotiation.weiAgreed=false;s.storyEvents.changshaNegotiation.closed=false;localStorage.setItem(pk,JSON.stringify(s));},pk);await jump('長沙城外');assert.equal(await point('往長沙城內').count(),0);
  assert.deepEqual(errors,[]);await c.close();
 }
 // Every atlas entry and new scenario opens using the normal guide, independent of the game save.
 const c=await browser.newContext({viewport:{width:390,height:844},isMobile:true}),p=await c.newPage(),errors=[];p.on('pageerror',e=>errors.push(e.message));
 for(const d of all){await p.goto(base+'guide/'+encodeURI('場景重測.html')+'?scene='+d.id);await p.locator('.interior-map img').evaluate(i=>i.decode());await p.locator('.interior-map button').filter({hasText:d.points[0][0]}).first().click();await p.locator('.interior-map img').evaluate(i=>i.decode());}
 assert.deepEqual(errors,[]);await c.close();
 }finally{await browser.close();server.close();}
})().catch(e=>{console.error(e);server.close();process.exitCode=1;});
