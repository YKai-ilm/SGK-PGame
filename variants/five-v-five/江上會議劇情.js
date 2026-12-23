'use strict';
window.ChaisangCouncilUI=(()=>{
 let api;
 const key='sgk-swallow-interface-preview-v1',bridge='長坂橋頭',camp='柴桑江營',prefix='chaisang-council:';
 const phases=['arrived','alliance','signals','listed','ready'];
 const read=()=>JSON.parse(localStorage.getItem(key)||'{}');
 const phase=(s=read())=>s.storyEvents?.chaisangCouncil?.phase;
 const eligible=()=>window.SWALLOW_CAMPAIGN===true&&window.ChangbanRollCallUI?.completed()===true&&window.LongzhongVisitsUI?.completed()===true;
 const ownsScene=name=>name===camp&&eligible()&&phases.includes(phase());
 const completed=()=>ownsScene(camp)&&phase()==='ready';
 const say=(who,line)=>api.talk([[who,line]]);
 const talk=(lines,next)=>api.talk(lines,prefix+next);
 function save(s,next){s.storyEvents.chaisangCouncil={...s.storyEvents.chaisangCouncil,phase:next};localStorage.setItem(key,JSON.stringify(s));}
 function departurePoint(){
  if(!eligible())return null;
  return ['赴柴桑',69,66,()=>{
   if(!eligible()||api.state.scene!==bridge)return;
   api.menu('依約赴柴桑江營','沿江另行赴約，不走鬆動的橋板，也不經江夏城。可暫留橋頭。',[
    ['確認赴柴桑江營',()=>{if(!eligible()||api.state.scene!==bridge)return;const s=read();if(!phases.includes(phase(s)))save(s,'arrived');api.go(camp);}],
    ['稍後再去',()=>{}]
   ]);
  }];
 }
 function medicalSupply(){
  if(api.state.scene!==camp||!completed())return;
  const g=window.FiveVFiveGame,q=g?.chaisangSupplyQuote?.();
  const route=window.RedCliffsEpic&&!RedCliffsEpic.legacy()?'接應舟已備妥。請先進議盟廳聽孫權定奪，再赴江岸；也可回長坂橋頭。':'接應舟已備妥。可沿岸赴赤壁水寨，不必登舟；也可回長坂橋頭。';
  if(!q?.ok){
   const reason={spent:'這份醫糧已領過。',full:'現在不必補，先把這份醫糧留著。',empty:'這份醫糧不能救醒倒下的武將，請先復活一名隊員。',busy:'請先結束眼前的對話、戰鬥或移動。'};
   say('軍需',route+(reason[q?.reason]||''));return;
  }
  api.menu('軍需・江營醫糧',route+'這一份只可領一次：存活上陣武將、軍師及糧官各最多恢復25%生命，計策值最多恢復20%；不復活、不發道具。現在可實際補 '+q.totalHP+' 生命、'+q.sp+' 計策值。',[
   ['領用江營醫糧',()=>{try{const r=g.useChaisangSupply();api.notice('已領用江營醫糧：恢復 '+r.totalHP+' 生命、'+r.sp+' 計策值。');}catch(e){api.notice(e.message);}}],
   ['先留著',()=>{}]
  ]);
 }
 function scene(name){
  if(!ownsScene(name))return null;
  const points=[['回橋頭',50,91,()=>api.go(bridge)],...[window.RedCliffsEscortUI?.departurePoint()].filter(Boolean)];
  switch(phase()){
   case 'arrived':points.push(['魯肅',22,41,()=>talk([
    ['魯肅','荊州多了一面旗，江東就少了一重屏障。'],
    ['魯肅','今天先問兩家如何一起守這條江。']
   ],'alliance')]);break;
   case 'alliance':points.push(['周瑜',75,42,()=>talk([
    ['周瑜','一起守可以。'],
    ['周瑜','船號、風信和撤出時刻須一一說清，不能以口號代軍令。']
   ],'signals')]);break;
   case 'signals':points.push(['諸葛亮',30,32,()=>talk([
    ['諸葛亮','荊州來者先列名冊。'],
    ['諸葛亮','讓兩家都知道交給誰。']
   ],'listed')]);break;
   case 'listed':points.push(['軍需',60,29,()=>talk([
    ['軍需','火船還未離岸。'],
    ['軍需','先安排接應舟，莫等煙起才找退路。']
   ],'ready')]);break;
   case 'ready':points.push(['軍需',60,29,medicalSupply]);break;
  }
  return {image:'柴桑江營-v1.webp',points};
 }
 function finish(action){
  if(!action?.startsWith(prefix))return false;
  const a=api.state.active,s=read(),next=action.slice(prefix.length),i=phases.indexOf(phase(s));
  if(!ownsScene(api.state.scene)||a?.action!==action||a.index!==a.lines.length-1||i<0||phases[i+1]!==next)throw Error('請先完成江營目前的交代。');
  save(s,next);api.end();api.render();
  if(next==='ready')api.notice(window.RedCliffsEpic&&!RedCliffsEpic.legacy()?'江營整備完成。可向軍需整備，再進議盟廳接續軍議，或原路回長坂橋頭。':'江上會議完成。可向軍需整備、沿岸赴赤壁水寨，或原路回長坂橋頭。');
  return true;
 }
 return {install:c=>api=c,ownsScene,departurePoint,scene,finish,completed};
})();
