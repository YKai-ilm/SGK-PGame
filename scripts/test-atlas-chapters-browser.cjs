'use strict';
const path=require('node:path'),os=require('node:os'),assert=require('node:assert/strict'),fs=require('node:fs');
const pw=require(path.join(os.homedir(),'.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright'));
process.env.PORT='43479';const server=process.env.LIVE?null:require('./serve.cjs'),base=process.env.LIVE||'http://127.0.0.1:43479/';
(async()=>{const browser=await pw.chromium.launch({channel:'msedge',headless:true}),results=[];try{
 for(const edition of ['guide/','swallow/guide/'])for(const width of [1280,390]){
  const c=await browser.newContext({viewport:{width,height:900},isMobile:width===390,hasTouch:width===390,serviceWorkers:'block'}),p=await c.newPage(),errors=[];
  p.setDefaultTimeout(12000);p.on('pageerror',e=>errors.push(e.message));
  await p.goto(base+edition+encodeURI('劇情場景圖鑑.html'));await p.locator('#groups .card').first().waitFor();
  const main=p.locator('#atlasChapter'),sub=p.locator('#atlasSubchapter');
  const visible=()=>p.locator('.atlas-categories button:visible').allTextContents();
  const names=()=>p.locator('#groups .card h3').allTextContents();
  const original=await p.evaluate(()=>StorySceneGuide.places.map(s=>({id:s.id,status:s.status})));
  assert.equal(await p.locator('#groups .card').count()>=original.length,true,'all existing scenes retained');
  assert(!(await visible()).includes('桃園起兵'));
  await main.selectOption('1');assert((await visible()).includes('桃園聚義'));
  await sub.selectOption('1-2');assert((await names()).includes('桃園三結義・盟誓插畫'));
  await main.selectOption('2');assert((await visible()).includes('徐州'));assert((await visible()).includes('徐州點兵'));
  await p.locator('#atlasStoryFilters').getByRole('button',{name:'徐州點兵',exact:true}).click();
  for(const name of ['雲龍山','糧道谷關','茶站','盜糧匪寨・黑風寨'])assert((await names()).includes(name),name);
  assert(!(await names()).includes('徐州內城'));
  if(edition.startsWith('swallow')){for(const name of ['徐州方向驛道','徐州外驛（封城）'])assert((await names()).includes(name));assert.match(await p.locator('#groups').innerText(),/8-3/);}
  await sub.selectOption('2-4');assert.deepEqual((await names()).filter(n=>/雲龍山|糧道/.test(n)),['雲龍山']);assert(!(await names()).includes('徐州外驛（封城）'));
  await main.selectOption('3');for(const name of ['長社','廣宗','宛城','宛城礦洞','下曲陽','黃巾烽火'])assert((await visible()).includes(name),name);
  await sub.selectOption('3-2');assert(!(await visible()).includes('長社'));assert((await visible()).includes('宛城礦洞'));
  await p.locator('#filters').getByRole('button',{name:'宛城礦洞',exact:true}).click();assert.equal((await names()).length,19);assert((await names()).every(n=>n.startsWith('宛城礦洞・')));
  await p.locator('#atlasStoryFilters').getByRole('button',{name:'黃巾烽火',exact:true}).click();assert((await names()).includes('宛城・韓忠開門投降'));assert(!(await names()).includes('宛城城內'));
  await main.selectOption('4');assert((await visible()).includes('陳留'));assert((await visible()).includes('討董會盟'));
  if(edition.startsWith('swallow')){
   for(const name of ['汜水關','虎牢關'])assert((await visible()).includes(name));
   await sub.selectOption('4-3');assert(!(await visible()).includes('虎牢關'));
   await p.locator('#filters').getByRole('button',{name:'汜水關',exact:true}).click();assert((await names()).includes('汜水關關內'));assert((await names()).includes('汜水關關外'));
   await p.locator('#search').fill('關內');assert.equal((await names()).length,1);
   await p.locator('#groups .card').getByRole('link',{name:'測試此場景劇情 →',exact:true}).click();await p.locator('.interior-map img').evaluate(i=>i.decode());await p.goBack();
   await main.selectOption('5');await p.locator('#search').fill('');for(const name of ['北平','白狼坡','平原','北地結援'])assert((await visible()).includes(name));
   await main.selectOption('14');for(const name of ['涪城','葭萌關','雒城'])assert((await visible()).includes(name));
   await main.selectOption('16');assert((await visible()).includes('陽平關'));
  }else {assert(!(await visible()).includes('汜水關'),'no unimplemented Swallow-only scenes added to Defense');}
  await main.selectOption('3');await p.locator('#guideStatusFilters').getByRole('button',{name:'已實裝',exact:true}).click();assert.equal(await p.locator('#guideStatusFilters button.active').textContent(),'已實裝');
  const dims=await p.evaluate(()=>({width:innerWidth,scroll:document.documentElement.scrollWidth,tools:document.querySelector('.tools').getBoundingClientRect().height}));assert(dims.scroll<=width+1);assert(dims.tools<(width===390?760:510));
  const boxes=await p.locator('.atlas-search-row,.atlas-chapter-row,.atlas-status-row,.atlas-categories').evaluateAll(es=>es.map(e=>{const r=e.getBoundingClientRect();return {top:r.top,bottom:r.bottom};}));for(let i=1;i<boxes.length;i++)assert(boxes[i-1].bottom<=boxes[i].top);
  await p.locator('.tools').screenshot({path:path.join(__dirname,'../.tmp-atlas-chapter-'+(edition.startsWith('swallow')?'swallow':'defense')+'-'+width+'.png')});
  await main.selectOption('');await p.locator('#guideStatusFilters').getByRole('button',{name:'全部',exact:true}).click();
  const retained=await p.evaluate(()=>StorySceneGuide.places.map(s=>({id:s.id,status:s.status})));assert.deepEqual(retained,original,'filters must not change implementation status');
  // All registered thumbnails are real preserved assets, including the added chapter 5 references.
  const assets=await p.locator('#groups .thumb img').evaluateAll(es=>es.map(e=>e.src));for(const url of new Set(assets)){const r=await c.request.get(url);assert.equal(r.status(),200,url);}
  assert.deepEqual(errors,[]);results.push({edition,width,assets:assets.length,result:'PASS',chapter3ControlsHeight:dims.tools});console.log('PASS',edition,width);await c.close();
 }
 fs.writeFileSync(path.join(__dirname,'../.tmp-atlas-chapters-result.json'),JSON.stringify({base,checks:results},null,2));
 }finally{await browser.close();server?.close();}
})().catch(e=>{console.error(e);server?.close();process.exitCode=1;});
