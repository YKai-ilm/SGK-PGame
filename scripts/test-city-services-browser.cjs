'use strict';
const path=require('node:path'),os=require('node:os'),assert=require('node:assert/strict');
const pw=require(path.join(os.homedir(),'.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright'));
process.env.PORT='43478';const server=require('./serve.cjs'),base='http://127.0.0.1:43478/swallow/',ck='sgk-swallow-xuzhou-story-v1';
(async()=>{const browser=await pw.chromium.launch({channel:'msedge',headless:true});try{
 const p=await browser.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true,serviceWorkers:'block'}),errors=[];p.on('pageerror',e=>errors.push(e.message));await p.goto(base+'index.html');
 await p.evaluate(save=>{for(const [k,v]of Object.entries(save))localStorage.setItem(k,v);},await require('./city-interior-test-fixture.cjs')());
 const point=n=>p.locator('#hotspots [data-name="'+n+'"]'),menu=n=>p.locator('#menu[open] button').getByText(n,{exact:true});
 async function jump(n){await p.evaluate(({ck,n})=>{let s=JSON.parse(localStorage.getItem(ck));s.scene=n;s.active=null;localStorage.setItem(ck,JSON.stringify(s));},{ck,n});await p.goto(base+encodeURI('徐州劇情.html'));await p.locator('#place').getByText(n,{exact:true}).waitFor();}
 for(const [scene,cityId]of [['古城城內','gucheng'],['許昌市坊','xuchang']]){
  const room=scene==='許昌市坊'?'許昌・':'古城城內・';
  await jump(room+'道具店');await point('雜貨掌櫃').tap();await p.locator('#nextLine').tap();
  const before=await p.evaluate(()=>({coins:FiveVFiveGame.read().coins,pills:FiveVFiveGame.read().items.redHeartPill||0}));
  await p.locator('#menu[open] button').filter({hasText:/^赤心丹\s/}).tap();await menu('購買1個（30金幣）').tap();await p.reload();
  assert.deepEqual(await p.evaluate(()=>({coins:FiveVFiveGame.read().coins,pills:FiveVFiveGame.read().items.redHeartPill||0})),{coins:before.coins-30,pills:before.pills+1});
  await jump(room+'客棧');const coin=await p.evaluate(()=>FiveVFiveGame.read().coins),cost=await p.evaluate(id=>TownLodging.quote(id).total,cityId);await point('客棧掌櫃').tap();await menu('是').tap();await p.waitForFunction(()=>!document.querySelector('main').inert);await p.waitForTimeout(500);
  assert.equal(await p.evaluate(()=>FiveVFiveGame.read().coins),coin-cost);await p.reload();assert.equal(await p.evaluate(()=>FiveVFiveGame.read().coins),coin-cost);
  await jump(room+'編輯所');await point('編籍吏').tap();await menu('進入編輯候選隊伍').tap();await p.waitForURL(u=>!decodeURI(u.pathname).endsWith('徐州劇情.html'));assert(await p.locator('body').innerText());
  await p.goto(base+encodeURI('徐州劇情.html'));await p.locator('#place').getByText(room+'編輯所',{exact:true}).waitFor();
  console.log('PASS',scene,'shop purchase persists; inn charges once; editor entry and return preserves room');
 }
 assert.deepEqual(errors,[]);
 }finally{await browser.close();server.close();}
})().catch(e=>{console.error(e);server.close();process.exitCode=1;});
