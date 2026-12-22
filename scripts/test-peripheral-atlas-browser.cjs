'use strict';
const assert=require('assert/strict'),fs=require('fs'),path=require('path'),os=require('os');
const {chromium}=require(path.join(os.homedir(),'.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright'));
const D=require('../周邊城池資料.js');process.env.PORT='43522';const server=process.env.LIVE?null:require('./serve.cjs'),origin=process.env.LIVE||'http://127.0.0.1:43522/';
(async()=>{const b=await chromium.launch({channel:'msedge',headless:true}),results=[];try{
 for(const width of [390,1280])for(const edition of ['guide','swallow/guide']){
  const p=await b.newPage({viewport:{width,height:900},serviceWorkers:'block'}),errors=[];p.on('pageerror',e=>errors.push(e.message));const base=origin+edition+'/';
  await p.addInitScript(()=>{delete Navigator.prototype.serviceWorker;});
  await p.goto(base+encodeURI('非劇情城池.html'));for(const d of D.towns)assert.equal(await p.locator('.city-entry[data-name="'+d.name+'"]:visible').count(),1);
  await p.locator('#townSearch').fill('壽春');assert.equal(await p.locator('.city-entry:visible').count(),1);assert.match(await p.locator('.city-entry:visible').textContent(),/九處設施/);
  await p.locator('.city-entry:visible a').getByText('查看本城圖鑑',{exact:true}).click();await p.locator('#groups .card').first().waitFor();assert.equal(await p.locator('#groups .card').count(),10);assert.equal(await p.locator('#groups .card').first().locator('.guide-screen .guide-marker').count(),10);
  assert.equal(await p.locator('[data-filter=壽春]').getAttribute('aria-pressed'),'true');
  await p.locator('#groups .card').first().locator('a').getByText('進入城內／設施試走 →',{exact:true}).click();await p.locator('#backdrop').evaluate(i=>i.decode());
  assert.equal(await p.locator('#hotspots button').count(),10);assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth>innerWidth+1),false);
  const overflow=await p.locator('#hotspots button').evaluateAll(bs=>bs.filter(b=>{const r=b.getBoundingClientRect(),range=document.createRange();range.selectNodeContents(b);return range.getBoundingClientRect().width>r.width-4;}).map(b=>b.textContent));assert.deepEqual(overflow,[]);
  if(width===1280)await p.screenshot({path:'.tmp-peripheral-atlas-'+edition.replaceAll('/','-')+'.png',fullPage:true});
  assert.deepEqual(errors,[]);results.push({edition,width,all25Listed:true,tenCardsEach:true,atlasToSimulation:true,labelsFit:true});await p.close();
 }
 console.log('PASS',results);fs.writeFileSync('.tmp-peripheral-atlas-results.json',JSON.stringify(results,null,2));
}finally{await b.close();server?.close();}})().catch(e=>{console.error(e);server?.close();process.exitCode=1;});

