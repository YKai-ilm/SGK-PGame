'use strict';
window.XinyeReliefUI=(()=>{
 let api;
 const key='sgk-swallow-interface-preview-v1',prefix='xinye-relief:',camp='汝南營地',road='新野鄉路';
 const phases=['departed','agreed','heard'];
 const read=()=>JSON.parse(localStorage.getItem(key)||'{}');
 const phase=(s=read())=>s.storyEvents?.xinyeRelief?.phase;
 const eligible=()=>window.SWALLOW_CAMPAIGN===true&&window.RunanSupportUI?.completed()===true;
 const ownsScene=name=>name===road&&eligible()&&phases.includes(phase());
 const completed=()=>eligible()&&phase()==='heard';
 const say=(who,line)=>api.talk([[who,line]]);
 const talk=(lines,next)=>api.talk(lines,prefix+next);
 const move=name=>()=>api.go(name);
 function save(s,next){s.storyEvents.xinyeRelief={phase:next};localStorage.setItem(key,JSON.stringify(s));}
 function departurePoint(){
  if(!eligible())return null;
  return ['赴新野',77,14,()=>{
   if(!eligible()||api.state.scene!==camp)return;
   api.menu('新野安民','劉荊州已邀請前往新野。這次只往新野鄉路了解百姓安置和穀倉外的情況，不直接進城。',[
    ['確認赴新野',()=>{if(!eligible()||api.state.scene!==camp)return;const s=read();if(!phases.includes(phase(s)))save(s,'departed');api.go(road);}],
    ['稍後再去',()=>{}]
   ]);
  }];
 }
 function scene(name){
  if(!ownsScene(name))return null;
  const now=phase(),points=[
   ['回汝南',50,91,move(camp)],
   ['看田埂',37,29,()=>say('旁白','田埂可供走訪查看。田地由百姓耕作，不在這裡徵糧或調兵。')],
   ['劉表',22,41,()=>now==='departed'?talk([
    ['劉表','我能給你的是新野立足之地，不能替你清完屯糧、營防和失散的戶籍。'],
    ['劉備','今春寧少兩隊兵，也要先讓幾片田有人下種。']
   ],'agreed'):say('劉備','劉荊州已說明新野的安排。先把沿路百姓的情況問清，再談別的。')]
  ];
  if(now!=='departed')points.push(['徐庶',67,45,()=>now==='agreed'?talk([
   ['徐庶','看穀倉外的車印。有一隊是鄉車不是軍車，請別將他們當敵。'],
   ['劉備','只記下鄉車走的方向，不擾百姓。鄉路先看清，城內整備可自行安排。']
  ],'heard'):say('徐庶','穀倉外是鄉車走過的痕跡。妥當後可自選去隆中；南道須等隆中的事談完。')]);
  const visit=window.LongzhongVisitsUI?.departurePoint();if(visit)points.push(visit);
  const south=window.XinyeRetreatUI?.departurePoint();if(south)points.push(south);
  return {image:'新野鄉路-v1.webp',points};
 }
 function finish(action){
  if(!action?.startsWith(prefix))return false;
  const next=action.slice(prefix.length),s=read(),active=api.state.active;
  const before=next==='agreed'?'departed':next==='heard'?'agreed':null;
  if(!before||!ownsScene(road)||api.state.scene!==road||phase(s)!==before||active?.action!==action||active.index!==active.lines.length-1)
   throw Error('請先完成新野鄉路當前的交代。');
  save(s,next);api.end();api.render();
  if(next==='heard')api.notice('已辨清穀倉外是鄉車痕跡，新野安民完成。可沿原路回汝南，或自行往隆中。新野南道尚未開放。');
  return true;
 }
 return {install:c=>api=c,ownsScene,departurePoint,scene,finish,completed};
})();
