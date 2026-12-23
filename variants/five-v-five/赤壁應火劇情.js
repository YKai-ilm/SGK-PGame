'use strict';
window.RedCliffsEscort=(()=>{
 const key='sgk-swallow-interface-preview-v1',cityKey='sgk-swallow-xuzhou-story-v1',camp='柴桑江營',front='赤壁水寨';
 const read=()=>JSON.parse(localStorage.getItem(key)||'{}'),locationState=()=>JSON.parse(localStorage.getItem(cityKey)||'{}');
 const progress=()=>read().storyEvents?.redCliffsEscort||{};
 const eligible=()=>window.SWALLOW_CAMPAIGN===true&&window.ChaisangCouncilUI?.completed()===true;
 const won=(p=progress())=>p.prepared===true&&typeof p.wonRun==='string'&&!!p.wonRun&&p.last?.runId===p.wonRun&&p.last.outcome==='victory';
 function edit(fn){
  if(!eligible())return false;
  const s=read(),p=s.storyEvents.redCliffsEscort??={};const result=fn(s,p);
  if(result!==false)localStorage.setItem(key,JSON.stringify(s));return result;
 }
 const arrive=()=>edit((_,p)=>{if(p.arrived||locationState().scene!==camp)return false;p.arrived=true;return true;});
 function advance(flag){return edit((_,p)=>{
  if(locationState().scene!==front)return false;
  const allowed={briefed:p.arrived===true,prepared:p.briefed===true,checked:won(p),reported:won(p)&&p.checked===true};
  if(!Object.hasOwn(allowed,flag)||!allowed[flag]||p[flag])return false;p[flag]=true;return true;
 });}
 const matches=id=>{const p=progress();return eligible()&&(!window.RedCliffsEpic||RedCliffsEpic.readyForBattle())&&p.prepared===true&&!p.wonRun&&typeof id==='string'&&id!==''&&p.pending?.runId===id;};
 function begin(){return edit((_,p)=>{if(window.RedCliffsEpic&&!RedCliffsEpic.readyForBattle())throw Error('請先完成借箭、連環設局與火攻號令。');if(!p.prepared||p.wonRun||locationState().scene!==front)throw Error('先問黃蓋燈號並聽周瑜部署。');p.pending??={runId:crypto.randomUUID()};return p.pending.runId;});}
 function cancel(id){return edit((_,p)=>{if(!id||p.pending?.runId!==id||p.wonRun)return false;delete p.pending;return true;});}
 function settle(id,outcome,coins){
  if(!eligible()||!id||!['victory','retreat','defeat'].includes(outcome)||!Number.isSafeInteger(coins)||coins<0)return false;
  const p=progress();if(!p.pending&&p.last?.runId===id)return p.last.outcome===outcome;
  return edit((s,d)=>{if(!matches(id))return false;if(outcome==='victory')d.wonRun=id;d.last={runId:id,outcome};delete d.pending;SharedWallet.init(s).coins=coins;return true;});
 }
 function land(id,outcome){
  const p=progress();if(!eligible()||p.last?.runId!==id||p.last.outcome!==outcome)return false;
  const s=locationState();s.scene=outcome==='victory'?front:camp;s.active=null;localStorage.setItem(cityKey,JSON.stringify(s));return true;
 }
 return {camp,front,eligible,won,progress,arrive,advance,matches,begin,cancel,settle,land};
})();
window.RedCliffsEscortUI=(()=>{
 let api,busy=false;
 const m=RedCliffsEscort,{camp,front,eligible,progress,won}=m,prefix='red-cliffs-escort:';
 const ownsScene=name=>name===front&&eligible()&&progress().arrived===true;
 const completed=()=>eligible()&&won()&&progress().checked===true&&progress().reported===true;
 const say=(who,line)=>api.talk([[who,line]]);
 const talk=(lines,flag)=>api.talk(lines,prefix+flag);
 function departurePoint(){
  if(!eligible())return null;
  return ['赴水寨',69,65,()=>{
   if(!eligible()||api.state.scene!==camp)return;
   api.menu('赴赤壁水寨','沿岸前往水寨接應，不上船。也能先留柴桑，循原路整備。',[
    ['確認赴赤壁水寨',()=>{if(!eligible()||api.state.scene!==camp)return;m.arrive();api.go(front);}],
    ['稍後再去',()=>{}]
   ]);
  }];
 }
 function challenge(){
  api.menu('岸上迎敵','曹操、曹仁、張遼的護船隊擋住撤離航道。從岸上接應，或先原路回柴桑整備。',[
   ['開始作戰',start],['稍作整備',()=>{}]
  ]);
 }
 function start(){
  if(!ownsScene(front)||api.state.scene!==front||busy||!progress().prepared||won())return;
  let run;
  const g=FiveVFiveGame;
  try{
   const s=g.read();
   if(s.battle){
    const id=s.battle.redCliffsEscort?.runId,p=progress();
    if(id&&(id===p.pending?.runId||id===p.last?.runId)){location.href='index.html?campaign=1';return;}
    throw Error('請先結束目前戰鬥。');
   }
   if(s.journey)throw Error('請先完成目前行程。');
   run=m.begin();g.beginRedCliffsEscort(run);api.end();busy=true;location.href='index.html?campaign=1';
  }catch(e){busy=false;if(run&&!g.read().battle?.redCliffsEscort)m.cancel(run);api.notice('尚未進入戰鬥：'+e.message);}
 }
 function scene(name){
  if(!ownsScene(name))return null;
  const p=progress(),points=[['回柴桑',50,91,()=>api.go(camp)],...[window.HuarongReliefUI?.departurePoint()].filter(Boolean)];
  if(!p.briefed)points.push(['黃蓋',19,36,()=>talk([
   ['黃蓋','我船發燈兩次，再依約前進。'],
   ['黃蓋','若風變了，寧可收回，不許讓載傷人的船靠近。']
  ],'briefed')]);
  else if(!p.prepared)points.push(['周瑜',42,39,()=>talk([
   ['周瑜','迎上的船交給我們，你們照看岸上接應。'],
   ['周瑜','今晚不比誰的旗插得遠。']
  ],'prepared')]);
  else if(!won(p))points.push(['迎敵',42,39,challenge],['看接應舟',68,35,()=>say('軍士','接應舟仍候在岸邊，追兵未退，現在不能清點。')]);
  else{
   points.push(['清點舟',68,35,()=>p.checked?say('軍士','接應舟和傷者已在岸上點過。'):talk([
    ['軍士','接應舟已靠岸，先按舟核對回來的人。'],
    ['軍士','傷者已移到岸上。接應清點已記，另向魯肅回報。']
   ],'checked')]);
   if(p.checked)points.push(['魯肅',81,44,()=>p.reported?say('魯肅','傷者已接上岸。這一戰只清了接應，不是兩家今後就無嫌隙。'):talk([
    ['魯肅','江上的火要等它自己熄。先帶傷者靠岸。'],
    ['魯肅','別用一場勝報宣稱兩家今後都無嫌隙。']
   ],'reported')]);
  }
  return {image:'赤壁水寨-v1.webp',points};
 }
 function finish(action){
  if(!action?.startsWith(prefix))return false;
  const a=api.state.active,flag=action.slice(prefix.length);
  if(a?.action!==action||a.index!==a.lines.length-1||!m.advance(flag))throw Error('請先完成水寨當前的交代。');
  api.end();api.render();if(flag==='reported')api.notice('接應舟與傷者已清點，赤壁應火完成。可回柴桑，或另行確認赴華容道。');
  return true;
 }
 return {install:c=>api=c,ownsScene,departurePoint,scene,finish,completed};
})();
