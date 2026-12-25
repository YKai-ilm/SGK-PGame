'use strict';
window.FuchengGarrisonUI=(()=>{
 let api;
 const key='sgk-swallow-interface-preview-v1',from='江口迎使亭',hall='涪城會館',prefix='fucheng-garrison:';
 const phases=['arrived','invited','ledger','terms','accepted'];
 const read=()=>JSON.parse(localStorage.getItem(key)||'{}');
 const phase=(s=read())=>s.storyEvents?.fuchengGarrison?.phase;
 const eligible=()=>window.SWALLOW_CAMPAIGN===true&&window.JiangkouAllianceUI?.completed()===true;
 const ownsScene=name=>name===hall&&eligible()&&phases.includes(phase());
 const completed=()=>ownsScene(hall)&&phase()==='accepted';
 const say=(who,line)=>api.talk([[who,line]]);
 const talk=(lines,next)=>api.talk(lines,prefix+next);
 function save(s,next){s.storyEvents.fuchengGarrison={...s.storyEvents.fuchengGarrison,phase:next};localStorage.setItem(key,JSON.stringify(s));}
 function departurePoint(){
  if(!eligible())return null;
  return ['赴涪城',63,71,()=>{
   if(!eligible()||api.state.scene!==from)return;
   api.menu('赴涪城會館','依益州來信再走陸路赴會館，不搭使船。也可暫留迎使亭，沿原路往返。',[
    ['確認赴涪城會館',()=>{if(!eligible()||api.state.scene!==from)return;const s=read();if(!phases.includes(phase(s))){window.JingShuClassic?.requireIn(s,'jiejiang');save(s,'arrived');}api.go(hall);}],
    ['稍後再去',()=>{}]
   ]);
  }];
 }
 function scene(name){
  if(!ownsScene(name))return null;
  const points=[['回使亭',50,90,()=>api.go(from)],...[window.JiamengReliefUI?.departurePoint()].filter(Boolean)];
  switch(phase()){
   case 'arrived':points.push(['劉璋',50,32,()=>talk([
    ['劉璋','張魯在北，我請玄德來守門。'],
    ['劉璋','哪一天主客易位，益州只會再添一場兵禍。']
   ],'invited')]);break;
   case 'invited':points.push(['法正',19,42,()=>talk([
    ['法正','葭萌先屯兵。張松託我把沿路渡簿交來。'],
    ['法正','至於成都的人情，不可一併寫作已經歸附。']
   ],'ledger')]);break;
   case 'ledger':points.push(['龐統',80,39,()=>talk([
    ['龐統','谷口看的是糧，不是宴席。'],
    ['龐統','把界線說清，各家的兵才站得住。']
   ],'terms')]);break;
   case 'terms':points.push(['劉備',80,54,()=>talk([
    ['劉備','只收戍書，不收成都的印。'],
    ['劉備','先到葭萌整頓，所用軍糧按冊記。']
   ],'accepted')]);break;
   case 'accepted':points.push(['劉備',80,54,()=>say('劉備','戍書已記，不重收，也沒有收成都印。葭萌是下一段安排，這裡可原路回使亭。')]);break;
  }
  return {image:'涪城會館-v1.webp',points};
 }
 function finish(action){
  if(!action?.startsWith(prefix))return false;
  const a=api.state.active,s=read(),next=action.slice(prefix.length),i=phases.indexOf(phase(s));
  if(!ownsScene(api.state.scene)||a?.action!==action||a.index!==a.lines.length-1||i<0||phases[i+1]!==next)throw Error('請先完成涪城會館目前的交代。');
  save(s,next);api.end();api.render();
  if(next==='accepted')api.notice('涪城接印完成：只收戍書，不收成都印。軍糧按冊，暫可原路返回。');
  return true;
 }
 return {install:c=>api=c,ownsScene,departurePoint,scene,finish,completed};
})();
