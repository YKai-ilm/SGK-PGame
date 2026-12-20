'use strict';
// Atlas overview only. Keep game coordinates and event gates in their original modules.
window.LaterAtlasMarkers={
 install(scenes,catalog){
  const notes=window.XuzhouGuideNotes||(window.XuzhouGuideNotes={});
  const overview=window.XuzhouAtlasSceneIDs||(window.XuzhouAtlasSceneIDs=[]);
  const conditional=window.XuzhouAtlasConditional||(window.XuzhouAtlasConditional=new Set());
  window.LaterAtlasSceneIDs=[];
  window.LaterAtlasSummaries={};
  for(const s of scenes){
   const data=catalog[s.id];
   if(!data)continue;
   const clusters=[];
   for(const p of data.points){
    // Successive stages often replace the card at the same spot. Show one readable overview.
    let cluster=clusters.find(c=>Math.abs(c.x-p.x)<=6&&Math.abs(c.y-p.y)<=3.2);
    if(!cluster)clusters.push(cluster={x:p.x,y:p.y,items:[]});
    cluster.items.push(p);
   }
   StoryGuidePoints[s.id]=clusters.map((c,i)=>{
    const names=[...new Set(c.items.map(p=>p.name))],name=names[0]+(names.length>1?'…':'');
    const key='later:'+s.id+':'+i;
    notes[key]=c.items.map(p=>p.name+'：'+p.note).join('\n\n');
    if(c.items.some(p=>p.conditional)||c.items.length>1)conditional.add(key);
    const width=Math.max(12,Math.min(23,name.length*2.5+4));
    return [name,c.x,c.y,width,3.6,key];
   });
   overview.push(s.id);window.LaterAtlasSceneIDs.push(s.id);window.LaterAtlasSummaries[s.id]=data.summary;
   s.npc=[...new Set(data.points.filter(p=>p.kind!=='route').map(p=>p.name))].join('、');
  }
  // Existing city/pass markers already carry correct notes; never show the old Liu-mother fallback.
  for(const s of scenes)if((StoryGuidePoints[s.id]||[]).some(p=>p[5]?.startsWith('interior:')))overview.push(s.id);
 }
};
