'use strict';
window.GuchengLeadUI=(()=>{
 let api;
 const key='sgk-swallow-interface-preview-v1',prefix='gucheng-lead:',previous='徐州方向驛道',road='古城驛道',gate='古城西門外';
 const phases=['departed','heard','warned'];
 const read=()=>JSON.parse(localStorage.getItem(key)||'{}');
 const phase=(s=read())=>s.storyEvents?.guchengLead?.phase;
 const eligible=()=>window.SWALLOW_CAMPAIGN===true&&window.XuzhouSplitUI?.completed()===true&&window.FivePasses?.readyForGucheng()!==false;
 const ownsScene=name=>[road,gate].includes(name)&&eligible()&&phases.includes(phase())&&(name===road||phase()!=='departed');
 const completed=()=>eligible()&&phase()==='warned';
 const say=(who,line)=>api.talk([[who,line]]);
 const talk=(lines,next)=>api.talk(lines,prefix+next);
 const move=name=>()=>api.go(name);
 function save(s,next){s.storyEvents.guchengLead={phase:next};localStorage.setItem(key,JSON.stringify(s));}
 function departurePoint(){
  if(!eligible())return null;
  return ['古城去向',18,64,()=>{
   if(!eligible()||api.state.scene!==previous)return;
   api.menu('前路有故人','幾路同伴在回程走散，不是死訊。可以先沿原路回許都，也可自己踏上古城驛道尋問。',[
    ['確認赴古城',()=>{
     if(!eligible()||api.state.scene!==previous)return;
     const s=read();if(!phases.includes(phase(s)))save(s,'departed');api.go(road);
    }],['稍後再去',()=>{}]
   ]);
  }];
 }
 function scene(name){
  if(!ownsScene(name))return null;
  if(name===road){
   const points=[
    ['回徐州路',50,91,move(previous)],
    ['驛卒',75,36,()=>phase()==='departed'?talk([
     ['驛卒','數日前有人從北面問路，不報姓名，只問古城的鼓是否還響。'],
     ['劉備','若他懂那面鼓，自會知道去哪裡。先安排傷者由前隊照料，待西門放行再送入城。']
    ],'heard'):say('驛卒','先前問鼓的人，仍沒有留下姓名。西門在前頭，但還得聽守卒通報。')]
   ];
   if(phase()!=='departed')points.push(['往西門',45,16,move(gate)]);
   return {image:'古城驛道-v1.webp',points};
  }
  return {image:'古城西門外-v1.webp',points:[
   ['回驛道',50,91,move(road)],
   ['傷者棚',25,45,()=>say('前隊','傷者先留在西門外等候，城門尚未放行。')],
   window.GuchengDrumsUI?.drumPoint()||['看鼓台',89,34,()=>say('旁白','城門旁已有一面鼓。先看守卒如何示警，不自行敲鼓。')],
   ...(window.GuchengDrumsUI?.westPoints()||[]),
   ['守卒',52,39,()=>phase()==='heard'?talk([
    ['守卒','有追兵到了西口。告訴城門別先放箭，免把故人也攔在外頭。'],
    ['劉備','記下提醒。眾人暫留門外，別在未核明來人前擅進。']
   ],'warned'):say('守卒','西口有追兵，仍請城門先別放箭。人未核明，也還不能進城。')]
  ]};
 }
 function finish(action){
  if(!action?.startsWith(prefix))return false;
  const next=action.slice(prefix.length),s=read(),active=api.state.active;
  const prior=next==='heard'?[road,'departed']:next==='warned'?[gate,'heard']:null;
  if(!prior||!ownsScene(prior[0])||api.state.scene!==prior[0]||phase(s)!==prior[1]||active?.action!==action||active.index!==active.lines.length-1)
   throw Error('請先聽完當前古城消息。');
  save(s,next);api.end();api.render();
  if(next==='warned')api.notice('已記下西口追兵與勿先放箭的提醒，前路有故人完成。古城尚未放行，可循原路退出。');
  return true;
 }
 return {install:c=>api=c,ownsScene,departurePoint,scene,finish,completed};
})();
