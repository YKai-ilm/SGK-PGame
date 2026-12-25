'use strict';
window.XuzhouSplit=(()=>{
 const key='sgk-swallow-interface-preview-v1',cityKey='sgk-swallow-xuzhou-story-v1',road='徐州方向驛道',post='徐州外驛';
 const read=()=>JSON.parse(localStorage.getItem(key)||'{}');
 const locationState=()=>JSON.parse(localStorage.getItem(cityKey)||'{}');
 const progress=()=>read().storyEvents?.xuzhouSplit||{};
 const eligible=()=>window.SWALLOW_CAMPAIGN===true&&window.XuduPassageUI?.completed()===true;
 function edit(fn){
  if(!eligible())return false;
  const s=read(),p=s.storyEvents.xuzhouSplit??={};const result=fn(s,p);
  if(result!==false)localStorage.setItem(key,JSON.stringify(s));return result;
 }
 function arrive(){return edit((_,p)=>{if(p.arrived)return false;p.arrived=true;return true;});}
 function brief(){return edit((_,p)=>{if(!p.arrived||p.briefed||locationState().scene!==post)return false;p.briefed=true;return true;});}
 const matches=id=>{const p=progress();return eligible()&&p.arrived===true&&p.briefed===true&&!p.wonRun&&typeof id==='string'&&id!==''&&p.pending?.runId===id;};
 function begin(){return edit((_,p)=>{if(!p.arrived||!p.briefed||p.wonRun||locationState().scene!==post)throw Error('請先在徐州外驛問清封門原因。');p.pending??={runId:crypto.randomUUID()};return p.pending.runId;});}
 function cancel(id){return edit((_,p)=>{if(!id||p.pending?.runId!==id||p.wonRun)return false;delete p.pending;return true;});}
 function settle(id,outcome,coins){
  if(!eligible()||!id||!['victory','retreat','defeat'].includes(outcome)||!Number.isSafeInteger(coins)||coins<0)return false;
  const p=progress();if(!p.pending&&p.last?.runId===id)return p.last.outcome===outcome;
  return edit((s,d)=>{if(!matches(id))return false;if(outcome==='victory')d.wonRun=id;d.last={runId:id,outcome};delete d.pending;SharedWallet.init(s).coins=coins;return true;});
 }
 function land(id,outcome){
  const p=progress();if(!eligible()||p.last?.runId!==id||p.last?.outcome!==outcome)return false;
  const s=locationState();s.scene=outcome==='victory'?post:road;s.active=null;localStorage.setItem(cityKey,JSON.stringify(s));return true;
 }
 function depart(move){
  const p=progress();if(!eligible()||p.routed||!p.wonRun||p.last?.runId!==p.wonRun||p.last.outcome!=='victory'||locationState().scene!==post)return false;
  move(road);
  if(locationState().scene!==road)return false;
  return edit((_,next)=>{next.routed=true;next.fivePassesVersion=1;return true;});
 }
 return {post,road,eligible,progress,arrive,brief,matches,begin,cancel,settle,land,depart};
})();
window.XuzhouSplitUI=(()=>{
 let api,busy=false;
 const {post,road,eligible,progress}=XuzhouSplit,action='xuzhou-split:briefed';
 const ownsScene=name=>name===post&&eligible()&&progress().arrived===true;
 const say=(who,line)=>api.talk([[who,line]]);
 const move=name=>()=>api.go(name);
 function roadPoints(){
  if(!eligible())return [];
  const points=[['往外驛',55,25,()=>{if(!eligible()||api.state.scene!==road)return;XuzhouSplit.arrive();api.go(post);}]];
  if(progress().routed){const journey=window.FivePassesUI?.departurePoint();if(journey)points.push(journey);}
  if(progress().routed&&window.FivePasses?.readyForGucheng()!==false)points.push(window.GuchengLeadUI?.departurePoint()||['古城去向',18,64,()=>say('旁白','回程中幾路同伴走散，並非死訊。尚未到古城，可先循來路回許都。')]);
  return points;
 }
 function challenge(){
  api.menu('徐州分道','車冑拒絕放行。只為逼退守軍、打開撤路，不進城。',[
   ['開始作戰',start],['稍作整備',()=>{}]
  ]);
 }
 function start(){
  if(!ownsScene(api.state.scene)||busy||!progress().briefed||progress().wonRun)return;
  let run;
  try{
   const g=FiveVFiveGame,s=g.read();
   if(s.battle){
    const id=s.battle.xuzhouSplit?.runId,p=progress();
    if(id&&(id===p.pending?.runId||id===p.last?.runId)){location.href='index.html?campaign=1';return;}
    throw Error('請先結束目前的戰鬥。');
   }
   if(s.journey)throw Error('請先結束目前的行程。');
   run=XuzhouSplit.begin();api.end();g.beginXuzhouSplit(run);
   busy=true;location.href='index.html?campaign=1';
  }catch(e){busy=false;if(run&&!FiveVFiveGame.read().battle?.xuzhouSplit)XuzhouSplit.cancel(run);api.notice('尚未進入戰鬥：'+e.message);}
 }
 function scene(name){
  if(!ownsScene(name))return null;
  const p=progress(),points=[
   ['原路退出',49,91,move(road)],
   ['驛棚',77,45,()=>say('驛卒',p.wonRun?'守軍已退。城門仍封著；要整隊撤離，可從左側集結岔路走。':'車冑仍封著城門。原路可返回許都方向。')]
  ];
  if(!p.briefed)points.push(['車冑',51,34,()=>api.talk([
   ['車冑','朝廷文書只許過驛，誰准你們帶兵入城？'],
   ['劉備','城中有人尚未撤出，我們來接他們。開門放行，這一戰本可不打。'],
   ['車冑','城門不開。過驛的文書，不是進城的軍令。']
  ],action)]);
  else if(!p.wonRun)points.push(['迎敵',51,34,challenge]);
  else if(!p.routed)points.push(['集結岔路',14,47,()=>{
   api.menu('集結岔路','守軍已退。要帶隊沿這條岔路整隊撤離嗎？也可先留下查看。',[
    ['確認撤離',()=>{
     if(!XuzhouSplit.depart(n=>api.go(n)))return;
     api.render();
     api.talk([
      ['劉備','若此後走散，不要拿誰的敗報當死訊。能到古城的，再到城門點名。'],
      ['旁白','回程途中數路行跡分散；收藏的字卡不變，失聯也不等於身故。']
     ]);
    }],['稍候再走',()=>{}]
   ]);
  }]);
  return {image:'徐州外驛-v1.webp',points};
 }
 function finish(next){
  if(next!==action)return false;
  const a=api.state.active;
  if(!ownsScene(api.state.scene)||a?.action!==next||a.index!==a.lines.length-1||!XuzhouSplit.brief())throw Error('請先完成徐州外驛當前的問話。');
  api.end();api.render();return true;
 }
 return {install:c=>api=c,ownsScene,roadPoints,scene,finish,completed:()=>eligible()&&progress().routed===true};
})();
