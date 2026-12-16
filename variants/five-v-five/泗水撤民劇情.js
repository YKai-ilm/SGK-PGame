'use strict';
window.SishuiEvac=(()=>{
 const key='sgk-swallow-interface-preview-v1',cityKey='sgk-swallow-xuzhou-story-v1',slope='泗水渡口',camp='徐州北門';
 const read=()=>JSON.parse(localStorage.getItem(key)||'{}');
 const progress=()=>read().storyEvents?.xuzhouEvacuation||{};
 const eligible=()=>window.XuzhouReliefUI?.ownsScene(camp)===true&&window.XuzhouReliefUI.progress().phase==='listed';
 function edit(fn){
  if(!eligible())return false;
  const s=read(),p=s.storyEvents.xuzhouEvacuation??={};
  const result=fn(s,p);
  if(result!==false)localStorage.setItem(key,JSON.stringify(s));return result;
 }
 function advance(flag){return edit((_,p)=>{
  const gates={handed:!p.wonRun,placed:p.handed===true,scouted:p.handed===true&&p.placed===true&&!p.wonRun&&!p.pending,checked:p.handed===true&&p.placed===true&&typeof p.wonRun==='string'&&!!p.wonRun};
  if(!Object.hasOwn(gates,flag)||!gates[flag]||p[flag])return false;p[flag]=true;return true;
 });}
 function matches(runId){const p=progress();return eligible()&&p.handed===true&&p.placed===true&&p.scouted===true&&!p.wonRun&&typeof runId==='string'&&!!runId&&p.pending?.runId===runId;}
 function begin(){
  const run=edit((_,p)=>{
   if(p.handed!==true||p.placed!==true||p.scouted!==true||p.wonRun)throw Error('先交名冊、安置百姓並到岔路確認軍情。');
   p.pending??={runId:crypto.randomUUID()};return p.pending.runId;
  });
  if(!run)throw Error('先在徐州北門領撤民名冊。');return run;
 }
 function cancel(run){return edit((_,p)=>{if(!run||p.pending?.runId!==run||p.wonRun)return false;delete p.pending;return true;});}
 function settle(runId,outcome,coins){
  if(!eligible()||!runId||!['victory','defeat','retreat'].includes(outcome)||!Number.isSafeInteger(coins)||coins<0)return false;
  const old=progress();if(!old.pending&&old.last?.runId===runId)return old.last.outcome===outcome;
  return edit((s,p)=>{
   if(!matches(runId))return false;
   if(outcome==='victory')p.wonRun=runId;
   else p.scouted=false;
   p.last={runId,outcome};delete p.pending;SharedWallet.init(s).coins=coins;return true;
  });
 }
 function land(runId,outcome){
  const last=progress().last;if(!eligible()||last?.runId!==runId||last?.outcome!==outcome)return false;
  const city=JSON.parse(localStorage.getItem(cityKey)||'{}');
  city.scene=outcome==='victory'?slope:camp;city.active=null;localStorage.setItem(cityKey,JSON.stringify(city));return true;
 }
 return {eligible,progress,advance,matches,begin,cancel,settle,land,slope,camp};
})();
window.SishuiEvacUI=(()=>{
 let api,busy=false;
 const {slope:ferry,camp:north}=SishuiEvac,prefix='sishui-evac:';
 const q=SishuiEvac.progress,eligible=SishuiEvac.eligible;
 const say=(who,line)=>api.talk([[who,line]]);
 const talk=(lines,flag)=>api.talk(lines,prefix+flag);
 const ownsScene=name=>name===ferry&&eligible();
 function boat(){
  const p=q();
  if(p.checked){say('船家','最後一船和名冊都對了，兩個孩子也回到家人身邊，不必再點。');return;}
  if(p.wonRun){talk([
   ['船家','最後一船已渡過去。兩個走失的孩子也和家人會合了。請原路回北門，再走回徐州內城。'],
   ['劉備','逐一對過名冊，末船沒有漏人。多謝船家，也請各位先與家人歇息。']
  ],'checked');return;}
  if(p.handed){say('船家',p.placed?'名冊在我手上，等岔路安全再送末船。':'名冊已交，請到糧車旁找劉備安置。');return;}
  talk([['劉備','這是徐州北門的撤民名冊。請與船邊等候的人逐一核對。'],['船家','名冊我收下了。先去糧車旁安置百姓，沒車的先過來。']],'handed');
 }
 function placeLocals(){
  const p=q();
  if(p.placed){say('劉備',p.checked?'船家已點過末船，兩個孩子也回到家人身旁。':'先送沒車的，從糧車騰出位置給孩子們。');return;}
  if(!p.handed){say('邊民','船棚的船家還在等名冊，先把名冊交去吧。');return;}
  talk([['劉備','渡口尚有地方，先送走沒有車的人。糧車卸下兩袋，給幾個孩子坐。'],
        ['邊民','孩子先坐上糧車，還能走的跟在車後。待路口通了就往船棚。']],'placed');
 }
 function fork(){
  const p=q();if(!eligible()||!p.placed||p.wonRun)return;
  if(p.scouted){api.menu('泗水撤民','迎擊曹仁與李典，護住渡口；可先返回北門整備。',[['開始作戰',start],['稍作準備',()=>{}]]);return;}
  talk([['曹仁','隨我逼住路口。對方若退入城，追至城外便止。'],
        ['李典','渡口仍有船。先封岔路，別讓後隊沿堤走脫。'],
        ['劉備','不求追入敵營，只求讓末船安全過去。整備好了，再到岔路迎敵。']],'scouted');
 }
 function start(){
  if(!eligible()||busy||api.state.scene!==ferry)return;
  let run;
  try{
   const game=FiveVFiveGame,active=game.read().battle;
   if(active){
    const id=active.sishuiEvac?.runId;
    if(id&&(id===q().pending?.runId||id===q().last?.runId)){location.href='index.html?campaign=1';return;}
    throw Error('請先結束目前的戰鬥。');
   }
   if(game.read().journey)throw Error('請先結束目前的行程。');
   run=SishuiEvac.begin();api.end();
   SwallowCampaign.syncParty();game.beginSishuiEvac(run);
   busy=true;location.href='index.html?campaign=1';
  }catch(e){busy=false;if(run&&!FiveVFiveGame.read().battle?.sishuiEvac)SishuiEvac.cancel(run);api.notice('尚未進入戰鬥：'+e.message);}
 }
 function scene(name){
  if(!ownsScene(name))return null;
  const p=q(),points=[['船家',80,51,boat],['回北門',50,89,()=>api.go(north)]];
  if(p.handed)points.push(['劉備',23,58,placeLocals]);
  if(p.placed&&!p.wonRun)points.push(['岔路',24,30,fork]);
  return {image:'泗水渡口-v1.webp',points};
 }
 function finish(action){
  if(!action?.startsWith(prefix))return false;
  const flag=action.slice(prefix.length),active=api.state.active;
  if(!eligible()||api.state.scene!==ferry||active?.action!==action||active.index!==active.lines.length-1||
   (!SishuiEvac.advance(flag)&&!q()[flag]))throw Error('請先完成渡口的前一件事。');
  api.end();api.render();
  if(flag==='checked')api.notice('末船已核對，兩個孩子已與家人團聚。泗水撤民完成；可先回北門，再進徐州城主府向陶謙回報。');
  return true;
 }
 return {install:c=>api=c,ownsScene,scene,finish};
})();
