'use strict';
const fs=require('node:fs'),path=require('node:path'),os=require('node:os'),assert=require('node:assert/strict');
const pw=require(path.join(os.homedir(),'.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright'));
const catalog=require('./later-atlas-markers.json').scenes;
process.env.PORT='43482';const server=process.env.LIVE?null:require('./serve.cjs'),base=process.env.LIVE||'http://127.0.0.1:43482/';
(async()=>{const b=await pw.chromium.launch({channel:'msedge',headless:true}),results=[];try{
 for(const edition of ['guide/','swallow/guide/'])for(const width of [1280,390]){
  const swallow=edition.startsWith('swallow'),c=await b.newContext({viewport:{width,height:900},isMobile:width===390,hasTouch:width===390,serviceWorkers:'block'}),p=await c.newPage(),errors=[];
  p.on('pageerror',e=>errors.push(e.message));p.setDefaultTimeout(12000);
  await p.addInitScript(()=>{let value;Object.defineProperty(window,'SceneAtlasNavigation',{get:()=>value,set:v=>{value=v;const create=v.create;v.create=function(s){window.AtlasUnderTest=s;return create.apply(this,arguments);};}});});
  await p.goto(base+edition+encodeURI('劇情場景圖鑑.html'));await p.locator('#groups .card').first().waitFor();
  const all=await p.evaluate(()=>AtlasUnderTest.map(s=>({id:s.id,status:s.status,group:s.group,stages:s.atlasStages,image:s.image,art:s.atlasIllustration,points:StoryGuidePoints[s.id]||[],notes:(StoryGuidePoints[s.id]||[]).map(x=>XuzhouGuideNotes[x[5]])})));
  assert.equal(new Set(all.map(s=>s.id)).size,all.length,'scene IDs unique');
  const expected=Object.keys(catalog).filter(id=>swallow||catalog[id].shared||['陳留','聯軍營地','接應前線'].includes(id)||id.startsWith('陳留・'));
  for(const id of expected){const s=all.find(s=>s.id===id);assert(s,id);assert(s.points.length,id);assert(s.notes.every(x=>typeof x==='string'&&x.length>5),id);for(const row of catalog[id].points)assert(s.notes.some(note=>note.includes(row.name+'：')),id+' '+row.name);}
  assert.equal(await p.locator('#shu-main-gallery').count(),0,'no unfiltered duplicate gallery');
  if(swallow){assert.equal(all.filter(s=>s.art).length,20);assert.equal(all.find(s=>s.id==='xiapi-waterfront').status,'素材預覽／水岸候選');assert.match(all.find(s=>s.id==='beiping-gate-atlas').status,/規劃中/);}
  for(let chapter=3;chapter<=(swallow?20:4);chapter++){
   await p.locator('#atlasChapter').selectOption(String(chapter));
   const names=await p.locator('#groups .card h3').allTextContents();assert(names.length,'chapter '+chapter);
   const ids=await p.locator('#groups [data-guide-scene]').evaluateAll(es=>es.map(e=>e.dataset.guideScene));
   for(const id of expected.filter(id=>all.find(s=>s.id===id).stages.some(x=>parseInt(x)===chapter)))assert(ids.includes(id),id+' absent in chapter '+chapter);
   if(chapter===4){const places=await p.locator('#filters button:visible').allTextContents();assert(places.includes('陳留'));if(swallow)for(const n of ['汜水關','虎牢關'])assert(places.includes(n));assert((await p.locator('#atlasStoryFilters button:visible').allTextContents()).includes('討董會盟'));}
   for(const id of ids.filter(id=>expected.includes(id))){
    const wrap=p.locator('#groups [data-guide-scene="'+id+'"]'),map=wrap.locator('.guide-screen');
    await map.locator('img').evaluate(i=>i.decode());
    // Every marker is clickable and has its own text, even when multiple phases share the position.
    const response=await wrap.evaluate(el=>{const info=el.querySelector('.guide-info'),out=[];for(const button of el.querySelectorAll('.guide-screen [data-mark]')){button.click();out.push({key:button.dataset.mark,text:info.textContent});}return out;});
    assert(response.every(x=>x.text.length>5&&!x.text.includes('劉母')),'wrong fallback '+id);
    const rects=await map.locator('[data-mark]').evaluateAll(es=>es.map(e=>{const r=e.getBoundingClientRect(),m=e.closest('.guide-map').getBoundingClientRect();return {name:e.textContent,left:r.left-m.left,right:r.right-m.left,top:r.top-m.top,bottom:r.bottom-m.top,width:m.width,height:m.height};}));
    assert(rects.every(r=>r.left>=-1&&r.right<=r.width+1&&r.top>=0&&r.bottom<=r.height+1),'off-map label '+id);
   }
   // An illustration must not leak into other chapters, nor appear as a formal location.
   if(swallow){const arts=await p.locator('#groups .card').evaluateAll(es=>es.filter(e=>e.querySelector('h3').textContent.endsWith('原事件圖')).map(e=>e.querySelector('.atlas-stage-note').textContent));assert(arts.every(t=>t.includes('：'+chapter+'-')));}
  }
  for(const id of ['廣宗敵陣','廣宗軍前','廣宗攻城口','黃巾藏營',...(swallow?['sishui-approach-atlas','xiaopei-lodge-continuous','nanzhong-hill-stockade-live','wuzhang-autumn-camp-live']:['陳留','聯軍營地'])]){
   await p.locator('#atlasChapter').selectOption('');await p.locator('#search').fill(all.find(s=>s.id===id)?.id==='陳留'?'陳留':(await p.evaluate(id=>AtlasUnderTest.find(s=>s.id===id).name,id)));
   const wrap=p.locator('#groups [data-guide-scene="'+id+'"]');await wrap.getByRole('button',{name:'放大查看',exact:true}).click();await p.locator('#zoom .guide-map img').evaluate(i=>i.decode());
   const count=await p.locator('#zoom [data-mark]').count();assert.equal(count,all.find(s=>s.id===id).points.length);await p.locator('#zoom [data-mark]').first().click();
   await p.locator('#zoom .guide-map').screenshot({path:'.tmp-later-'+id+'-'+width+'.png'});await p.locator('#close').click();await p.locator('#search').fill('');
  }
  await p.locator('#atlasChapter').selectOption(swallow?'7':'4');await p.locator('#guideStatusFilters').getByRole('button',{name:'已實裝',exact:true}).click();
  const statuses=await p.locator('#groups .badge').allTextContents();assert(statuses.length);assert(statuses.every(s=>s==='已實裝'));
  if(!swallow){await p.locator('#atlasChapter').selectOption('7');const shown=await p.locator('#groups .card h3').allTextContents();assert(!shown.some(n=>/下邳|白門樓/.test(n)),'Defense chapter7 remains unimplemented; existing Xuzhou is still a formal city');}
  assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));assert.deepEqual(errors,[]);
  results.push({edition,width,scenes:expected.length,chapters:swallow?'3–20':'3–4',status:'PASS'});console.log('PASS',edition,width,expected.length);await c.close();
 }
 fs.writeFileSync('.tmp-later-atlas-results.json',JSON.stringify({base,results},null,2));
 }finally{await b.close();server?.close();}})().catch(e=>{console.error(e);server?.close();process.exitCode=1;});
