'use strict';
const assert=require('node:assert/strict'),{chromium}=require(process.env.USERPROFILE+'/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright');
process.env.PORT='42773';const server=require('./serve.cjs');
(async()=>{let browser;try{
 browser=await chromium.launch({channel:'msedge',headless:true});const context=await browser.newContext({viewport:{width:390,height:844},serviceWorkers:'block'}),p=await context.newPage(),errors=[];p.on('pageerror',e=>errors.push(e.message));
 for(const edition of ['defense','swallow']){
  const base='http://127.0.0.1:42773/'+(edition==='defense'?'guide/':'swallow/guide/');
  await p.goto(base+'行旅手冊.html');await p.evaluate(()=>localStorage.setItem('handbook-reading-sentinel','unchanged'));
  await p.locator('#scenes a').filter({hasText:'蜀國主線・桃園到五丈原'}).click();await p.waitForLoadState();
  await p.locator('a[href$="?id=1-1"]').first().click();await p.waitForLoadState();
  assert.match(await p.locator('article[data-chapter="1-1"]').innerText(),/場所與人物/);assert.match(await p.locator('article[data-chapter="1-1"]').innerText(),/原版完整劇情順序/);
  assert.equal(await p.locator('#sceneTestBar').count(),0);
  await p.locator('#guideProductNav').getByRole('link',{name:'主線規劃',exact:true}).click();await p.waitForLoadState();
  assert.equal(await p.locator('[data-design-chapter]').count(),20);assert.equal(await p.locator('#sceneTestBar').count(),0);
  await p.goto(base+'蜀陣營主線架構.html#taoyuan');assert.equal(await p.locator('#taoyuan').count(),1);
  if(edition==='swallow'){await p.goto(base+'副章節劇情.html?id=6-2');assert.match(await p.locator('article[data-chapter="6-2"]').innerText(),/泗水/);assert.equal(await p.locator('#sceneTestBar').count(),0);}
  await p.goto(base+'行旅手冊.html#archive');assert.equal(await p.locator('#archive').isVisible(),true);assert.equal(await p.locator('#scenes').isVisible(),false);
  assert.equal(await p.evaluate(()=>localStorage.getItem('handbook-reading-sentinel')),'unchanged');
  await p.screenshot({path:'scripts/.handbook-reading-'+edition+'.png',fullPage:true});console.log('PASS mobile',edition,'main/detail/planning navigation, bookmark, reading isolated from simulator');
 }
 assert.deepEqual(errors,[]);
}finally{await browser?.close();server.close();}})().catch(e=>{console.error(e);process.exitCode=1});
