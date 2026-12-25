'use strict';
window.XiapiGate=(()=>{
 const key='sgk-swallow-interface-preview-v1',cityKey='sgk-swallow-xuzhou-story-v1',slope='下邳水門',camp='下邳城外';
 const read=()=>JSON.parse(localStorage.getItem(key)||'{}');
 const progress=()=>read().storyEvents?.xiapiWatergate||{};
 const eligible=()=>window.XiaopeiStayUI?.completed()===true;
 function edit(fn){
  if(!eligible())return false;
  const s=read(),p=s.storyEvents.xiapiWatergate??={};
  const result=fn(s,p);
  if(result!==false)localStorage.setItem(key,JSON.stringify(s));return result;
 }
 function advance(flag){return edit((_,p)=>{
  const gates={lantern:!p.wonRun,prepared:p.lantern===true&&!p.wonRun,checked:p.prepared===true&&typeof p.wonRun==='string'&&!!p.wonRun};
  if(!Object.hasOwn(gates,flag)||!gates[flag]||p[flag])return false;p[flag]=true;return true;
 });}
 function matches(runId){const p=progress();return eligible()&&p.lantern===true&&p.prepared===true&&!p.wonRun&&typeof runId==='string'&&!!runId&&p.pending?.runId===runId;}
 function begin(){
  const run=edit((_,p)=>{
   if(p.lantern!==true||p.prepared!==true||p.wonRun)throw Error('先在水門向陳登確認船與乾路。');
   p.pending??={runId:crypto.randomUUID()};return p.pending.runId;
  });
  if(!run)throw Error('先在小沛館舍聽完陳登的留燈線索。');return run;
 }
 function cancel(run){return edit((_,p)=>{if(!run||p.pending?.runId!==run||p.wonRun)return false;delete p.pending;return true;});}
 function settle(runId,outcome,coins){
  if(!eligible()||!runId||!['victory','defeat','retreat'].includes(outcome)||!Number.isSafeInteger(coins)||coins<0)return false;
  const old=progress();if(!old.pending&&old.last?.runId===runId)return old.last.outcome===outcome;
  return edit((s,p)=>{
   if(!matches(runId))return false;
   if(outcome==='victory')p.wonRun=runId;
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
window.XiapiGateUI=(()=>{
 let api,busy=false;
 const {slope:water,camp:outer}=XiapiGate,edge='小沛至下邳交界',town='下邳城內',tower='白門樓',storyKey='sgk-swallow-interface-preview-v1',prefix='xiapi-watergate:';
 const q=XiapiGate.progress,eligible=XiapiGate.eligible;
 const say=(who,line)=>api.talk([[who,line]]);
 const talk=(lines,flag)=>api.talk(lines,prefix+flag),move=n=>()=>api.go(n);
 const towerReady=()=>eligible()&&q().checked===true&&q().prepared===true&&!!q().wonRun;
 const chapter=()=>JSON.parse(localStorage.getItem(storyKey)||'{}').storyEvents?.xiapiHandover?.phase;
 const ownsScene=name=>[outer,water,town,tower].includes(name)&&eligible()&&(name===outer||name===water&&q().lantern===true||name===town&&q().checked===true||name===tower&&towerReady());
 function chen(){
  const p=q();
  if(p.checked){say('陳登','船、人、傷者先前已點妥，循原路可回城外；不必再點。');return;}
  if(p.wonRun){talk([
   ['陳登','船已夠數。張遼的人放下兵器，願保著傷者一道退出。'],
   ['舟人','依名逐一核對，船都到齊，等候的人都已上岸，受傷的人也已有人接應。'],
   ['劉備','船、人和傷者都確認了。請先安頓傷者；城外的路可以走，城中的事還得另議。']
  ],'checked');return;}
  if(p.prepared){say('陳登','船與乾路均已確認。整備妥當，可去水門前迎擊高順、張遼。');return;}
  talk([
   ['陳登','白門樓下只剩一道乾脊。人從低處出，你們留在門上吸引守軍。'],
   ['舟人','接應船已對好留燈，可以從未崩塌的乾路往岸邊疏散。'],
   ['劉備','先看人是否都離城，不必追一面旗到水裡。']
  ],'prepared');
 }
 function challenge(){
  if(!eligible()||q().prepared!==true||q().wonRun)return;
  api.menu('下邳水門','高順、張遼仍守撤離口。可以先回城外整備。',[['開始作戰',start],['稍作準備',()=>{}]]);
 }
 function start(){
  if(!eligible()||busy||api.state.scene!==water)return;
  let run;
  try{
   const g=FiveVFiveGame,b=g.read().battle;
   if(b){const id=b.xiapiGate?.runId;if(id&&(id===q().pending?.runId||id===q().last?.runId)){location.href='index.html?campaign=1';return;}throw Error('請先結束目前的戰鬥。');}
   if(g.read().journey)throw Error('請先結束目前的行程。');
   run=XiapiGate.begin();api.end();SwallowCampaign.syncParty();g.beginXiapiGate(run);
   busy=true;location.href='index.html?campaign=1';
  }catch(e){busy=false;if(run&&!FiveVFiveGame.read().battle?.xiapiGate)XiapiGate.cancel(run);api.notice('尚未進入戰鬥：'+e.message);}
 }
 function edgePoint(){return eligible()?['赴城外',72,67,move(outer)]:null;}
 function scene(name){
  if(!ownsScene(name))return null;
  const p=q();
  if(name===outer){
   const points=[['回交界',50,89,move(edge)]];
   if(p.lantern)points.push(['往水門',67,35,move(water)]);
   else points.push(['問燈號',66,50,()=>talk([
    ['守路舟人','陳登先前留了燈，認對岸矮燈，沿石堤去，不要踏上崩堤。'],
    ['劉備','路認得了。待走到水門，再請陳登點船與乾路。']
   ],'lantern')]);
   if(p.checked)points.push(['進城內',44,43,move(town)]);
   const xudu=window.XuduPlumUI?.departurePoint();if(xudu)points.push(xudu);
   return {image:'小沛至下邳交界-v1.webp',points};
  }
  if(name===town){
   const points=[['回城外',50,90,move(outer)],['告示',69,47,()=>say('城中書吏',chapter()==='closed'?'傷者與戶口已另列，徐州城務暫由曹軍接手。':'百姓與傷者先安頓。曹操、劉備正在白門樓商議後續。')]];
   if(towerReady())points.push(['赴白門樓',58,22,move(tower)]);
   return {image:'下邳城內-v1.webp',points};
  }
  if(name===tower)return {image:'白門樓-v1.webp',points:[
   ['回城內',50,91,move(town)],
   ['曹操',41,24,()=>chapter()?
    say('劉備','白門樓已議過。徐州後續按糜竺所交名冊辦理。'):
    talk([
     ['曹操','呂布已縛於樓前。水門只報守住撤口，樓中另議守備、城務，先聽此事。'],
     ['劉備','受傷的人先醫治，還未歸家的戶口也要查清。水門的船冊不可拿來代替城中簿冊。'],
     ['曹操','我軍暫管城務。交接的清冊，請另向糜竺核實。']
    ],'hearing')],
   ...(chapter()?[['糜竺',70,55,()=>chapter()==='closed'?
    say('糜竺','傷者與戶口已有交接紀錄。離樓循原路回下邳城。'):
    talk([
     ['糜竺','我把傷者與待查戶口分冊記下，名單照實交接，不把已安置的百姓再列作失散。'],
     ['劉備','徐州城務暫由曹軍接理；這次只交接紀錄，不另交府印。'],
     ['糜竺','簿冊已記妥。要離開白門樓，循原路回下邳城。']
    ],'handover')]]:[])
  ]};
  const points=[
   ['陳登',29,44,chen],['民船',72,49,()=>say('舟人',p.checked?'船已核對，傷者有人照料。':'民船暫泊在此。先向陳登核對接應的人與路。')],
   ['回城外',50,91,move(outer)]
  ];
  if(p.prepared&&!p.wonRun)points.push(['迎敵',16,28,challenge]);
  return {image:'下邳水門-v1.webp',points};
 }
 function finish(action){
  if(!action?.startsWith(prefix))return false;
  const flag=action.slice(prefix.length),active=api.state.active;
  if(flag==='hearing'||flag==='handover'){
   const required=flag==='hearing'?undefined:'heard';
   if(!towerReady()||api.state.scene!==tower||active?.action!==action||active.index!==active.lines.length-1||chapter()!==required)
    throw Error('請先完成白門樓當前的交代。');
   const save=JSON.parse(localStorage.getItem(storyKey));
   save.storyEvents.xiapiHandover={phase:flag==='hearing'?'heard':'closed'};
   localStorage.setItem(storyKey,JSON.stringify(save));api.end();api.render();
   if(flag==='handover')api.notice('徐州交接已記錄，第七章完成。可循原路回下邳城。要赴許都時，請到下邳城外自行確認。');
   return true;
  }
  if(!eligible()||api.state.scene!==(flag==='lantern'?outer:water)||active?.action!==action||
   active.index!==active.lines.length-1||(!XiapiGate.advance(flag)&&!q()[flag]))throw Error('請先完成水門當前的交代。');
  api.end();api.render();
  if(flag==='checked')api.notice('船、人、傷者已核對。可返回下邳城外，再入城安頓。城內另有通往白門樓的側路。');
  return true;
 }
 return {install:c=>api=c,ownsScene,edgePoint,scene,finish,chapterCompleted:()=>towerReady()&&chapter()==='closed'};
})();
