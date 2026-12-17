'use strict';
window.GuchengDrums=(()=>{
 const key='sgk-swallow-interface-preview-v1',cityKey='sgk-swallow-xuzhou-story-v1',road='古城驛道',gate='古城西門外',court='古城西門前庭';
 const read=()=>JSON.parse(localStorage.getItem(key)||'{}');
 const city=()=>JSON.parse(localStorage.getItem(cityKey)||'{}');
 const progress=()=>read().storyEvents?.guchengDrums||{};
 const eligible=()=>window.SWALLOW_CAMPAIGN===true&&window.GuchengLeadUI?.completed()===true;
 const won=p=>typeof p.wonRun==='string'&&!!p.wonRun&&p.last?.runId===p.wonRun&&p.last?.outcome==='victory';
 const gateOpen=(p=progress())=>eligible()&&p.drums===3&&p.guanSeen===true&&won(p);
 function edit(fn){
  if(!eligible())return false;
  const s=read(),p=s.storyEvents.guchengDrums??={};const result=fn(s,p);
  if(result!==false)localStorage.setItem(key,JSON.stringify(s));return result;
 }
 function advance(flag){return edit((_,p)=>{
  const place=city().scene,stage=flag==='clerk'||flag==='guanSeen'?gate:court;
  if(place!==stage||p[flag])return false;
  const allowed={clerk:true,guanSeen:p.clerk===true,zhangSeen:gateOpen(p),reunited:gateOpen(p)&&p.zhangSeen===true,listed:gateOpen(p)&&p.zhangSeen===true&&p.reunited===true};
  if(!Object.hasOwn(allowed,flag)||!allowed[flag])return false;p[flag]=true;return true;
 });}
 function drum(){return edit((_,p)=>{
  if(city().scene!==gate||p.guanSeen!==true)return false;
  const n=p.drums||0;
  if(n===2&&!won(p)||n>=3||n<0)return false;
  p.drums=n+1;return p.drums;
 });}
 function matches(id){const p=progress();return eligible()&&p.guanSeen===true&&p.drums===2&&!p.wonRun&&typeof id==='string'&&id!==''&&p.pending?.runId===id;}
 function begin(){return edit((_,p)=>{if(city().scene!==gate||p.drums!==2||!p.guanSeen||p.wonRun)throw Error('須先聽舊約、敲完前兩聲再迎敵。');p.pending??={runId:crypto.randomUUID()};return p.pending.runId;});}
 function cancel(id){return edit((_,p)=>{if(!id||p.pending?.runId!==id||p.wonRun)return false;delete p.pending;return true;});}
 function settle(id,outcome,coins){
  if(!eligible()||!id||!['victory','retreat','defeat'].includes(outcome)||!Number.isSafeInteger(coins)||coins<0)return false;
  const p=progress();if(!p.pending&&p.last?.runId===id)return p.last.outcome===outcome;
  return edit((s,d)=>{if(!matches(id))return false;if(outcome==='victory')d.wonRun=id;d.last={runId:id,outcome};delete d.pending;SharedWallet.init(s).coins=coins;return true;});
 }
 function land(id,outcome){
  const p=progress();if(!eligible()||p.last?.runId!==id||p.last?.outcome!==outcome)return false;
  const s=city();s.scene=outcome==='victory'?gate:road;s.active=null;localStorage.setItem(cityKey,JSON.stringify(s));return true;
 }
 return {road,gate,court,eligible,progress,gateOpen,advance,drum,matches,begin,cancel,settle,land};
})();
window.GuchengDrumsUI=(()=>{
 let api,busy=false;
 const {gate,court,eligible,progress,gateOpen}=GuchengDrums,prefix='gucheng-drums:';
 const ownsScene=name=>name===court&&gateOpen();
 const say=(who,line)=>api.talk([[who,line]]);
 const talk=(lines,flag)=>api.talk(lines,prefix+flag);
 const move=name=>()=>api.go(name);
 function challenge(){
  api.menu('城門三聲','前兩聲已敲，蔡陽追兵已到。可先回驛道整備；擊退追兵後才敲第三聲。',[
   ['開始作戰',start],['稍作整備',()=>{}]
  ]);
 }
 function start(){
  if(!eligible()||api.state.scene!==gate||busy||progress().drums!==2||progress().wonRun)return;
  let run;
  try{
   const g=FiveVFiveGame,s=g.read();
   if(s.battle){
    const id=s.battle.guchengDrums?.runId,p=progress();
    if(id&&(id===p.pending?.runId||id===p.last?.runId)){location.href='index.html?campaign=1';return;}
    throw Error('請先結束目前戰鬥。');
   }
   if(s.journey)throw Error('請先結束目前行程。');
   run=GuchengDrums.begin();api.end();g.beginGuchengDrums(run);
   busy=true;location.href='index.html?campaign=1';
  }catch(e){busy=false;if(run&&!FiveVFiveGame.read().battle?.guchengDrums)GuchengDrums.cancel(run);api.notice('尚未進入戰鬥：'+e.message);}
 }
 function drumPoint(){
  if(!eligible()||!progress().guanSeen)return null;
  const p=progress(),n=p.drums||0,canRing=n<2||n===2&&!!p.wonRun;
  const label=canRing?['第一聲','第二聲','第三聲'][n]:'看鼓台';
  return [label,89,34,()=>{
   if(!eligible()||api.state.scene!==gate)return;
   const result=GuchengDrums.drum();
   if(result===3){api.render();api.notice('第三聲已響，西門允許入前庭。請由玩家自行進門。');return;}
   if(result){api.render();api.notice(result===1?'第一聲，報到。':'第二聲，示警。先擊退蔡陽追兵。');return;}
   say('守卒',gateOpen()?'鼓已停，前庭可步行進出。':'前兩聲已響，追兵未退，不得先敲第三聲。');
  }];
 }
 function westPoints(){
  if(!eligible())return [];
  const p=progress(),points=[];
  if(!p.clerk)points.push(['城門軍吏',61,28,()=>talk([
   ['城門軍吏','城下有人喊舊約，我們還沒有核對。後隊追兵倒先到了！'],
   ['劉備','先在門外當面確認喊話之人，未核清前別放箭。']
  ],'clerk')]);
  else if(!p.guanSeen)points.push(['關羽',31,50,()=>talk([
   ['關羽','門下是我關羽。先報舊約，不必拿通關文書認人。'],
   ['關羽','擂三聲。第一聲報到，第二聲示警，第三聲才開門。我等先迎追兵，再入城相認。']
  ],'guanSeen')]);
  if(p.drums===2&&!p.wonRun)points.push(['迎追兵',60,60,challenge]);
  if(gateOpen(p))points.push(['入前庭',64,36,move(court)]);
  return points;
 }
 function scene(name){
  if(!ownsScene(name))return null;
  const p=progress(),lines=[
   ['返西門外',66,40,move(gate)]
  ];
  if(!p.zhangSeen)lines.push(['張飛',43,53,()=>talk([
   ['張飛','我張飛在門內。先讓劉備與持舊約憑據的人走近，不要替沒來的人答話。'],
   ['城門軍吏','鼓停了。持憑據的進門相認，不在路上的人不替他答話。']
  ],'zhangSeen')]);
  else lines.push(['相認',43,53,()=>p.reunited?say('張飛','三人已在前庭當面相認。這不是變動行軍編制。'):talk([
   ['關羽','三人都在，舊約當面核對，不靠一紙關牒。'],
   ['張飛','我如今認得是二哥，不是那張借來的關牒。大哥，進來把我們三人的名一起補上。'],
   ['劉備','我們三人在此，請軍吏照實登記。']
  ],'reunited')]);
  if(p.reunited)lines.push(['點名',18,44,()=>p.listed?say('城門軍吏','已登記實際到場的三人，不再重列。'):talk([
   ['城門軍吏','記到場者劉備、關羽、張飛。未到者不代答，舊名簿不重複登記。'],
   ['劉備','人已相認，不必改動原有編制。城外有需要仍可折返。']
  ],'listed')]);
  const runan=window.RunanSupportUI?.departurePoint();if(runan)lines.push(runan);
  return {image:'古城西門前庭-v1.webp',points:lines};
 }
 function finish(action){
  if(!action?.startsWith(prefix))return false;
  const flag=action.slice(prefix.length),a=api.state.active;
  if(a?.action!==action||a.index!==a.lines.length-1||!GuchengDrums.advance(flag))throw Error('請先完成古城當前的交代。');
  api.end();api.render();
  if(flag==='listed')api.notice('已記下現場相認與點名，城門三聲完成。可原路退出，或從前庭自行確認赴汝南。');
  return true;
 }
 return {install:c=>api=c,ownsScene,westPoints,drumPoint,scene,finish,completed:()=>gateOpen()&&progress().listed===true};
})();
