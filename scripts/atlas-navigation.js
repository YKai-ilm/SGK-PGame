'use strict';
// Chapter selection narrows the independent location and non-city story categories.
window.SceneAtlasNavigation={
 create(scenes,chapters){
  const byId=id=>document.getElementById(id),main=byId('atlasChapter'),sub=byId('atlasSubchapter');
  for(const s of scenes){const m=SceneAtlasClassification.classify(s);s.atlasKind=m.kind;s.atlasStages=[...m.stages];s.atlasBrowseChapters=m.browseChapters||[];s.group=m.group;}
  const stageOrder=new Map(chapters.flatMap(c=>c.stages).map((s,i)=>[s.id,i]));
  const rank=s=>Math.min(...s.atlasStages.map(id=>stageOrder.get(id)??999),999);
  // Stable ordering keeps rooms next to their exterior and cave zones in route order.
  const groups=[...new Set(scenes.slice().sort((a,b)=>rank(a)-rank(b)).map(s=>s.group))];
  const kind=g=>scenes.find(s=>s.group===g).atlasKind;
  const hasChapter=(s,id)=>s.atlasBrowseChapters.includes(String(id))||s.atlasStages.some(stage=>stage.split(/[-・]/)[0]===String(id));
  const matches=s=>(!main.value||hasChapter(s,main.value))&&(!sub.value||s.atlasStages.includes(sub.value));
  const option=(value,text)=>{const o=document.createElement('option');o.value=value;o.textContent=text;return o;};
  main.append(option('','全部章節'));
  for(const c of chapters)if(scenes.some(s=>hasChapter(s,c.id)))main.append(option(c.id,'第 '+c.id+' 章・'+c.title));
  function fillSub(){sub.replaceChildren(option('','全部副章節'));const cs=chapters.filter(c=>!main.value||String(c.id)===main.value);for(const c of cs)for(const s of c.stages)if(scenes.some(scene=>scene.atlasStages.includes(s.id)))sub.append(option(s.id,s.id+' '+s.title));}
  fillSub();
  return {
   groups,matches,
   caption:g=>kind(g)==='story'?'非城場景與劇情・各圖保留原副章節關聯':kind(g)==='material'?'共用或保留素材，不代表獨立可玩場所':'獨立場所・城鎮、關卡、洞窟或特殊地點',
   stageLabel:s=>s.atlasStages.map(id=>{const stage=chapters.flatMap(c=>c.stages).find(x=>x.id===id);return id+' '+(stage?.title||'');}).join('、'),
   append(g,b){byId(g==='全部'?'atlasAll':kind(g)==='story'?'atlasStoryFilters':kind(g)==='material'?'atlasMaterialFilters':'filters').append(b);},
   refresh(){
    for(const b of document.querySelectorAll('.atlas-categories [data-filter]'))b.hidden=b.dataset.filter!=='全部'&&!scenes.some(s=>s.group===b.dataset.filter&&matches(s));
    for(const row of document.querySelectorAll('.atlas-category-row'))row.hidden=![...row.querySelectorAll('[data-filter]')].some(b=>!b.hidden);
   },
   bind(render,reset){main.onchange=()=>{fillSub();reset();render();};sub.onchange=()=>{reset();render();};}
  };
 }
};
