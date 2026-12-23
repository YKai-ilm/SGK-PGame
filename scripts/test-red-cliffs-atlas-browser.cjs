'use strict';
const assert=require('assert/strict'),path=require('path'),os=require('os'),fs=require('fs');
const {chromium}=require(path.join(os.homedir(),'.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright'));
process.env.PORT='43164';const server=process.env.LIVE?null:require('./serve.cjs'),origin=process.env.LIVE||'http://127.0.0.1:43164/';
(async()=>{const browser=await chromium.launch({channel:'msedge'});try{for(const width of [390,1280])for(const edition of ['guide','swallow/guide']){
 const page=await browser.newPage({viewport:{width,height:900},serviceWorkers:'block'}),errors=[];page.on('pageerror',e=>errors.push(e.message));page.on('response',r=>{if(r.status()>=400)errors.push(r.status()+' '+r.url());});
 await page.goto(origin+edition+'/'+encodeURI('劇情場景圖鑑.html'));await page.locator('#atlasChapter').selectOption('12');await page.locator('#search').fill('赤壁觀江臺');
 const card=page.locator('#groups .card');assert.equal(await card.count(),1);assert.equal(await card.locator('.guide-screen .guide-marker').count(),6);await card.locator('.guide-screen img').evaluate(i=>i.decode());
 assert.equal(await card.locator('.guide-paper').isVisible(),false); // The second marker set is the existing print-only layout.
 assert.match(await card.locator('.badge').textContent(),edition==='guide'?/規劃/:/已實裝/);
 assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth+1),false);
 for(const name of ['火燒連環船','戰後江岸']){
  await page.locator('#search').fill(name);const shore=page.locator('#groups .card').filter({has:page.getByRole('heading',{name,exact:true})});
  assert.equal(await shore.count(),1);const markers=shore.locator('.guide-screen .guide-marker');assert.equal(await markers.count(),5);
  const labels=await markers.allTextContents();assert(labels.includes(name==='戰後江岸'?'清點舟':'看接應舟'));assert.equal(labels.includes('赴華容'),name==='戰後江岸');
 }
 await page.locator('#search').fill('赤壁觀江臺');
 await card.locator('a').getByText('進入赤壁連續重測 →',{exact:true}).click();await page.locator('#hotspots button').first().waitFor();assert.equal(await page.locator('#place').innerText(),'柴桑議盟廳');
 await page.goto(origin+edition+'/'+encodeURI('場景重測.html?scene=shu-12-2'));await page.waitForURL(u=>decodeURI(u.pathname).includes('赤壁經典互動模擬'));
 await page.goto(origin+edition+'/'+encodeURI('蜀線第12章攻略.html'));const trial=page.getByRole('link',{name:'從議盟廳開始連續重測',exact:true});await trial.waitFor();assert.match(decodeURI(await trial.getAttribute('href')),/赤壁經典互動模擬\.html$/);
 assert.deepEqual(errors,[]);console.log('PASS '+edition+' '+width+' atlas chapter filter, six markers, edition status, direct/retest links and chapter guide');await page.close();
 }}finally{await browser.close();server?.close();}})().catch(e=>{console.error(e);server?.close();process.exitCode=1;});
