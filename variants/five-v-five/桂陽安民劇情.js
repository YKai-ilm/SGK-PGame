'use strict';
window.GuiyangSettlementUI=(()=>{
 let api;
 const key='sgk-swallow-interface-preview-v1',from='長沙城外',office='桂陽郡署',prefix='guiyang-settlement:';
 const phases=['arrived','debts','terms','seal','filed'];
 const read=()=>JSON.parse(localStorage.getItem(key)||'{}');
 const phase=(s=read())=>s.storyEvents?.guiyangSettlement?.phase;
 const eligible=()=>window.SWALLOW_CAMPAIGN===true&&window.ChangshaNegotiationUI?.completed()===true;
 const ownsScene=name=>name===office&&eligible()&&phases.includes(phase());
 const completed=()=>ownsScene(office)&&phase()==='filed';
 const say=(who,line)=>api.talk([[who,line]]);
 const talk=(lines,next)=>api.talk(lines,prefix+next);
 function save(s,next){s.storyEvents.guiyangSettlement={...s.storyEvents.guiyangSettlement,phase:next};localStorage.setItem(key,JSON.stringify(s));}
 function departurePoint(){
  if(!eligible())return null;
  return ['赴桂陽',59,65,()=>{
   if(!eligible()||api.state.scene!==from)return;
   api.menu('赴桂陽郡署','從長沙城外沿陸路另行赴桂陽郡署，不穿長沙城門。可暫緩、可沿原路返回。',[
    ['確認赴桂陽郡署',()=>{if(!eligible()||api.state.scene!==from)return;const s=read();if(!phases.includes(phase(s)))save(s,'arrived');api.go(office);}],
    ['稍後再去',()=>{}]
   ]);
  }];
 }
 function seal(){
  if(!ownsScene(office)||api.state.scene!==office||phase()!=='terms')return;
  api.menu('桂陽印信登記','照議交接郡務印信，另在郡署原簿記錄，不領走印信、也不連帶議婚盟。',[
   ['確認交印登冊',()=>{if(ownsScene(office)&&api.state.scene===office&&phase()==='terms')talk([
    ['郡吏','照前議交印，負擔與交接寫在郡署原簿。'],
    ['郡吏','印信留在此處；請另核對四郡分冊。']
   ],'seal');}],
   ['稍後登冊',()=>{}]
  ]);
 }
 function scene(name){
  if(!ownsScene(name))return null;
  const points=[['回長沙',50,91,()=>api.go(from)],...[window.JiangkouAllianceUI?.departurePoint()].filter(Boolean)];
  switch(phase()){
   case 'arrived':points.push(['趙範',40,35,()=>talk([
    ['趙範','長沙已有回音。郡庫尚欠糧。'],
    ['趙範','若派兵進來，外頭定要傳是我拿城換富貴。']
   ],'debts')]);break;
   case 'debts':points.push(['使者',29,51,()=>talk([
    ['使者','寫明負擔與交接，不在此時議私親。'],
    ['使者','城民不因主事易人多繳一斗。']
   ],'terms')]);break;
   case 'terms':points.push(['交印登冊',87,34,seal]);break;
   case 'seal':points.push(['郡吏',79,41,()=>talk([
    ['郡吏','桂陽郡務交印，四郡已分開登冊。'],
    ['郡吏','婚盟的使船另回江上。這只是一則後續消息，不與四郡交印混作一樁。']
   ],'filed')]);break;
   case 'filed':points.push(['郡吏',79,41,()=>say('郡吏','四郡已分冊；不再重辦交印。使船是另事，此處沒有上船的去路。')]);break;
  }
  return {image:'桂陽郡署-v1.webp',points};
 }
 function finish(action){
  if(!action?.startsWith(prefix))return false;
  const a=api.state.active,s=read(),next=action.slice(prefix.length),i=phases.indexOf(phase(s));
  if(!ownsScene(api.state.scene)||a?.action!==action||a.index!==a.lines.length-1||i<0||phases[i+1]!==next)throw Error('請先完成郡署目前的交代。');
  save(s,next);api.end();api.render();
  if(next==='filed')api.notice('桂陽交印、四郡分冊完成。使船只是後續消息，可循原路回長沙城外。');
  return true;
 }
 return {install:c=>api=c,ownsScene,departurePoint,scene,finish,completed};
})();
