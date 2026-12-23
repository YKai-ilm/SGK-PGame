'use strict';
const assert=require('assert/strict'),fs=require('fs'),path=require('path'),os=require('os');
const {chromium}=require(path.join(os.homedir(),'.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright'));
const D=require('../variants/five-v-five/轅門經典資料.js');process.env.PORT='43167';const server=process.env.LIVE?null:require('./serve.cjs'),base=process.env.LIVE||'http://127.0.0.1:43167/';
const out=path.resolve('.yuanmen-verification');fs.mkdirSync(out,{recursive:true});
(async()=>{const browser=await chromium.launch({channel:'msedge'});try{for(const width of [390,1280])for(const edition of ['guide','swallow/guide']){
 const context=await browser.newContext({viewport:{width,height:844},isMobile:width===390,hasTouch:true,serviceWorkers:'block'}),page=await context.newPage();page.setDefaultTimeout(12000);const errors=[];page.on('pageerror',e=>errors.push(e.message));page.on('response',r=>{if(r.status()>=400)errors.push(r.status()+' '+r.url());});
 await page.goto(base+'app-icon-192.png');await page.evaluate(()=>{localStorage.setItem('sgk-swallow-interface-preview-v1','{"sentinel":"swallow"}');localStorage.setItem('three-kingdoms-interface-preview-v1','{"sentinel":"defense"}');});
 await page.goto(base+edition+'/'+encodeURI('劇情場景圖鑑.html'));await page.locator('#atlasChapter').selectOption('7');await page.locator('#search').fill('小沛議和轅門');
 const card=page.locator('#groups .card').filter({has:page.getByRole('heading',{name:'小沛議和轅門',exact:true})});assert.equal(await card.count(),1);
 const labels=await card.locator('.guide-screen .guide-marker').allTextContents();assert(labels.includes('中軍帳'));assert(labels.includes('離開'));assert.match(await card.locator('.badge').textContent(),edition==='guide'?/規劃/:/已實裝/);
 await card.getByText('進入轅門連續重測 →',{exact:true}).click();await page.locator('#place').getByText('小沛館舍',{exact:true}).waitFor();
 const point=n=>page.locator('#hotspots [data-name="'+n+'"]'),click=n=>point(n).click(),pick=n=>page.locator('#menu[open] button').getByText(n,{exact:true}).click();
 const finish=async()=>{for(let i=0;i<12;i++){if(await page.locator('#dialogue').isHidden())return;await page.locator('#nextLine').click();}throw Error('stuck');};
 assert.equal(await point('陳登').count(),0);
 for(const step of D.steps){
  const here=await page.locator('#place').textContent();
  if(step.scene===D.field&&here!==D.field){if(here===D.lodge){await click('回小沛');await click('議和轅門');}else await click('離開');}
  if(step.scene===D.tent&&here!==D.tent)await click('中軍帳');
  if(step.scene===D.lodge&&here!==D.lodge){if(here===D.tent)await click('離開');await click('離開');await click('進館舍');}
  await page.locator('#backdrop').evaluate(i=>i.decode());
  if(step.id==='council')await page.screenshot({path:path.join(out,edition.replace('/','-')+'-'+width+'-中軍帳.png')});
  await click(step.label);
  if(step.art){await page.locator('#classicStoryArt').waitFor();await page.locator('#classicStoryArt img').evaluate(i=>i.decode());await page.locator('#closeTalk').click();assert(await page.locator('#classicStoryArt').isHidden());await page.locator('#resume').click();}
  await page.locator('#nextLine').click();await page.reload();
  if(step.id==='hit'){await page.locator('#classicStoryArt').waitFor();assert.equal(await page.locator('#classicStoryArt img').getAttribute('src'),step.afterArt);await page.locator('#classicStoryArt img').evaluate(i=>i.decode());await page.screenshot({path:path.join(out,edition.replace('/','-')+'-'+width+'-中戟.png')});}
  await finish();
 }
 await click('陳登');await finish();await pick('關閉');await click('回小沛');assert(await point('往交界').isVisible());await click('議和轅門');await click('中軍帳');await click('軍吏');assert.match(await page.locator('#line').textContent(),/不重簽/);await finish();await click('離開');await click('離開');
 assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth+1),false);
 const probe=await context.newPage();await probe.goto(base+'app-icon-192.png');assert.deepEqual(await probe.evaluate(()=>[localStorage.getItem('sgk-swallow-interface-preview-v1'),localStorage.getItem('three-kingdoms-interface-preview-v1')]),['{"sentinel":"swallow"}','{"sentinel":"defense"}']);await probe.close();
 await page.goto(base+edition+'/'+encodeURI('場景重測.html?scene=shu-7-1'));await page.waitForURL(u=>decodeURI(u.pathname).includes('轅門經典互動模擬'));
 await page.goto(base+edition+'/'+encodeURI('蜀線第7章攻略.html'));await page.getByText('進入轅門連續重測',{exact:true}).first().waitFor();assert.deepEqual(errors,[]);
 console.log('PASS Yuanmen '+edition+' '+width+': atlas labels, nine-step game-owned simulation, rooms/returns, art/reload, legacy narrative and isolated storage.');await context.close();
 }}finally{await browser.close();server?.close();}})().catch(e=>{console.error(e);server?.close();process.exitCode=1;});
