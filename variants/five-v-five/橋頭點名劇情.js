'use strict';
window.ChangbanRollCallUI=(()=>{
 let api;
 const D=window.ChangbanStandData,standPrefix='changban-stand:';
 const key='sgk-swallow-interface-preview-v1',rear='坡下後隊',bridge='長坂橋頭',prefix='changban-roll-call:';
 const phases=['arrived','warned','listed','heard'];
 const read=()=>JSON.parse(localStorage.getItem(key)||'{}');
 const phase=(s=read())=>s.storyEvents?.changbanRollCall?.phase;
 const eligible=()=>window.SWALLOW_CAMPAIGN===true&&window.ChangbanRescueUI?.completed()===true&&window.ChangbanRescue?.progress().reached===true;
 const ownsScene=name=>name===bridge&&eligible()&&phases.includes(phase());
 const record=(s=read())=>s.storyEvents?.changbanRollCall;
 const completed=()=>ownsScene(bridge)&&phase()==='heard'&&D.done(record());
 const say=(who,line)=>api.talk([[who,line]]);
 const talk=(lines,next)=>api.talk(lines,prefix+next);
 function save(s,next){s.storyEvents??={};s.storyEvents.changbanRollCall={...s.storyEvents.changbanRollCall,phase:next};localStorage.setItem(key,JSON.stringify(s));}
 function departurePoint(){
  if(!eligible())return null;
  return ['赴長坂橋頭',60,18,()=>{
   if(!eligible()||api.state.scene!==rear)return;
   api.menu('赴長坂橋頭','到橋頭近岸核對未返者；橋上木板鬆動，不可過橋或讓車掉頭。也可暫留後隊。',[
    ['確認赴長坂橋頭',()=>{if(!eligible()||api.state.scene!==rear)return;const s=read();if(!phases.includes(phase(s))){s.storyEvents??={};s.storyEvents.changbanRollCall={standVersion:1,standReceipts:[]};save(s,'arrived');}api.go(bridge);}],
    ['稍後再去',()=>{}]
   ]);
  }];
 }
 function scene(name){
  if(!ownsScene(name))return null;
  const now=phase(),r=record(),cut=D.required(r)&&D.done(r),points=[['回後隊',50,91,()=>api.go(rear)], ...[window.ChaisangCouncilUI?.departurePoint()].filter(Boolean)];
  if(now==='arrived')points.push(['橋頭軍士',45,35,()=>talk([
   ['橋頭軍士','留下旗的人不多，但前面的鄉民已出了橋。'],
   ['橋頭軍士','木板鬆了，不要再讓車掉頭。']
  ],'warned')]);
  else{
   points.push(['看木板',56,32,()=>say('旁白',cut?'橋中央已拆開，河水從缺口下流過。近岸收著拆下的橋板，隊伍沿原路收隊。':'近岸能見橋板鬆動。這裡只查看，不上橋，不讓車掉頭。')]);
   const step=D.steps[D.index(r)];
   if(now==='warned'&&!D.done(r))points.push([step.label,step.x,step.y,()=>api.talk(step.lines,standPrefix+step.id)]);
   if(D.done(r))points.push(['劉備',37,47,()=>now==='warned'?talk([
    ...(cut?[['張飛','追兵已被喝退，我召回騎兵，拆了橋板才收隊。'],['劉備','斷橋也讓他們看出我們兵少，不能久留。先收齊已到的人，再往江夏接應。']]:[]),
    ['劉備','我們接到的是活口，先把已到的人逐一點過。'],
    ['劉備','對沒有回來的人，先按失聯記，不能寫成沒救。']
   ],'listed'):say('劉備','名冊分開記下已到和失聯；失聯的人仍要查明。')]);
  }
  if(now==='listed'||now==='heard'){
   points.push(['看名冊',17,39,()=>say('橋頭軍士','未返者暫列失聯，名冊並未記為死亡或已救回。')]);
   points.push(['驛使',78,43,()=>now==='listed'?talk([
    ['驛使','江夏可收容一部分人。'],
    ['驛使','魯子敬也要過江議事；此後守的不只我們一營。']
   ],'heard'):say('驛使','江夏與魯子敬的口信已記下。可沿岸赴柴桑江營，也能原路回後隊；這裡不登船。')]);
  }
  return {image:cut?D.broken:'長坂橋頭-v1.webp',points};
 }
 function finish(action){
  if(action?.startsWith(standPrefix)){
   const a=api.state.active,s=read();
   if(!ownsScene(api.state.scene)||a?.action!==action||a.index!==a.lines.length-1)throw Error('請聽完橋頭當前的交代。');
   s.storyEvents.changbanRollCall=D.advance(record(s),action.slice(standPrefix.length));localStorage.setItem(key,JSON.stringify(s));api.end();api.render();return true;
  }
  if(!action?.startsWith(prefix))return false;
  const a=api.state.active,s=read(),next=action.slice(prefix.length),i=phases.indexOf(phase(s));
  if(!ownsScene(api.state.scene)||a?.action!==action||a.index!==a.lines.length-1||i<0||phases[i+1]!==next||(next==='listed'&&!D.done(record(s))))throw Error('請先完成橋頭當前的交代。');
  save(s,next);api.end();api.render();
  if(next==='heard')api.notice('橋頭點名完成；失聯名冊和江夏口信已記下。可原路回後隊。');
  return true;
 }
 function install(c){api=c;window.ClassicStoryArt.install(c.state);window.ClassicStoryArt.register('changban',a=>{
  if(!a.action?.startsWith(standPrefix))return null;
  const step=D.steps.find(s=>standPrefix+s.id===a.action);
  return step?.art?{image:step.afterArt&&a.index>=step.afterLine?step.afterArt:step.art,title:step.id==='third'&&a.index>=step.afterLine?'長坂退兵':'張飛橫矛'}:null;
 });}
 return {install,ownsScene,departurePoint,scene,finish,completed};
})();
