'use strict';
window.HanshuiCamp=(()=>{
 const key='sgk-swallow-interface-preview-v1',cityKey='sgk-swallow-xuzhou-story-v1',origin='定軍山麓',front='漢水蜀營';
 const read=()=>JSON.parse(localStorage.getItem(key)||'{}'),locationState=()=>JSON.parse(localStorage.getItem(cityKey)||'{}');
 const progress=()=>read().storyEvents?.hanshuiCamp||{};
 const eligible=()=>window.SWALLOW_CAMPAIGN===true&&(read().storyFaction||read().faction||'蜀')==='蜀'&&window.DingjunOrdersUI?.completed()===true;
 const prepared=(p=progress())=>['arrived','heard','ordered','frontChecked','storesChecked'].every(k=>p[k]===true);
 const won=(p=progress())=>prepared(p)&&typeof p.wonRun==='string'&&!!p.wonRun&&p.last?.runId===p.wonRun&&p.last.outcome==='victory';
 const withdrawalRecorded=(p=progress())=>won(p)&&p.withdrawalReport===p.wonRun;
 function edit(fn){if(!eligible())return false;const s=read(),p=s.storyEvents.hanshuiCamp??={},r=fn(s,p);if(r!==false)localStorage.setItem(key,JSON.stringify(s));return r;}
 const arrive=()=>edit((s,p)=>{if(locationState().scene!==origin||p.arrived)return false;window.HanzhongClassic?.requireIn(s,'hanshui');p.arrived=true;return true;});
 function advance(flag){return edit((s,p)=>{
  const loc=locationState().scene,classic=window.HanzhongClassic;
  if(classic?.required('hanshui')?!classic.allowsFlag('hanshui',flag,loc):loc!==front)return false;
  const ready=p.arrived===true&&p.heard===true&&p.ordered===true;
  const allowed={heard:p.arrived===true,ordered:p.arrived===true&&p.heard===true,frontChecked:ready,storesChecked:ready,withdrawalReport:won(p),jingzhouLetter:withdrawalRecorded(p)};
  if(!Object.hasOwn(allowed,flag)||!allowed[flag])return false;
  const next=['withdrawalReport','jingzhouLetter'].includes(flag)?p.wonRun:true;
  if(p[flag]===next)return false;
  p[flag]=next;window.HanzhongClassic?.recordFlagIn(s,'hanshui',flag);return true;
 });}
 const matches=id=>{const p=progress();return eligible()&&prepared(p)&&!p.wonRun&&typeof id==='string'&&!!id&&p.pending?.runId===id;};
 function begin(){return edit((_,p)=>{if(!prepared(p)||p.wonRun||(window.HanzhongClassic?.required('hanshui')?!HanzhongClassic.battleReady('hanshui',locationState().scene):locationState().scene!==front))throw Error('請先點清前軍與屯糧。');p.pending??={runId:crypto.randomUUID()};return p.pending.runId;});}
 function cancel(id){return edit((_,p)=>{if(!id||p.pending?.runId!==id||p.wonRun)return false;delete p.pending;return true;});}
 function settle(id,outcome,coins){
  if(!eligible()||!id||!['victory','retreat','defeat'].includes(outcome)||!Number.isSafeInteger(coins)||coins<0)return false;
  const p=progress();if(!p.pending&&p.last?.runId===id)return p.last.outcome===outcome;
  const battle=JSON.parse(localStorage.getItem('sgk-swallow-party-v1')||'null')?.battle;
  if(battle?.hanshuiCamp?.runId!==id||battle.kind!=='story'||battle.outcome!==outcome)return false;
  return edit((s,d)=>{if(!matches(id))return false;if(outcome==='victory')d.wonRun=id;d.last={runId:id,outcome};delete d.pending;SharedWallet.init(s).coins=coins;return true;});
 }
 function land(id,outcome){const p=progress();if(!eligible()||!id||p.last?.runId!==id||p.last.outcome!==outcome)return false;const s=locationState();s.scene=outcome==='victory'?front:origin;s.active=null;localStorage.setItem(cityKey,JSON.stringify(s));return true;}
 return {origin,front,eligible,progress,prepared,won,withdrawalRecorded,arrive,advance,matches,begin,cancel,settle,land};
})();
window.HanshuiCampUI=(()=>{
 let api,busy=false;
 const m=HanshuiCamp,{origin,front,eligible,progress,prepared,won,withdrawalRecorded}=m,prefix='hanshui-camp:';
 const ownsScene=name=>name===front&&eligible()&&progress().arrived===true;
 const completed=()=>{const p=progress();return ownsScene(front)&&withdrawalRecorded(p)&&p.jingzhouLetter===p.wonRun;};
 const say=(who,line)=>api.talk([[who,line]]);
 const talk=(lines,flag)=>api.talk(lines,prefix+flag);
 function departurePoint(){
  if(!eligible())return null;
  return ['赴漢水',67,22,()=>{
   if(api.state.scene!==origin||!eligible())return;
   api.menu('沿南岸赴漢水蜀營','定軍山戰報與車隊交代都已完成。沿岸去蜀營，不渡江，亦可稍後。',[
    ['確認赴蜀營',()=>{if(api.state.scene!==origin||!eligible())return;m.arrive();api.go(front);}],
    ['暫不啟程',()=>{}]
   ]);
  }];
 }
 function challenge(){api.menu('漢水岸上接戰','守住本營，不渡水追擊。若原設背水陣，本場暫不啟用，仍可撤回定軍山。',[
  ['開始作戰',start],['稍作整備',()=>{}]
 ]);}
 function start(){
  if(!ownsScene(front)||(window.HanzhongClassic?.required('hanshui')?!HanzhongClassic.battleReady('hanshui',api.state.scene):api.state.scene!==front)||busy||!prepared()||won())return;
  let run;const g=FiveVFiveGame;
  try{
   const s=g.read();
   if(s.battle){
    const id=s.battle.hanshuiCamp?.runId,p=progress();
    if(id&&(id===p.pending?.runId||id===p.last?.runId)){location.href='index.html?campaign=1';return;}
    throw Error('請先結束目前戰鬥。');
   }
   if(s.journey)throw Error('請先完成目前行程。');
   run=m.begin();g.beginHanshuiCamp(run);api.end();busy=true;location.href='index.html?campaign=1';
  }catch(e){busy=false;if(run&&!g.read().battle?.hanshuiCamp)m.cancel(run);api.notice('尚未進入戰鬥：'+e.message);}
 }
 function scene(name){
  if(!ownsScene(name))return null;
  const p=progress(),points=[['回山麓',51,90,()=>api.go(origin)]];
  if(!p.heard)points.push(['參軍',77,33,()=>talk([
   ['參軍','北渡軍報至，曹操的旗簇已在江邊。'],
   ['參軍','漢中若能穩住，不必渡水多搶一營。']
  ],'heard')]);
  else if(!p.ordered)points.push(['劉備',55,56,()=>talk([
   ['劉備','先把前軍和屯糧都收整。'],
   ['劉備','待魏軍退去，宗廟的名位再議。']
  ],'ordered')]);
  else if(!won(p)){
   if(!p.frontChecked)points.push(['核前軍',32,42,()=>talk([
    ['前哨','斥候和傷兵沿岸回營，河上木排不作追兵渡具。'],
    ['前哨','眼前兩隊已當面點齊，前軍進退照營地原路。']
   ],'frontChecked')]);
   if(!p.storesChecked)points.push(['核屯糧',77,33,()=>talk([
    ['軍糧官','車隊到後先查營中庫冊，屯糧不跟前軍臨時調走。'],
    ['軍糧官','屯糧清點已記，同前軍名簿分開。']
   ],'storesChecked')]);
   if(prepared(p))points.push(['迎敵',32,42,challenge]);
  }else if(!withdrawalRecorded(p))points.push(['讀軍報',77,33,()=>talk([
   ['軍報','曹操撤兵，漢中仍由己方守備；未渡水，也不替北軍將領另定死傷。'],
   ['軍報','蜀中推薦漢中王；只是推薦，沒有於此受封，也不是下一場野戰的通關憑據。']
  ],'withdrawalReport')]);
  else if(!completed())points.push(['使者',55,56,()=>talk([
   ['使者','荊州遠道來信，襄樊尚可推進。'],
   ['使者','東邊渡口卻疏落許久。此處只先把口信記下。']
  ],'jingzhouLetter')]);
  else points.push(['使者',55,56,()=>say('使者','荊州口信已留，不重複發送。營外原路返定軍山，這裡不另開渡口。')]);
  const xiangfan=window.XiangfanLettersUI?.departurePoint();if(xiangfan)points.push(xiangfan);
  return {image:'漢水蜀營-v1.webp',points};
 }
 function finish(action){
  if(!action?.startsWith(prefix))return false;
  const a=api.state.active,flag=action.slice(prefix.length);
  if(a?.action!==action||a.index!==a.lines.length-1||!m.advance(flag))throw Error('請先完成漢水蜀營當前的回報。');
  api.end();api.render();
  if(flag==='jingzhouLetter')api.notice('漢水迴營完成：荊州口信已留，可由營地接續襄樊行程。');
  return true;
 }
 return {install:c=>api=c,ownsScene,departurePoint,scene,finish,completed,challenge};
})();
