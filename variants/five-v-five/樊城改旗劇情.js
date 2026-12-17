'use strict';
window.FanchengEvacuationUI=(()=>{
 let api;
 const key='sgk-swallow-interface-preview-v1', rally='南道外・收隊處',gate='樊城南門外',prefix='fancheng-evacuation:';
 const phases=['arrived','flagged','listed','missing'];
 const read=()=>JSON.parse(localStorage.getItem(key)||'{}');
 const phase=(s=read())=>s.storyEvents?.fanchengEvacuation?.phase;
 const eligible=()=>window.SWALLOW_CAMPAIGN===true&&window.XinyeRetreatUI?.completed()===true;
 const ownsScene=name=>name===gate&&eligible()&&phases.includes(phase());
 const completed=()=>ownsScene(gate)&&phase()==='missing';
 const say=(who,line)=>api.talk([[who,line]]);
 const talk=(lines,next)=>api.talk(lines,prefix+next);
 function save(s,next){
  s.storyEvents.fanchengEvacuation={...s.storyEvents.fanchengEvacuation,phase:next};
  localStorage.setItem(key,JSON.stringify(s));
 }
 function departurePoint(){
  if(!eligible())return null;
  return ['赴樊城南門',40,25,()=>{
   if(!eligible()||api.state.scene!==rally)return;
   api.menu('赴樊城南門','往樊城南門外探問。也可暫留收隊處，原路仍能返回。',[
    ['確認赴樊城南門',()=>{if(!eligible()||api.state.scene!==rally)return;const s=read();if(!phases.includes(phase(s)))save(s,'arrived');api.go(gate);}],
    ['稍後再去',()=>{}]
   ]);
  }];
 }
 function scene(name){
  if(!ownsScene(name))return null;
  const now=phase();
  const points=[
   ['看閉門與城旗',32,28,()=>say('旁白','南門關閉，城頭的旗已更換；此處不能進城。')],
   ['看河岸',78,30,()=>say('旁白','河岸是離城百姓的集合方向，此處不渡河。')],
   ['回收隊處',50,91,()=>api.go(rally)],
   ...[window.ChangbanRescueUI?.departurePoint()].filter(Boolean)
  ];
  points.push(['斥候',23,43,()=>now==='arrived'?talk([
   ['斥候','城頭的旗上午還屬荊州，中午已經換了姓。'],
   ['斥候','後面的騎兵快追來了。']
  ],'flagged'):say('斥候','南門已易旗，後方有追騎；不必回城探問。')]);
  if(now!=='arrived')points.push(['劉備',86,47,()=>now==='flagged'?talk([
   ['劉備','護著百姓一道走。肯離家的先到河邊。'],
   ['劉備','留在城裡的，用另一份名冊記。']
  ],'listed'):say('劉備','離城與留城的分冊記下；河岸只是集合方向。')]);
  if(now==='listed'||now==='missing')points.push(['軍士',66,51,()=>now==='listed'?talk([
   ['軍士','隊尾少了糜夫人的車。'],
   ['軍士','有人在坡上見到旗標，不能只往大路找。']
  ],'missing'):say('軍士','目前只知車輛失聯和坡上旗標，人的下落尚未查明。')]);
  return {image:'樊城南門外-v1.webp',points};
 }
 function finish(action){
  if(!action?.startsWith(prefix))return false;
  const a=api.state.active,s=read(),now=phases.indexOf(phase(s)),next=action.slice(prefix.length);
  if(!ownsScene(api.state.scene)||a?.action!==action||a.index!==a.lines.length-1||now<0||phases[now+1]!==next)throw Error('請先完成樊城南門當前的交代。');
  save(s,next);api.end();api.render();
  if(next==='missing')api.notice('已記下缺車和坡上的旗標。人的下落尚未查明，可循原路回收隊處。');
  return true;
 }
 return {install:c=>api=c,ownsScene,departurePoint,scene,finish,completed};
})();
