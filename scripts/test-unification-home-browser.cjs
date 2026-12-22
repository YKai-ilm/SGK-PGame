'use strict';
const fs=require('fs'),path=require('path'),os=require('os'),assert=require('node:assert/strict');
const {chromium}=require(path.join(os.homedir(),'.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright'));
const M=require('../variants/five-v-five/一統續篇資料.js'),{run,prior}=require('./test-unification.cjs');
process.env.PORT='43527';const server=require('./serve.cjs'),base='http://127.0.0.1:43527/swallow/';
(async()=>{const browser=await chromium.launch({channel:'msedge',headless:true});try{
 const saves=await require('./city-interior-test-fixture.cjs')(),pk='sgk-swallow-interface-preview-v1',ck='sgk-swallow-xuzhou-story-v1',profile=JSON.parse(saves[pk]);profile.storyEvents.unification=run();saves[pk]=JSON.stringify(profile);
 const page=await browser.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true,serviceWorkers:'block'}),errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.addInitScript(({saves,prior})=>{if(!sessionStorage.getItem('home-seed')){for(const[k,v]of Object.entries(saves))localStorage.setItem(k,v);sessionStorage.setItem('home-seed','1');}let v;Object.defineProperty(window,'WeiwaterUI',{configurable:true,get:()=>v,set:n=>{v=n;v.result=()=>prior;}});},{saves,prior});
 await page.goto(base+encodeURI('徐州劇情.html'));
 const records=[];
 for(const s of M.scenes.filter(s=>s.service?.facility==='役所')){
  await page.evaluate(({ck,name})=>{const c=JSON.parse(localStorage.getItem(ck));c.scene=name;c.active=null;localStorage.setItem(ck,JSON.stringify(c));},{ck,name:s.name});await page.reload();
  const before=await page.evaluate(pk=>JSON.parse(localStorage.getItem(pk)).storyEvents.unification,pk);
  await page.goto(base+encodeURI('主介面流程預覽.html'));
  await page.locator('#content [data-page="journey"]').tap();assert.match(await page.locator('#content').innerText(),new RegExp(s.name));
  await page.locator('#depart').tap();await page.waitForURL(/徐州|%E5%BE%90/);assert.equal(await page.evaluate(ck=>JSON.parse(localStorage.getItem(ck)).scene,ck),s.name);
  await page.locator('#hotspots [data-name="役吏"]').tap();await page.getByRole('button',{name:'整編隊伍',exact:true}).tap();await page.getByRole('button',{name:'進入編輯候選隊伍',exact:true}).tap();await page.waitForURL(/storyTeam=1/);
  assert(await page.evaluate(()=>SwallowRoster.canEdit()),s.name+' office not editable');assert(!await page.locator('#armyFormation').isDisabled());
  await page.locator('#armyFormation').selectOption('line');await page.locator('#applyFormation').tap();assert.equal(await page.evaluate(()=>FiveVFiveGame.read().formation),'line');
  await page.locator('#returnOffice').tap();await page.waitForURL(/徐州|%E5%BE%90/);assert.equal(await page.evaluate(ck=>JSON.parse(localStorage.getItem(ck)).scene,ck),s.name);
  assert.deepEqual(await page.evaluate(pk=>JSON.parse(localStorage.getItem(pk)).storyEvents.unification,pk),before);
  records.push(s.name);
 }
 // A URL alone must not unlock editing outside a real office.
 await page.evaluate(ck=>{const c=JSON.parse(localStorage.getItem(ck));c.scene='長安主街';c.active=null;localStorage.setItem(ck,JSON.stringify(c));},ck);
 await page.goto(base+encodeURI('主介面流程預覽.html?storyTeam=1'));assert(!await page.evaluate(()=>SwallowRoster.canEdit()));
 assert.deepEqual(errors,[]);fs.writeFileSync('.tmp-unification-home.json',JSON.stringify({offices:records,homeResume:true,roundtrip:true,noStreetEditing:true,errors},null,2));console.log('PASS home resume and six real offices',records);
 }finally{await browser.close();server.close();}})().catch(e=>{console.error(e);server.close();process.exitCode=1;});
