'use strict';
const checkPortrait=require('./check-classic-portrait-layout.cjs');
const assert=require('assert/strict'),fs=require('fs'),path=require('path'),os=require('os');
const {chromium}=require(path.join(os.homedir(),'.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright'));
const D=require('../variants/five-v-five/長坂經典資料.js');
process.env.PORT='43166';const server=process.env.LIVE?null:require('./serve.cjs'),base=process.env.LIVE||'http://127.0.0.1:43166/';
const out=path.resolve('.classic-verification');fs.mkdirSync(out,{recursive:true});
(async()=>{const browser=await chromium.launch({channel:'msedge'});try{for(const width of [390,1280])for(const edition of ['guide','swallow/guide']){
 const context=await browser.newContext({viewport:{width,height:844},isMobile:width===390,hasTouch:true,serviceWorkers:'block'}),page=await context.newPage();page.setDefaultTimeout(12000);const errors=[];
 page.on('pageerror',e=>{errors.push(e.message);console.error(edition+' '+width,e.message)});page.on('response',r=>{if(r.status()>=400)errors.push(r.status()+' '+r.url());});
 await page.goto(base+'app-icon-192.png');await page.evaluate(()=>{localStorage.setItem('sgk-swallow-interface-preview-v1','{"sentinel":"swallow"}');localStorage.setItem('three-kingdoms-interface-preview-v1','{"sentinel":"defense"}');});
 await page.goto(base+edition+'/'+encodeURI('劇情場景圖鑑.html'));await page.locator('#atlasChapter').selectOption('11');await page.locator('#search').fill('長坂橋頭');
 const card=page.locator('#groups .card').filter({has:page.getByRole('heading',{name:'長坂橋頭',exact:true})});assert.equal(await card.count(),1);
 const labels=await card.locator('.guide-screen .guide-marker').allTextContents();assert(labels.includes('林邊騎兵'));assert((await card.textContent()).includes('收兵斷橋'));assert.match(await card.locator('.badge').textContent(),edition==='guide'?/規劃/:/已實裝/);
 await card.getByText('進入長坂連續重測 →',{exact:true}).click();await page.locator('#place').getByText('坡下後隊',{exact:true}).waitFor();
 const point=n=>page.locator('#hotspots [data-name="'+n+'"]'),click=n=>point(n).click(),pick=n=>page.locator('#menu[open] button').getByText(n,{exact:true}).click();
 const finish=async()=>{for(let i=0;i<12;i++){if(await page.locator('#dialogue').isHidden())return;await page.locator('#nextLine').click();}throw Error('stuck');};
 await click('赴長坂橋頭');await pick('確認赴長坂橋頭');await click('橋頭軍士');await finish();
 for(const step of D.steps){await click(step.label);
  if(step.id==='first'){await page.locator('#classicStoryArt').waitFor();await checkPortrait(page);await page.screenshot({path:path.join(out,edition.replace('/','-')+'-'+width+'-橫矛.png')});await page.locator('#closeTalk').click();assert(await page.locator('#classicStoryArt').isHidden());await page.locator('#resume').click();await page.locator('#nextLine').click();await page.reload();await page.locator('#classicStoryArt').waitFor();}
  await finish();}
 assert.equal(await page.locator('#backdrop').getAttribute('src'),D.broken);await click('劉備');await finish();await click('驛使');await finish();await pick('關閉');assert(await point('赴柴桑').isVisible());
 await page.reload();await page.locator('#backdrop').evaluate(i=>i.decode());await page.screenshot({path:path.join(out,edition.replace('/','-')+'-'+width+'-斷橋.png')});
 const probe=await context.newPage();await probe.goto(base+'app-icon-192.png');assert.deepEqual(await probe.evaluate(()=>[localStorage.getItem('sgk-swallow-interface-preview-v1'),localStorage.getItem('three-kingdoms-interface-preview-v1')]),['{"sentinel":"swallow"}','{"sentinel":"defense"}']);await probe.close();
 await page.goto(base+edition+'/'+encodeURI('場景重測.html?scene=shu-11-3'));await page.waitForURL(u=>decodeURI(u.pathname).includes('長坂經典互動模擬'));
 await page.goto(base+edition+'/'+encodeURI('蜀線第11章攻略.html'));await page.getByText('進入長坂連續重測',{exact:true}).first().waitFor();
 assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth+1),false);assert.deepEqual(errors,[]);console.log('PASS '+edition+' '+width+': atlas cards, full continuous trial, reload, art, exits and formal-save isolation');await context.close();
 }}finally{await browser.close();server?.close();}})().catch(e=>{console.error(e);server?.close();process.exitCode=1;});
