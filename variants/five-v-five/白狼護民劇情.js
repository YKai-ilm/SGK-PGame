'use strict';
window.WhiteWolf=(()=>{
 const key='sgk-swallow-interface-preview-v1',cityKey='sgk-swallow-xuzhou-story-v1',slope='白狼坡',camp='北平軍營';
 const read=()=>JSON.parse(localStorage.getItem(key)||'{}');
 const progress=()=>read().storyEvents?.northEscort||{};
 const eligible=()=>window.WhiteHorseUI?.routeReady()===true;
 function edit(fn){
  if(!eligible())return false;
  const s=read(),p=s.storyEvents.northEscort??={};
  const result=fn(s,p);
  if(result!==false)localStorage.setItem(key,JSON.stringify(s));return result;
 }
 function advance(flag){return edit((_,p)=>{
  const gates={scouted:!p.wonRun&&!p.pending,checked:typeof p.wonRun==='string'&&!!p.wonRun,reported:p.checked===true&&!!p.wonRun};
  if(!Object.hasOwn(gates,flag)||!gates[flag]||p[flag])return false;p[flag]=true;return true;
 });}
 function matches(runId){const p=progress();return eligible()&&p.scouted===true&&!p.wonRun&&typeof runId==='string'&&!!runId&&p.pending?.runId===runId;}
 function begin(){
  const run=edit((_,p)=>{
   if(p.scouted!==true||p.wonRun)throw Error('請先向趙雲確認待援的車隊。');
   p.pending??={runId:crypto.randomUUID()};return p.pending.runId;
  });
  if(!run)throw Error('先做完白馬軍書並查明白狼坡方向。');return run;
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
window.WhiteWolfUI=(()=>{
 let api,busy=false;
 const {slope,camp}=WhiteWolf,prefix='white-wolf:';
 const q=WhiteWolf.progress,eligible=WhiteWolf.eligible;
 const say=(who,line)=>api.talk([[who,line]]);
 const talk=(lines,flag)=>api.talk(lines,prefix+flag);
 function zhao(){
  const p=q();
  if(p.reported){say('趙雲','軍營已收下名冊，末車也到了。此處可循原路回去。');return;}
  if(p.checked){say('趙雲','末車已和名冊核對，請回軍營向公孫將軍覆命。');return;}
  if(p.wonRun){talk([
   ['趙雲','追兵已退。請把名冊攤開，我把最後一車的住戶逐一叫來。'],
   ['邊民','先前掉隊的孩童已和家人會合，最後一車，人在，車也在。'],
   ['劉備','末車已點清。雲留此照料，我從原路回營交冊。']
  ],'checked');return;}
  if(p.scouted){say('趙雲','我照看車隊與後隊。若已整備，再到上坡路口迎敵。');return;}
  talk([
   ['趙雲','車軸折在坡上，前隊已過去，後面仍有幾戶未能挪動。'],
   ['劉備','且用公孫將軍的名冊核對待援的幾戶。你留下看護，我等到坡口擋一陣。'],
   ['趙雲','都對上了。我守在斷車旁，等路通再把最後一車送下坡。']
  ],'scouted');
 }
 function challenge(){
  if(!eligible()||!q().scouted||q().wonRun)return;
  api.menu('白狼護民','擊退堵在坡口的邊塞騎兵與北地斥候。可先回營整備；趙雲留下守護車隊，不加入編隊。',[
   ['開始作戰',start],['稍作準備',()=>{}]
  ]);
 }
 function start(){
  if(!eligible()||busy||api.state.scene!==slope)return;
  let run;
  try{
   const game=FiveVFiveGame,active=game.read().battle;
   if(active){
    const id=active.whiteWolf?.runId;if(id&&(id===q().pending?.runId||id===q().last?.runId)){location.href='index.html?campaign=1';return;}
    throw Error('請先結束目前的戰鬥。');
   }
   if(game.read().journey)throw Error('請先結束目前的行程。');
   run=WhiteWolf.begin();api.end();api.save();
   SwallowCampaign.syncParty();game.beginWhiteWolf(run);
   busy=true;location.href='index.html?campaign=1';
  }catch(e){busy=false;if(run&&!FiveVFiveGame.read().battle?.whiteWolf)WhiteWolf.cancel(run);api.notice('尚未進入戰鬥：'+e.message);}
 }
 function ownsScene(name){return name===slope&&eligible();}
 function scene(name){
  if(!ownsScene(name))return null;
  const p=q(),points=[
   ['邊民',23,45,()=>say('邊民',p.checked?'末車的人已點齊，大家沿原來的路回營。':'車軸折了，我們先守在路旁。右手斷車旁可找趙雲。')],
   ['趙雲',79,47,zhao],['回軍營',50,89,()=>api.go(camp)]
  ];
  if(p.scouted&&!p.wonRun)points.push(['迎敵',66,27,challenge]);
  return {image:'白狼坡-v1.webp',points};
 }
 function campRoster(){
  if(!eligible()||api.state.scene!==camp)return false;
  const p=q();if(!p.wonRun)return false;
  if(p.reported){say('公孫瓚','名冊已核對收好。白狼坡可再回訪，不必重交；後續軍務尚未下達。');return true;}
  if(!p.checked){say('公孫瓚','守住坡口不等於全員回來。請先回白狼坡，與趙雲清點末車，再來交冊。');return true;}
  api.menu('白狼護民｜交冊','坡口已通，趙雲點過最後一車。',[['交回邊民名冊',()=>talk([
   ['劉備','趙雲與我已逐戶點過末車，人車都齊。此為邊民名冊。'],
   ['公孫瓚','名冊已收。這回守住的是人，不是山口。先讓大家在北平安頓。']
  ],'reported')],['稍後再交',()=>{}]]);return true;
 }
 function finish(action){
  if(!action?.startsWith(prefix))return false;
  const flag=action.slice(prefix.length),active=api.state.active;
  if(!eligible()||api.state.scene!==(flag==='reported'?camp:slope)||active?.action!==action||active.index!==active.lines.length-1||
   (!WhiteWolf.advance(flag)&&!q()[flag]))throw Error('請先完成白狼坡當前軍情。');
  api.end();api.render();
  if(flag==='checked')api.notice('最後一車已核對，請原路回北平軍營向公孫瓚交冊。');
  if(flag==='reported')api.notice('白狼護民已交冊。後續軍務尚未下達。');
  return true;
 }
 return {install:c=>api=c,ownsScene,scene,campRoster,finish};
})();
