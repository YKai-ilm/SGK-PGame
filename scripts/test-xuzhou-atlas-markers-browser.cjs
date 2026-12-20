'use strict';
const path=require('node:path'),os=require('node:os'),assert=require('node:assert/strict'),fs=require('node:fs');
const pw=require(path.join(os.homedir(),'.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright'));
const {points}=require('./xuzhou-atlas-markers.cjs');
process.env.PORT='43480';const server=process.env.LIVE?null:require('./serve.cjs'),base=process.env.LIVE||'http://127.0.0.1:43480/';
(async()=>{const b=await pw.chromium.launch({channel:'msedge',headless:true}),results=[];try{
 for(const edition of ['guide/','swallow/guide/'])for(const width of [1280,390]){
  const c=await b.newContext({viewport:{width,height:900},isMobile:width===390,hasTouch:width===390,serviceWorkers:'block'}),p=await c.newPage(),errors=[];p.on('pageerror',e=>errors.push(e.message));
  await p.goto(base+edition+encodeURI('劇情場景圖鑑.html'));await p.locator('#atlasChapter').selectOption('2');await p.locator('#atlasStoryFilters').getByRole('button',{name:'徐州點兵',exact:true}).click();
  const ids=['雲龍山',...Object.keys(points).filter(id=>edition.startsWith('swallow')||!id.startsWith('xuzhou-'))];
  for(const id of ids){
   const wrap=p.locator('#groups [data-guide-scene="'+id+'"]'),map=wrap.locator('.guide-screen');
   await map.locator('img').evaluate(i=>i.decode());
   const actual=await map.locator('[data-mark]').allTextContents();
   const expected=id==='雲龍山'?['？／大牛','華陀','村民','離開']:points[id].map(x=>x[0]);for(const label of expected)assert(actual.some(s=>s.includes(label)),id+' '+label);
   assert(!(await wrap.locator('..').innerText()).includes('尚無正式遊戲字卡配置'));
   if(id!=='雲龍山'){
    for(const mark of await map.locator('[data-mark]').all()){await mark.click();const info=await wrap.locator('.guide-info').textContent();assert(info.length>10);assert(!info.includes('常駐一般商人'));assert(!info.includes('劉母'));}
    const placement=await map.locator('[data-mark]').evaluateAll(es=>es.map(e=>({key:e.dataset.mark,left:parseFloat(e.style.left),top:parseFloat(e.style.top)})));for(const point of points[id])assert(placement.some(x=>x.key===point[5]&&x.left===point[1]&&x.top===point[2]));
   }
   await wrap.getByRole('button',{name:'放大查看',exact:true}).click();await p.locator('#zoom .guide-map img').evaluate(i=>i.decode());assert.equal(await p.locator('#zoom [data-mark]').count(),actual.length);await p.locator('#close').click();
  }
  await p.locator('#guideMode').selectOption('plain');assert.equal(await p.locator('.guide-screen [data-mark]:visible').count(),0);await p.locator('#guideMode').selectOption('annotated');
  const tea=p.locator('#groups [data-guide-scene="茶站"]');await tea.locator('.guide-screen').screenshot({path:'.tmp-xuzhou-tea-'+edition.replaceAll('/','-')+width+'.png'});
  if(edition.startsWith('swallow'))await p.locator('#groups [data-guide-scene="xuzhou-direction-post-road-guide"] .guide-screen').screenshot({path:'.tmp-xuzhou-road-'+width+'.png'});
  assert.deepEqual(errors,[]);results.push({edition,width,scenes:ids.length,status:'PASS'});console.log('PASS',edition,width,ids.length+' marked scenes');await c.close();
 }
 // Existing chapter 8 route: pins must obey the same action gates and preserve retreat/revisit logic.
 const c=await b.newContext({viewport:{width:390,height:844},serviceWorkers:'block'}),p=await c.newPage();await p.goto(base+'swallow/guide/'+encodeURI('蜀線第8章攻略.html'));
 const host=p.locator('#world-route'),choice=name=>host.locator('[data-route=choices]').getByRole('button',{name,exact:true}).click(),pin=name=>host.locator('[data-route=map]').getByRole('button',{name,exact:true}).click();
 for(const name of ['赴許都驛路','進許昌城內','去官署門前','入青梅庭','聽曹操與劉備','內侍：問東廊','由東廊往許都外驛','入驛舍','內侍：聽衣帶密信','回許都外驛','驛卒：驗赴徐州文書','出關走徐州方向驛道'])await choice(name);
 assert.equal(await host.locator('[data-route=map]').getByRole('button',{name:'往外驛',exact:true}).count(),0);await pin('驛卒');await pin('往外驛');await pin('車冑');await pin('迎敵');await pin('回驛道');await pin('往外驛');assert.equal(await host.locator('[data-route=map]').getByRole('button',{name:'迎敵',exact:true}).count(),0);await pin('集結岔路');assert.equal(await host.locator('[data-route=where]').textContent(),'徐州方向驛道');
 await c.close();results.push({edition:'swallow',route:'8-2/8-3',status:'PASS',checks:'問訊前不開外驛；戰後回訪不重打；普通返回不結算；集結岔路正式撤離'});
 fs.writeFileSync('.tmp-xuzhou-atlas-result.json',JSON.stringify({base,checks:results},null,2));
 }finally{await b.close();server?.close();}})().catch(e=>{console.error(e);server?.close();process.exitCode=1;});
