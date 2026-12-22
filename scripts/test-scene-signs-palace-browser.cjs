'use strict';
const fs=require('fs'),path=require('path'),os=require('os'),assert=require('node:assert/strict');
const {chromium}=require(path.join(os.homedir(),'.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright'));
process.env.PORT='43537';const server=process.env.LIVE?null:require('./serve.cjs'),base=process.env.LIVE||'http://127.0.0.1:43537/';
(async()=>{const browser=await chromium.launch({channel:'msedge',headless:true}),results=[];try{
 for(const width of [390,1280])for(const edition of ['guide','swallow/guide']){
  const c=await browser.newContext({viewport:{width,height:900},serviceWorkers:'block'}),p=await c.newPage(),errors=[];p.on('pageerror',e=>errors.push(e.message));
  await p.addInitScript(()=>{localStorage.setItem('sgk-swallow-interface-preview-v1','{"sentinel":1}');localStorage.setItem('three-kingdoms-interface-preview-v1','{"sentinel":2}');});
  const go=n=>p.goto(base+edition+'/'+encodeURI(n));
  await go('天下輿圖攻略.html?place=長安');await p.locator('#terrain').evaluate(i=>i.decode());assert.equal(await p.locator('#locationName').textContent(),'長安');assert.equal(await p.locator('#markers .city').count(),80);
  assert.equal(await p.locator('#guideProductNav').count(),1);await p.locator('#placesButton').click();await p.locator('#placeSearch').fill('洛陽');await p.locator('#placeResults button').click();assert.equal(await p.locator('#locationName').textContent(),'洛陽');await p.locator('#zoomIn').click();await p.locator('#fit').click();
  await go('非劇情城池.html');assert.equal(await p.locator('#guideProductNav a').allTextContents().then(a=>a[a.indexOf('場景圖鑑')+1]),'非劇情城池');await p.locator('#townSearch').fill('北海');assert.equal(await p.locator('.city-entry:visible').count(),1);assert.match(await p.locator('.city-entry:visible').textContent(),/九處設施/);await p.locator('#townSearch').fill('');await p.locator('#townScope').selectOption('main');for(const city of ['桃源村','成都','北平','白帝城','長安'])assert.equal(await p.locator('.city-entry[data-name="'+city+'"]:visible').count(),1,city+' missing from existing scenes');
  if(edition==='guide'){await go('場景重測.html?scene=chengdu-town');await p.locator('.interior-map img').evaluate(i=>i.decode());assert.match(await p.locator('main').textContent(),/尚未開放正式/);await p.locator('.interior-map [data-scene-label=役所]').click();await p.locator('.interior-map img').evaluate(i=>i.decode());await p.locator('.interior-map [data-scene-label=回成都城內]').click();assert.equal(await p.locator('main h1').textContent(),'成都城內');}
  await go('劇情場景圖鑑.html?place=長安');await p.locator('#groups .card').first().waitFor();assert.equal(await p.locator('[data-filter="長安"]').getAttribute('aria-pressed'),'true');
  const issue=await p.locator('.guide-marker').evaluateAll(es=>es.filter(e=>{const r=e.getBoundingClientRect();if(!r.width)return false;const span=e.querySelector('span')||e,range=document.createRange();range.selectNodeContents(span);const t=range.getBoundingClientRect();return t.width>r.width-3||r.left<0||r.right>innerWidth;}).map(e=>e.textContent));assert.deepEqual(issue,[],'atlas label overflow');
  if(edition.startsWith('swallow'))for(const [id,name]of [['weiwater-road','渭水驛路'],['weiwater-office','渭水驛站・簿房']]){
   await go('場景重測.html?scene='+id);await p.locator('.wei-map img').evaluate(i=>i.decode());assert.equal(await p.evaluate(()=>WeiwaterPreviewState.state.scene),name);await p.reload();await p.locator('.wei-map img').evaluate(i=>i.decode());assert.equal(await p.evaluate(()=>WeiwaterPreviewState.state.scene),name);
  }
  for(const id of ['changanCourt','changanHall','council','luoyangCourt','luoCouncil','luoOffice']){
   await go('場景重測.html?scene=unification-'+id);await p.locator('.uni-map img').evaluate(i=>i.decode());
   const expected=await p.evaluate(id=>{const s=UnificationStory.scenes.find(s=>s.id===id);return {name:s.name,title:SceneSign.text(s.name),image:new URL(s.image,location.href).href};},id);
   assert.equal(await p.evaluate(()=>UnificationPreviewState.state.scene),expected.name,'entry must select requested scene '+id);assert.equal(await p.locator('main h2').textContent(),expected.title);assert.equal(await p.locator('.uni-map img').evaluate(i=>i.src),expected.image);
   assert(await p.locator('.uni-map button').getByText('離開',{exact:true}).count());assert(!/簿房|城署|議事署/.test(expected.title));
   await p.reload();await p.locator('.uni-map img').evaluate(i=>i.decode());assert.equal(await p.evaluate(()=>UnificationPreviewState.state.scene),expected.name,'same-entry reload');
   if(id==='luoCouncil'&&width===390&&edition.startsWith('swallow'))await p.locator('.uni-map').screenshot({path:'.tmp-palace-final-luoyang.png'});
   const overflow=await p.evaluate(()=>document.documentElement.scrollWidth>innerWidth+1);assert(!overflow,id+' page overflow');
  }
  await p.locator('[aria-label="秋營交班"]').selectOption('hold');
  const other=edition==='guide'?'swallow/guide':'guide';await p.goto(base+other+'/'+encodeURI('場景重測.html?scene=unification-luoOffice'));await p.locator('.uni-map img').evaluate(i=>i.decode());assert.equal(await p.locator('[aria-label="秋營交班"]').inputValue(),'withdraw','editions must keep separate replay sessions');
  assert.equal(await p.evaluate(()=>localStorage.getItem('sgk-swallow-interface-preview-v1')),'{"sentinel":1}');assert.equal(await p.evaluate(()=>localStorage.getItem('three-kingdoms-interface-preview-v1')),'{"sentinel":2}');assert.deepEqual(errors,[]);results.push({edition,width,mapNodes:80,palaceScenes:6,labelsFit:true,savesUntouched:true,entryAndEditionIsolated:true});await c.close();
 }
 fs.writeFileSync('.tmp-scene-signs-palace-results.json',JSON.stringify(results,null,2));console.log('PASS',JSON.stringify(results));
}finally{await browser.close();server?.close();}})().catch(e=>{console.error(e);server?.close();process.exitCode=1;});
