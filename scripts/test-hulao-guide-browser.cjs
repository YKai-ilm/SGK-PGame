'use strict';
const checkPortrait=require('./check-classic-portrait-layout.cjs');
const assert=require('assert/strict'),fs=require('fs'),path=require('path'),os=require('os');
const {chromium}=require(path.join(os.homedir(),'.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright'));
const D=require('../variants/five-v-five/虎牢經典資料.js');
process.env.PORT='43168';const server=process.env.LIVE?null:require('./serve.cjs'),base=process.env.LIVE||'http://127.0.0.1:43168/';
const out=path.resolve('.hulao-verification');fs.mkdirSync(out,{recursive:true});
(async()=>{const browser=await chromium.launch({channel:'msedge'});try{for(const width of [360,390,1280])for(const edition of ['guide','swallow/guide']){
 const context=await browser.newContext({viewport:{width,height:width===360?640:844},isMobile:width===390,hasTouch:true,serviceWorkers:'block'}),page=await context.newPage();page.setDefaultTimeout(12000);const errors=[];
 page.on('pageerror',e=>{errors.push(e.message);console.error(edition+' '+width,e.message)});page.on('response',r=>{if(r.status()>=400)errors.push(r.status()+' '+r.url());});
 await page.goto(base+'app-icon-192.png');await page.evaluate(()=>{localStorage.setItem('sgk-swallow-interface-preview-v1','{"sentinel":"swallow"}');localStorage.setItem('three-kingdoms-interface-preview-v1','{"sentinel":"defense"}');});
 await page.goto(base+edition+'/'+encodeURI('劇情場景圖鑑.html'));await page.locator('#atlasChapter').selectOption('4');await page.locator('#search').fill('虎牢關關外');
 const card=page.locator('#groups .card').filter({has:page.getByRole('heading',{name:'虎牢關關外',exact:true})});assert.equal(await card.count(),1);
 assert((await card.textContent()).includes('關前戰況'));assert((await card.textContent()).includes('張飛'));assert.match(await card.locator('.badge').textContent(),edition==='guide'?/規劃/:/已實裝/);
 await card.getByText('進入虎牢連續重測 →',{exact:true}).click();await page.locator('#place').getByText('聯軍營地',{exact:true}).waitFor();
 const point=n=>page.locator('#hotspots [data-name="'+n+'"]'),click=n=>point(n).click(),pick=n=>page.locator('#menu[open] button').getByText(n,{exact:true}).click();
 const finish=async()=>{for(let i=0;i<12;i++){if(await page.locator('#dialogue').isHidden())return;await page.locator('#nextLine').click();}throw Error('stuck');};
 const close=async()=>{if(await page.locator('#menu[open] button').getByText('關閉',{exact:true}).isVisible())await pick('關閉');};
 await click('袁紹');await pick('聽取虎牢軍令');await finish();await close();await click('離開');await pick('任務：前往虎牢關前陣');
 await click('斥候');await finish();await click('呂布');await finish();
 for(const step of D.trio){await click(step.label);
  if(step.art){await page.locator('#classicStoryArt').waitFor();await checkPortrait(page);await page.screenshot({path:path.join(out,edition.replace('/','-')+'-'+width+'-'+step.id+'.png')});await page.locator('#closeTalk').click();assert(await page.locator('#classicStoryArt').isHidden());await page.locator('#resume').click();await page.locator('#nextLine').click();await page.reload();await page.locator('#classicStoryArt').waitFor();}
  await finish();}
 await pick('開始作戰');await page.reload();await pick('模擬撤退');assert.equal(await point('進入虎牢關').count(),0);
 await click('呂布');await pick('開始作戰');await pick('模擬敗退');assert.equal(await point('關前戰況').count(),0);
 await click('返回聯軍營地');await click('離開');await pick('任務：前往虎牢關前陣');await click('呂布');await pick('開始作戰');await pick('模擬勝利');assert.equal(await point('進入虎牢關').count(),0);
 await click('關前戰況');await checkPortrait(page);await finish();await click('進入虎牢關');await page.locator('#backdrop').evaluate(i=>i.decode());
 for(const n of ['兵舍','糧庫','軍械所','馬廄']){await click(n);await finish();}
 await page.screenshot({path:path.join(out,edition.replace('/','-')+'-'+width+'-關內.png')});await click('守備署');await page.locator('#backdrop').evaluate(i=>i.decode());await click('斥候');await page.locator('#nextLine').click();await page.reload();await finish();await close();
 await click('回關內');await click('返回關外');await click('返回聯軍營地');await click('袁紹');await finish();await close();assert(await page.evaluate(()=>DongHulao.progress().reported));
 await page.reload();await click('袁紹');await finish();assert(await page.evaluate(()=>DongHulao.progress().reported));assert.equal(await page.evaluate(()=>JSON.parse(localStorage.getItem('sgk-swallow-interface-preview-v1')).rewards.wallet.coins),0);
 const probe=await context.newPage();await probe.goto(base+'app-icon-192.png');assert.deepEqual(await probe.evaluate(()=>[localStorage.getItem('sgk-swallow-interface-preview-v1'),localStorage.getItem('three-kingdoms-interface-preview-v1')]),['{"sentinel":"swallow"}','{"sentinel":"defense"}']);await probe.close();
 await page.goto(base+edition+'/'+encodeURI('場景重測.html?scene=shu-4-4'));await page.waitForURL(u=>decodeURI(u.pathname).includes('虎牢經典互動模擬'));
 await page.goto(base+edition+'/'+encodeURI('蜀線第4章攻略.html'));await page.getByText('進入虎牢連續重測',{exact:true}).first().waitFor();
 assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth+1),false);assert.deepEqual(errors,[]);console.log('PASS '+edition+' '+width+': atlas, trio art, retreat/defeat/retry, victory-only entry, pass facilities/office/return and formal-save isolation');await context.close();
 }}finally{await browser.close();server?.close();}})().catch(e=>{console.error(e);server?.close();process.exitCode=1;});
