'use strict';
window.YangpingFreight=(()=>{
 const key='sgk-swallow-interface-preview-v1',cityKey='sgk-swallow-xuzhou-story-v1',origin='成都城郊',front='漢中陽平谷口';
 const read=()=>JSON.parse(localStorage.getItem(key)||'{}'),locationState=()=>JSON.parse(localStorage.getItem(cityKey)||'{}');
 const progress=()=>read().storyEvents?.yangpingFreight||{};
 const eligible=()=>window.SWALLOW_CAMPAIGN===true&&(read().storyFaction||read().faction||'蜀')==='蜀'&&window.ChengduSealUI?.completed()===true;
 const prepared=(p=progress())=>['arrived','heard','scouted'].every(k=>p[k]===true);
 const won=(p=progress())=>prepared(p)&&typeof p.wonRun==='string'&&!!p.wonRun&&p.last?.runId===p.wonRun&&p.last.outcome==='victory';
 function edit(fn){if(!eligible())return false;const s=read(),p=s.storyEvents.yangpingFreight??={},r=fn(s,p);if(r!==false)localStorage.setItem(key,JSON.stringify(s));return r;}
 const arrive=()=>edit((_,p)=>{if(locationState().scene!==origin||p.arrived)return false;p.arrived=true;return true;});
 function advance(flag){return edit((_,p)=>{
  const loc=locationState();
  if(flag==='closed'?loc.scene!=='陽平關守備署'&&!(loc.scene===front&&loc.active?.action==='yangping-freight:closed'):loc.scene!==front)return false;
  const allowed={heard:p.arrived===true,scouted:p.arrived===true&&p.heard===true,convoyChecked:won(p),lampChecked:won(p)&&p.convoyChecked===true,closed:won(p)&&p.convoyChecked===true&&p.lampChecked===true};
  if(!Object.hasOwn(allowed,flag)||!allowed[flag]||p[flag])return false;p[flag]=true;return true;
 });}
 const matches=id=>{const p=progress();return eligible()&&prepared(p)&&!p.wonRun&&typeof id==='string'&&!!id&&p.pending?.runId===id;};
 function begin(){return edit((_,p)=>{if(!prepared(p)||p.wonRun||locationState().scene!==front)throw Error('請先聽軍糧官與斥候的交代。');p.pending??={runId:crypto.randomUUID()};return p.pending.runId;});}
 function cancel(id){return edit((_,p)=>{if(!id||p.pending?.runId!==id||p.wonRun)return false;delete p.pending;return true;});}
 function settle(id,outcome,coins){
  if(!eligible()||!id||!['victory','retreat','defeat'].includes(outcome)||!Number.isSafeInteger(coins)||coins<0)return false;
  const p=progress();if(!p.pending&&p.last?.runId===id)return p.last.outcome===outcome;
  const battle=JSON.parse(localStorage.getItem('sgk-swallow-party-v1')||'null')?.battle;
  if(battle?.yangpingFreight?.runId!==id||battle.kind!=='story'||battle.outcome!==outcome)return false;
  return edit((s,d)=>{if(!matches(id))return false;if(outcome==='victory')d.wonRun=id;d.last={runId:id,outcome};delete d.pending;SharedWallet.init(s).coins=coins;return true;});
 }
 function land(id,outcome){const p=progress();if(!eligible()||!id||p.last?.runId!==id||p.last.outcome!==outcome)return false;const s=locationState();s.scene=outcome==='victory'?front:origin;s.active=null;localStorage.setItem(cityKey,JSON.stringify(s));return true;}
 return {origin,front,eligible,progress,prepared,won,arrive,advance,matches,begin,cancel,settle,land};
})();
window.YangpingFreightUI=(()=>{
 let api,busy=false;
 const m=YangpingFreight,{origin,front,eligible,progress,prepared,won}=m,prefix='yangping-freight:';
 const inner='陽平關關內',office='陽平關守備署';
 const ownsScene=name=>[front,inner,office].includes(name)&&eligible()&&progress().arrived===true&&(name===front||won());
 const completed=()=>{const p=progress();return ownsScene(front)&&won(p)&&p.convoyChecked===true&&p.lampChecked===true&&p.closed===true;};
 const say=(who,line)=>api.talk([[who,line]]);
 const talk=(lines,flag)=>api.talk(lines,prefix+flag);
 function departurePoint(){
  if(!eligible())return null;
  return ['赴陽平',67,70,()=>{
   if(api.state.scene!==origin||!eligible())return;
   api.menu('赴漢中陽平谷口','城郊公簿已結。可循糧道赴漢中陽平谷口，或先留成都城郊；仍可原路返回。',[
    ['確認赴陽平谷口',()=>{if(api.state.scene!==origin||!eligible())return;m.arrive();api.go(front);}],
    ['稍後再去',()=>{}]
   ]);
  }];
 }
 function challenge(){api.menu('守住陽平糧路','只擊退堵住糧道的魏軍。若退兵，仍可回成都城郊整備再來。',[
  ['開始作戰',start],['稍作整備',()=>{}]
 ]);}
 function start(){
  if(!ownsScene(front)||api.state.scene!==front||busy||!prepared()||won())return;
  let run;const g=FiveVFiveGame;
  try{
   const s=g.read();
   if(s.battle){
    const id=s.battle.yangpingFreight?.runId,p=progress();
    if(id&&(id===p.pending?.runId||id===p.last?.runId)){location.href='index.html?campaign=1';return;}
    throw Error('請先結束目前戰鬥。');
   }
   if(s.journey)throw Error('請先完成目前行程。');
   run=m.begin();g.beginYangpingFreight(run);api.end();busy=true;location.href='index.html?campaign=1';
  }catch(e){busy=false;if(run&&!g.read().battle?.yangpingFreight)m.cancel(run);api.notice('尚未進入戰鬥：'+e.message);}
 }
 function scene(name){
  if(!ownsScene(name))return null;
  if(name!==front)return PassInteriorScenes.render('yangping',name,api,{front,officer:'參軍',onOfficer:report});
  const p=progress(),points=[['回城郊',49,91,()=>api.go(origin)]];
  if(!p.heard)points.push(['軍糧官',25,43,()=>talk([
   ['軍糧官','前線樣樣催快，過陽平的車一慢，黃忠那營兩天後就沒粟。'],
   ['軍糧官','先保全車隊，入谷前再聽斥候報訊。']
  ],'heard')]);
  else if(!p.scouted)points.push(['斥候',76,51,()=>talk([
   ['斥候','張郃在谷口試探，徐晃從側坡來援。'],
   ['斥候','今日若能讓車隊過全，不必把山背每一面旗都追到。']
  ],'scouted')]);
  else if(!won(p))points.push(['迎敵',76,51,challenge]);
  else if(!p.convoyChecked)points.push(['核後車',51,66,()=>talk([
   ['軍糧官','前車已到，後車不另抄近路。'],
   ['押車人','最後一車已跟上，在梁下等放行。車數全了，還須核對燈號。']
  ],'convoyChecked')]);
  else if(!p.lampChecked)points.push(['核梁燈',70,28,()=>talk([
   ['守燈卒','梁上那盞燈亮了，燈號對得上。'],
   ['軍糧官','車數與燈號各自記清。請回報參軍，由他下令放行。']
  ],'lampChecked')]);
  else if(!p.closed)points.push(['入關覆核',52,24,()=>api.go(inner)]);
  else points.push(['軍糧官',25,43,()=>say('軍糧官','這批輜重已放行，沒有第二份軍糧要點。要返成都，仍走原路。')]);
  const dingjun=window.DingjunOrdersUI?.departurePoint();if(dingjun)points.push(dingjun);
  if(won(p)&&!points.some(r=>r[0]==='入關覆核'))points.push(['進入陽平關',52,24,()=>api.go(inner)]);
  return {image:'漢中陽平谷口-v1.webp',points};
 }
 function report(){
  if(api.state.scene!==office)return;
  const p=progress();
  if(!p.convoyChecked||!p.lampChecked)return say('參軍','請先在谷口核清末車與梁燈，再將兩項結果送進守備署。');
  if(p.closed)return say('參軍','這批輜重已核准放行，不必重辦。出關後可回谷口或循原路返成都。');
  talk([['參軍','末車已齊，梁燈無誤，兩份核報都已送進守備署。放行這批輜重入關，分送各庫。'],['參軍','下一仗在定軍山，到時另候軍令。']],'closed');
 }
 function finish(action){
  if(!action?.startsWith(prefix))return false;
  const a=api.state.active,flag=action.slice(prefix.length);
  if(a?.action!==action||a.index!==a.lines.length-1||!m.advance(flag))throw Error('請先完成陽平谷口目前的交代。');
  api.end();api.render();
  if(flag==='closed')api.notice('陽平守糧完成：車隊已放行；可原路回成都城郊。');
  return true;
 }
 return {install:c=>api=c,ownsScene,departurePoint,scene,finish,completed};
})();
