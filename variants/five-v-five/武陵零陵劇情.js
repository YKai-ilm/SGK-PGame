'use strict';
window.SouthernValley=(()=>{
 const key='sgk-swallow-interface-preview-v1',cityKey='sgk-swallow-xuzhou-story-v1',landing='江陵南渡',valley='荊南河谷';
 const read=()=>JSON.parse(localStorage.getItem(key)||'{}'),locationState=()=>JSON.parse(localStorage.getItem(cityKey)||'{}');
 const progress=()=>read().storyEvents?.southernValley||{};
 const eligible=()=>window.SWALLOW_CAMPAIGN===true&&window.JianglingCouncilUI?.completed()===true;
 const won=(p=progress())=>p.guardChecked===true&&typeof p.wonRun==='string'&&!!p.wonRun&&p.last?.runId===p.wonRun&&p.last.outcome==='victory';
 function edit(fn){if(!eligible())return false;const s=read(),p=s.storyEvents.southernValley??={},r=fn(s,p);if(r!==false)localStorage.setItem(key,JSON.stringify(s));return r;}
 const arrive=()=>edit((_,p)=>{if(locationState().scene!==landing||p.arrived)return false;p.arrived=true;return true;});
 function advance(flag){return edit((_,p)=>{
  if(locationState().scene!==valley)return false;
  const allowed={briefed:p.arrived===true,noticeArranged:p.briefed===true,noticeDelivered:p.noticeArranged===true,guardChecked:p.noticeDelivered===true,grainReturned:won(p),ferryLedgerRecorded:won(p),reported:won(p)&&p.grainReturned===true&&p.ferryLedgerRecorded===true};
  if(!Object.hasOwn(allowed,flag)||!allowed[flag]||p[flag])return false;p[flag]=true;return true;
 });}
 const matches=id=>{const p=progress();return eligible()&&p.guardChecked===true&&!p.wonRun&&typeof id==='string'&&!!id&&p.pending?.runId===id;};
 function begin(){return edit((_,p)=>{if(!p.guardChecked||p.wonRun||locationState().scene!==valley)throw Error('先交告示，並向守糧兵查清扣糧。');p.pending??={runId:crypto.randomUUID()};return p.pending.runId;});}
 function cancel(id){return edit((_,p)=>{if(!id||p.pending?.runId!==id||p.wonRun)return false;delete p.pending;return true;});}
 function settle(id,outcome,coins){
  if(!eligible()||!id||!['victory','retreat','defeat'].includes(outcome)||!Number.isSafeInteger(coins)||coins<0)return false;
  const p=progress();if(!p.pending&&p.last?.runId===id)return p.last.outcome===outcome;
  return edit((s,d)=>{if(!matches(id))return false;if(outcome==='victory')d.wonRun=id;d.last={runId:id,outcome};delete d.pending;SharedWallet.init(s).coins=coins;return true;});
 }
 function land(id,outcome){const p=progress();if(!eligible()||p.last?.runId!==id||p.last.outcome!==outcome)return false;const s=locationState();s.scene=outcome==='victory'?valley:landing;s.active=null;localStorage.setItem(cityKey,JSON.stringify(s));return true;}
 return {landing,valley,eligible,progress,won,arrive,advance,matches,begin,cancel,settle,land};
})();
window.SouthernValleyUI=(()=>{
 let api,busy=false;
 const m=SouthernValley,{landing,valley,eligible,progress,won}=m,prefix='southern-valley:';
 const ownsScene=name=>name===valley&&eligible()&&progress().arrived===true;
 const completed=()=>eligible()&&won()&&progress().grainReturned===true&&progress().ferryLedgerRecorded===true&&progress().reported===true;
 const say=(who,line)=>api.talk([[who,line]]);
 const talk=(lines,flag)=>api.talk(lines,prefix+flag);
 function departurePoint(){
  if(!eligible())return null;
  return ['赴河谷',57,64,()=>{
   if(!eligible()||api.state.scene!==landing)return;
   api.menu('赴荊南河谷','由岸邊陸路去河谷，不搭船或改動郡縣通行。也可先留江陵南渡。',[
    ['確認赴荊南河谷',()=>{if(!eligible()||api.state.scene!==landing)return;m.arrive();api.go(valley);}],
    ['稍後再去',()=>{}]
   ]);
  }];
 }
 function challenge(){
  api.menu('零陵守糧處','只解除扣糧的守軍，不攻兩郡城門；可先原路回南渡整備。',[
   ['開始作戰',start],['稍作整備',()=>{}]
  ]);
 }
 function start(){
  if(!ownsScene(valley)||api.state.scene!==valley||busy||!progress().guardChecked||won())return;
  let run;const g=FiveVFiveGame;
  try{
   const s=g.read();
   if(s.battle){
    const id=s.battle.southernValley?.runId,p=progress();
    if(id&&(id===p.pending?.runId||id===p.last?.runId)){location.href='index.html?campaign=1';return;}
    throw Error('請先結束目前戰鬥。');
   }
   if(s.journey)throw Error('請先完成目前行程。');
   run=m.begin();g.beginSouthernValley(run);api.end();busy=true;location.href='index.html?campaign=1';
  }catch(e){busy=false;if(run&&!g.read().battle?.southernValley)m.cancel(run);api.notice('尚未進入戰鬥：'+e.message);}
 }
 function scene(name){
  if(!ownsScene(name))return null;
  const p=progress(),points=[
   ['回南渡',50,91,()=>api.go(landing)],
   ...[window.ChangshaNegotiationUI?.departurePoint()].filter(Boolean),
   ['看遠路',62,21,()=>say('旁白','遠處谷路目前只供查看，不通往其他城。')]
  ];
  if(!p.briefed)points.push(['郡吏',47,41,()=>talk([
   ['郡吏','武陵肯交渡冊，零陵城外卻有兵扣了春糧。'],
   ['郡吏','若從城門先打，兩岸的船都要停。']
  ],'briefed')]);
  else if(!p.noticeArranged)points.push(['劉備',31,49,()=>talk([
   ['劉備','把安民告示交給渡工。'],
   ['劉備','還糧之後再由地方推人管倉，不更改今年的糧額。']
  ],'noticeArranged')]);
  else if(!p.noticeDelivered)points.push(['渡工',17,38,()=>talk([
   ['渡工','安民告示交到這裡了，請先別擾動兩岸的船。'],
   ['渡工','右岔是扣糧處；武陵的渡冊仍在另一邊，稍後分開登記。']
  ],'noticeDelivered')]);
  else if(!p.guardChecked)points.push(['問守糧兵',79,41,()=>talk([
   ['郡吏','右岔糧棚就是春糧被扣的地方。'],
   ['郡吏','守軍不肯放糧。只解除這批守軍，不進零陵城。']
  ],'guardChecked')]);
  else if(!won(p))points.push(['迎敵',79,41,challenge]);
  else{
   points.push(['零陵開倉',86,32,()=>p.grainReturned?say('郡吏','被扣的春糧已交還百姓，不會再分配。'):talk([
    ['郡吏','零陵在此開倉，百姓可先領回被扣的春糧。'],
    ['郡吏','原糧額不改；各里共同在租簿具名，由地方推人管倉。']
   ],'grainReturned')]);
   points.push(['武陵渡冊',28,34,()=>p.ferryLedgerRecorded?say('渡工','武陵渡冊已有登記；玩家不在這裡搭船。'):talk([
    ['渡工','武陵送來渡冊，同意開渡來議。'],
    ['渡工','另外登冊，不用零陵那份糧簿代替。']
   ],'ferryLedgerRecorded')]);
   if(p.grainReturned&&p.ferryLedgerRecorded)points.push(['郡吏',47,41,()=>p.reported?say('郡吏','兩地分別覆命過，仍能原路回南渡。'):talk([
    ['郡吏','零陵開倉還糧，武陵送來渡冊，已分開登記。'],
    ['劉備','別把兩地寫成一座被攻下的城。武陵是開渡來議，零陵是拿回被扣的糧。']
   ],'reported')]);
  }
  return {image:'荊南河谷-v1.webp',points};
 }
 function finish(action){
  if(!action?.startsWith(prefix))return false;
  const a=api.state.active,flag=action.slice(prefix.length);
  if(a?.action!==action||a.index!==a.lines.length-1||!m.advance(flag))throw Error('請先完成荊南河谷當前的交代。');
  api.end();api.render();
  if(flag==='reported')api.notice('武陵渡冊與零陵返糧分開覆命完成。可原路回南渡，未變更郡縣通行。');
  return true;
 }
 return {install:c=>api=c,ownsScene,departurePoint,scene,finish,completed};
})();
