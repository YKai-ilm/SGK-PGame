'use strict';
window.LuochengSignal=(()=>{
 const key='sgk-swallow-interface-preview-v1',cityKey='sgk-swallow-xuzhou-story-v1',landing='葭萌關道',valley='雒城山徑';
 const read=()=>JSON.parse(localStorage.getItem(key)||'{}'),locationState=()=>JSON.parse(localStorage.getItem(cityKey)||'{}');
 const progress=()=>read().storyEvents?.luochengSignal||{};
 const eligible=()=>window.SWALLOW_CAMPAIGN===true&&window.JiamengReliefUI?.completed()===true;
 const won=(p=progress())=>p.guardChecked===true&&typeof p.wonRun==='string'&&!!p.wonRun&&p.last?.runId===p.wonRun&&p.last.outcome==='victory';
 function edit(fn){if(!eligible())return false;const s=read(),p=s.storyEvents.luochengSignal??={},r=fn(s,p);if(r!==false)localStorage.setItem(key,JSON.stringify(s));return r;}
 const arrive=()=>edit((_,p)=>{if(locationState().scene!==landing||p.arrived)return false;p.arrived=true;return true;});
 function advance(flag){return edit((_,p)=>{
  if(locationState().scene!==valley)return false;
  const allowed={briefed:p.arrived===true,guardChecked:p.briefed===true,medicBriefed:won(p)};
  if(!Object.hasOwn(allowed,flag)||!allowed[flag]||p[flag])return false;p[flag]=true;return true;
 });}
 const fate=(p=progress())=>won(p)&&p.medicBriefed===true&&p.fateRun===p.wonRun&&(
  p.fate==='recovering'&&p.route==='rescue'&&p.treatedRun===p.wonRun ||
  p.fate==='deadConfirmed'&&p.route==='press'&&p.witnessRun===p.wonRun&&p.musterRun===p.wonRun
 )?p.fate:null;
 function decision(route){return edit((_,p)=>{
  if(locationState().scene!==valley||!won(p)||p.medicBriefed!==true||p.fate||!['rescue','press'].includes(route))return false;
  if(p.route===route)return true;
  p.route=route;delete p.treatedRun;delete p.witnessRun;delete p.musterRun;return true;
 });}
 function confirm(flag){return edit((_,p)=>{
  if(locationState().scene!==valley||!won(p)||p.medicBriefed!==true||p.fate)return false;
  const id=p.wonRun;
  if(flag==='treated'&&p.route==='rescue'&&!p.treatedRun){p.treatedRun=id;return true;}
  if(flag==='witness'&&p.route==='press'&&!p.witnessRun){p.witnessRun=id;return true;}
  if(flag==='muster'&&p.route==='press'&&p.witnessRun===id&&!p.musterRun){p.musterRun=id;return true;}
  if(flag==='recovering'&&p.route==='rescue'&&p.treatedRun===id||flag==='deadConfirmed'&&p.route==='press'&&p.witnessRun===id&&p.musterRun===id){
   p.fate=flag;p.fateRun=id;return true;
  }return false;
 });}

 const matches=id=>{const p=progress();return eligible()&&p.guardChecked===true&&!p.wonRun&&typeof id==='string'&&!!id&&p.pending?.runId===id;};
 function begin(){return edit((_,p)=>{if(!p.guardChecked||p.wonRun||locationState().scene!==valley)throw Error('先聽斥候與龐統交代，再接戰。');p.pending??={runId:crypto.randomUUID()};return p.pending.runId;});}
 function cancel(id){return edit((_,p)=>{if(!id||p.pending?.runId!==id||p.wonRun)return false;delete p.pending;return true;});}
 function settle(id,outcome,coins){
  if(!eligible()||!id||!['victory','retreat','defeat'].includes(outcome)||!Number.isSafeInteger(coins)||coins<0)return false;
  const p=progress();if(!p.pending&&p.last?.runId===id)return p.last.outcome===outcome;
  return edit((s,d)=>{if(!matches(id))return false;if(outcome==='victory')d.wonRun=id;d.last={runId:id,outcome};delete d.pending;SharedWallet.init(s).coins=coins;return true;});
 }
 function land(id,outcome){const p=progress();if(!eligible()||p.last?.runId!==id||p.last.outcome!==outcome)return false;const s=locationState();s.scene=outcome==='victory'?valley:landing;s.active=null;localStorage.setItem(cityKey,JSON.stringify(s));return true;}
 return {landing,valley,eligible,progress,won,arrive,advance,fate,decision,confirm,matches,begin,cancel,settle,land};
})();
window.LuochengSignalUI=(()=>{
 let api,busy=false;
 const m=LuochengSignal,{landing,valley,eligible,progress,won,fate}=m,prefix='luocheng-signal:';
 const ownsScene=name=>name===valley&&eligible()&&progress().arrived===true;
 const completed=()=>eligible()&&!!fate();
 const say=(who,line)=>api.talk([[who,line]]);
 const talk=(lines,flag)=>api.talk(lines,prefix+flag);
 function departurePoint(){
  if(!eligible())return null;
  return ['赴雒城',64,65,()=>{
   if(!eligible()||api.state.scene!==landing)return;
   api.menu('赴雒城山徑','沿山道赴雒城外，仍可暫緩、原路回葭萌；不進雒城城內。',[
    ['確認赴雒城山徑',()=>{if(!eligible()||api.state.scene!==landing)return;m.arrive();api.go(valley);}],
    ['稍後再去',()=>{}]
   ]);
  }];
 }
 function challenge(){api.menu('雒城山徑伏兵','只打通山徑。進退及戰鬥倒地都不能判定龐統生死；也可回葭萌整備。',[
  ['開始作戰',start],['稍作整備',()=>{}]
 ]);}
 function start(){
  if(!ownsScene(valley)||api.state.scene!==valley||busy||!progress().guardChecked||won())return;
  let run;const g=FiveVFiveGame;
  try{
   const s=g.read();
   if(s.battle){
    const id=s.battle.luochengSignal?.runId,p=progress();
    if(id&&(id===p.pending?.runId||id===p.last?.runId)){location.href='index.html?campaign=1';return;}
    throw Error('請先結束目前戰鬥。');
   }
   if(s.journey)throw Error('請先完成目前行程。');
   run=m.begin();g.beginLuochengSignal(run);api.end();busy=true;location.href='index.html?campaign=1';
  }catch(e){busy=false;if(run&&!g.read().battle?.luochengSignal)m.cancel(run);api.notice('尚未進入戰鬥：'+e.message);}
 }
 function signal(){
  if(!ownsScene(valley)||api.state.scene!==valley||!won()||!progress().medicBriefed||fate())return;
  function select(route){if(ownsScene(valley)&&api.state.scene===valley&&m.decision(route))api.render();}
  api.menu('決定前哨去向','選擇只安排人員，不代定生死。還可先留待核實；最後口信另行確認。',[
   ['先接龐統與傷兵',()=>select('rescue')],
   ['主力前進，先記失聯',()=>select('press')],
   ['暫不決定',()=>{}]
  ]);
 }
 function scene(name){
  if(!ownsScene(name))return null;
  const p=progress(),outcome=fate(p),points=[
   ['回葭萌',50,91,()=>api.go(landing)],
   ['看油燈',74,24,()=>say('旁白','遠屋油燈只用以辨位，這裡沒有入城入口。')]
  ];
  if(!p.briefed)points.push(['斥候',16,43,()=>talk([
   ['斥候','前路有伏。民間把這段山路說作落鳳坡。'],
   ['斥候','戰簿只記雒城；軍籍與民間稱呼分開。']
  ],'briefed')]);
  else if(!p.guardChecked)points.push(['龐統',46,46,()=>talk([
   ['龐統','我先問清傷兵的位置。'],
   ['龐統','谷口若有新消息，照所選信號傳回，不可追一面旗。']
  ],'guardChecked')]);
  else if(!won(p))points.push(['迎敵',46,46,challenge]);
  else if(outcome){
   points.push(outcome==='recovering'?['軍醫',82,37,()=>say('軍醫','龐統已活著接回，在休養；本段不再帶傷出行。')]:['軍吏',82,37,()=>say('軍吏','人證和軍籍已核對，龐統於雒城陣亡。記錄不會重寫。')]);
   const conference=window.LuochengConferenceUI?.departurePoint();if(conference)points.push(conference);
  }else if(!p.medicBriefed)points.push(['軍醫',82,37,()=>talk([
   ['軍醫','雒城油燈已亮，我留一間屋給前哨。'],
   ['軍醫','死傷只憑人證與軍籍。失聯的人，不能寫成已死。']
  ],'medicBriefed')]);
  else {
   points.push(['選信號',46,46,signal]);
   if(p.route==='rescue'){
    if(p.treatedRun!==p.wonRun)points.push(['接傷兵',70,46,()=>talk([
     ['前哨','按信號把龐統與傷兵移到軍醫棚下。'],
     ['軍醫','已當面見到龐統仍有呼吸，先安置，不再追軍。']
    ],'treated')]);
    else points.push(['軍醫',82,37,()=>talk([
     ['軍醫','人已接回。龐統還活著，傷重須休養。'],
     ['軍醫','戰報交由副將，今日不帶傷追軍。']
    ],'recovering')]);
   }else if(p.route==='press'){
    if(p.witnessRun!==p.wonRun)points.push(['問目擊者',16,43,()=>talk([
     ['目擊者','主力往前時，前哨一度失聯。不是靠戰報猜人。'],
     ['目擊者','我在前哨現地親眼辨認龐統已傷重不治；已把位置與身分交軍吏核對。']
    ],'witness')]);
    else if(p.musterRun!==p.wonRun)points.push(['核軍籍',70,46,()=>talk([
     ['軍吏','前哨未歸只是失聯，不能單憑缺席寫死亡。'],
     ['軍吏','本次現場證人所辨身分和前哨軍籍相符，確認是龐統。']
    ],'muster')]);
    else points.push(['傳令兵',82,37,()=>talk([
     ['傳令兵','目擊與軍籍都有本次紀錄，已辨明傷亡。'],
     ['傳令兵','龐統在雒城陣亡。軍中留他的圖，不替他寫一封不存在的信。']
    ],'deadConfirmed')]);
   }
  }
  return {image:'雒城山徑-v1.webp',points};
 }
 function finish(action){
  if(!action?.startsWith(prefix))return false;
  const a=api.state.active,flag=action.slice(prefix.length);
  const evidence=['treated','witness','muster','recovering','deadConfirmed'].includes(flag);
  if(a?.action!==action||a.index!==a.lines.length-1||!(evidence?m.confirm(flag):m.advance(flag)))throw Error('請先完成雒城山徑當前的查證。');
  api.end();api.render();
  if(flag==='recovering')api.notice('龐統已活著接回休養，雒城雁信完成，可原路返葭萌。');
  if(flag==='deadConfirmed')api.notice('人證和軍籍已核對，龐統的陣亡紀錄已確認。雒城雁信完成，可原路返葭萌。');
  return true;
 }
 return {install:c=>api=c,ownsScene,departurePoint,scene,finish,completed};
})();
