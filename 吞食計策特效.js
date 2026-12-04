'use strict';
// 展示與實戰共用擬真序列；原始素材與生成提示保存在「吞食特效素材」。
window.SwallowStrategyEffect=(()=>{
 const base=document.currentScript?.src||location.href,clamp=v=>Math.max(0,Math.min(1,v));
 const ultimates=new Set(['火神計','水龍計','激石計']),index=new Map(),cache=new Map(),looks={};
 const flame={id:'練火',file:'吞食特效素材/練火序列-v1.png',columns:4,rows:2};
 index.set('練火計',{atlas:flame,row:0,frames:8,wholeAtlas:true});
 looks.練火計='擬真短焰：燃起、微擺、熄滅';
 for(const atlas of window.SwallowVfxAtlases||[])for(const spell of atlas.spells){index.set(spell.name,{...spell,atlas,frames:6});looks[spell.name]=spell.description;}
 const mode=d=>d.visualMode&&d.visualMode!=='auto'?d.visualMode:ultimates.has(d.name)?'ultimate':'normal';
 const duration=d=>mode(d)==='ultimate'?1200:800;
 async function prepare(d){
  const spec=index.get(d.name);if(!spec)return false;
  const key=spec.atlas.id;let entry=cache.get(key);
  if(entry?.failed){cache.delete(key);entry=null;}
  if(!entry){const image=new Image();entry={image,loaded:false};image.src=new URL(spec.atlas.file,base).href;
   entry.promise=image.decode().then(()=>{entry.loaded=true;return true;}).catch(()=>{entry.failed=true;return false;});cache.set(key,entry);
  }else{cache.delete(key);cache.set(key,entry);}
  const loaded=await entry.promise;
  // 僅保留最近三組已解碼圖片；全體施法共用圖片，不重複解碼。
  for(const [old,value]of cache){if(cache.size<=3)break;if(old!==key&&value.loaded)cache.delete(old);}
  return loaded;
 }
 function draw(c,p,to,d,s,central){
  const spec=index.get(d.name),entry=spec&&cache.get(spec.atlas.id);if(!entry?.loaded||p<=0||p>=1)return;
  const image=entry.image,cw=image.naturalWidth/spec.atlas.columns,ch=image.naturalHeight/spec.atlas.rows;
  const isFlame=d.name==='練火計',size=(central?157.5:isFlame?68:84)*s;
  const phase=clamp(p)*spec.frames,frame=Math.min(spec.frames-1,Math.floor(phase));
  // 短接換幀，不把整幀互溶拉成慢動作；淡出只留最後少量時間。
  const mix=frame<spec.frames-1?clamp(((phase-frame)-.82)/.18):0;
  const left=to.x-size/2,top=to.y+(central?size*.35:isFlame?27*s:25*s)-size*(isFlame?.89:.8);
  const part=(i,alpha)=>{if(alpha<=0)return;const col=i%spec.atlas.columns,row=spec.wholeAtlas?Math.floor(i/spec.atlas.columns):spec.row;c.save();c.globalAlpha*=alpha;const inset=spec.wholeAtlas||row===0?0:.07;c.drawImage(image,col*cw,row*ch+ch*inset,cw,ch*(1-inset),left,top+size*inset,size,size*(1-inset));c.restore();};
  c.save();c.globalAlpha*=Math.min(1,p*12,(1-p)*9);part(frame,1-mix);if(frame<spec.frames-1)part(frame+1,mix);c.restore();
 }
 function render(c,p,targets,d,scene){
  const s=Math.max(.6,Math.min(1.2,scene.width/500));
  if(mode(d)==='ultimate')draw(c,p,scene.center,d,s,true);
  else for(const target of targets)draw(c,p,target,d,s,false);
 }
 const ready=prepare({name:'練火計'});
 return {mode,duration,prepare,ready,render,looks,hasRaster:name=>index.has(name)};
})();
