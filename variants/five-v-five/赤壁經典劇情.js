'use strict';
// Additive episode: no reset of prior battles, achievements, inventory or dialogue.
window.RedCliffsEpic=(()=>{
 const D=RedCliffsEpicData,key='sgk-swallow-interface-preview-v1';
 const read=()=>JSON.parse(localStorage.getItem(key)||'{}');
 const progress=()=>read().storyEvents?.redCliffsEpic;
 const legacy=()=>{const s=read().storyEvents||{},p=s.redCliffsEscort;return !s.redCliffsEpic&&!!(p?.briefed||p?.prepared||p?.pending||p?.wonRun);};
 const readyForBattle=()=>legacy()||D.index(progress())===D.steps.length;
 const eligible=()=>window.SWALLOW_CAMPAIGN===true&&window.ChaisangCouncilUI?.completed()===true;
 function begin(){if(!eligible())return false;const s=read();if(!s.storyEvents.redCliffsEpic)s.storyEvents.redCliffsEpic={version:1,receipts:[]};localStorage.setItem(key,JSON.stringify(s));return true;}
 function advance(scene,id){if(!eligible())return false;const s=read(),next=D.advance(s.storyEvents.redCliffsEpic,scene,id);if(!next)return false;s.storyEvents.redCliffsEpic=next;localStorage.setItem(key,JSON.stringify(s));return true;}
 return {progress,legacy,readyForBattle,eligible,begin,advance};
})();
(()=>{
 const D=RedCliffsEpicData,M=RedCliffsEpic,U=RedCliffsEscortUI,old={...U};let api;
 const owns=n=>Object.hasOwn(D.scenes,n)&&M.eligible()&&D.canEnter(M.progress(),n);
 U.install=c=>{api=c;old.install(c);};
 U.ownsScene=n=>owns(n)||old.ownsScene(n);
 U.departurePoint=()=>{
  if(!M.eligible())return null;
  if(M.readyForBattle())return old.departurePoint();
  return ['議盟廳',69,65,()=>{if(api.state.scene!=='柴桑江營')return;M.begin();RedCliffsEscort.arrive();api.go(D.hall);}];
 };
 U.scene=n=>{
  const p=M.progress(),i=D.index(p),portrait=!!D.scenes[n]||(n==='赤壁水寨'&&!M.legacy()&&M.readyForBattle());
  if(typeof document==='object')document.body.dataset.redCliffsPortrait=portrait?'true':'false';
  if(!owns(n)){
   const s=old.scene(n);
   if(s&&!M.legacy()){
    if(!M.readyForBattle())return {image:'赤壁水寨-v1.webp',points:[['離開',50,91,()=>api.go(D.hall)],['軍士',42,39,()=>api.talk([['軍士','借箭、連環與風信尚未備齊，請回議盟廳接續。']])]]};
    s.image=RedCliffsEscort.won()?'赤壁經典/戰後江岸-直版-v2.webp':'赤壁經典/火燒連環船-直版-v2.webp';
    // Shared portrait landing coordinates also drive both handbook atlases.
    const positions=D.shorePositions;
    for(const point of s.points)if(positions[point[0]])[point[1],point[2]]=positions[point[0]];
    s.points.push(['觀江臺',...D.shorePositions['觀江臺'],()=>api.go(D.fire)]);
   }
   return s;
  }
  const d=D.scenes[n],points=d.exits.filter(e=>i>=e[4]).map(([label,x,y,to])=>[label,x,y,()=>{
   if(to==='赤壁水寨'&&!M.readyForBattle())return;
   api.go(to);
  }]);
  const step=D.steps[i];
  if(step&&step[1]===n)points.push([step[2],step[3],step[4],()=>api.talk(step[5],'red-cliffs-epic:'+step[0])]);
  else {const at=({[D.hall]:[49,65],[D.fleet]:[36,78],[D.fire]:[35,76],[D.boat]:[60,39],[D.dock]:[43,41],[D.altar]:[48,43]})[n];points.push(['軍情回顧',...at,()=>api.talk([['軍士',step?'接著請往'+step[1]+'，找'+step[2]+'。':'火攻號令已發，接應戰與清點仍在水寨。已完成的安排不再重領。']])]);}
  const image=n===D.boat?(i<4?'赤壁經典/草船待箭-直版-v2.webp':i<5?'赤壁經典/草船借箭-直版-v2.webp':'赤壁經典/草船滿箭-直版-v2.webp'):n===D.fire&&i>=14?'赤壁經典/火燒連環船-直版-v2.webp':d.image;
  return {image,points};
 };
 U.finish=action=>{
  if(!action?.startsWith('red-cliffs-epic:'))return old.finish(action);
  const a=api.state.active,id=action.slice('red-cliffs-epic:'.length);
  if(a?.action!==action||a.index!==a.lines.length-1||!M.advance(api.state.scene,id))throw Error('請完成當前交代後再接續。');
  api.end();api.render();return true;
 };
})();
