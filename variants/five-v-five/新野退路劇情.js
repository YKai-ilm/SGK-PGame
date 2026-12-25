'use strict';
window.XinyeRetreat=(()=>{
 const key='sgk-swallow-interface-preview-v1',cityKey='sgk-swallow-xuzhou-story-v1',road='新野鄉路',front='新野南道',rally='南道外・收隊處';
 const read=()=>JSON.parse(localStorage.getItem(key)||'{}');
 const locationState=()=>JSON.parse(localStorage.getItem(cityKey)||'{}');
 const progress=()=>read().storyEvents?.xinyeRetreat||{};
 const eligible=()=>window.SWALLOW_CAMPAIGN===true&&window.LongzhongVisitsUI?.completed()===true;
 const won=(p=progress())=>typeof p.wonRun==='string'&&!!p.wonRun&&p.last?.runId===p.wonRun&&p.last.outcome==='victory';
 function edit(fn){
  if(!eligible())return false;
  const s=read(),p=s.storyEvents.xinyeRetreat??={};const result=fn(s,p);
  if(result!==false)localStorage.setItem(key,JSON.stringify(s));return result;
 }
 function arrive(){return edit((_,p)=>{if(p.arrived||locationState().scene!==road||window.XinyeClassic?.ready('xinyeFire')===false)return false;p.arrived=true;return true;});}
 function advance(flag){return edit((_,p)=>{
  const place=locationState().scene;
  const allowed={briefed:p.arrived===true&&place===front,prepared:p.briefed===true&&place===front,reported:p.escorted===true&&won(p)&&place===rally};
  if(!Object.hasOwn(allowed,flag)||!allowed[flag]||p[flag])return false;p[flag]=true;return true;
 });}
 function escort(){return edit((_,p)=>{if(!won(p)||p.escorted||locationState().scene!==rally)return false;p.escorted=true;return true;});}
 const matches=id=>{const p=progress();return eligible()&&p.prepared===true&&!p.wonRun&&typeof id==='string'&&id!==''&&p.pending?.runId===id;};
 function begin(){return edit((_,p)=>{if(!p.prepared||p.wonRun||locationState().scene!==front)throw Error('須向諸葛亮問清軍情，並聽完劉備部署。');p.pending??={runId:crypto.randomUUID()};return p.pending.runId;});}
 function cancel(id){return edit((_,p)=>{if(!id||p.pending?.runId!==id||p.wonRun)return false;delete p.pending;return true;});}
 function settle(id,outcome,coins){
  if(!eligible()||!id||!['victory','retreat','defeat'].includes(outcome)||!Number.isSafeInteger(coins)||coins<0)return false;
  const p=progress();if(!p.pending&&p.last?.runId===id)return p.last.outcome===outcome;
  return edit((s,d)=>{if(!matches(id))return false;if(outcome==='victory')d.wonRun=id;d.last={runId:id,outcome};delete d.pending;SharedWallet.init(s).coins=coins;return true;});
 }
 function land(id,outcome){
  const p=progress();if(!eligible()||p.last?.runId!==id||p.last?.outcome!==outcome)return false;
  const s=locationState();s.scene=outcome==='victory'?front:road;s.active=null;localStorage.setItem(cityKey,JSON.stringify(s));return true;
 }
 return {road,front,rally,eligible,won,progress,arrive,advance,escort,matches,begin,cancel,settle,land};
})();
window.XinyeRetreatUI=(()=>{
 let api,busy=false,crossing=false;
 const {road,front,rally,eligible,progress,won}=XinyeRetreat,prefix='xinye-retreat:';
 const ownsScene=name=>[front,rally].includes(name)&&eligible()&&(name===front&&progress().arrived===true||name===rally&&won()&&(progress().escorted===true||crossing));
 const say=(who,line)=>api.talk([[who,line]]);
 const talk=(lines,flag)=>api.talk(lines,prefix+flag);
 const move=name=>()=>api.go(name);
 function departurePoint(){
  if(!eligible()||window.XinyeClassic?.ready('xinyeFire')===false)return null;
  return ['赴南道',80,67,()=>{
   if(!eligible()||api.state.scene!==road)return;
   api.menu('新野退路','自行前往新野南道查明撤路，或先留在鄉路整備。',[
    ['確認赴南道',()=>{if(!eligible()||api.state.scene!==road||window.XinyeClassic?.ready('xinyeFire')===false)return;XinyeRetreat.arrive();api.go(front);}],
    ['稍後再去',()=>{}]
   ]);
  }];
 }
 function challenge(){
  api.menu('新野退路','曹仁、李典帶兵前來試探。目的只是保住百姓的南路；也可先原路回鄉路整備。',[
   ['開始作戰',()=>api.simulateBattle?api.simulateBattle():start()],['稍作整備',()=>{}]
  ]);
 }
 function start(){
  if(!ownsScene(front)||api.state.scene!==front||busy||!progress().prepared||won())return;
  let run;
  try{
   const g=FiveVFiveGame,s=g.read();
   if(s.battle){
    const id=s.battle.xinyeRetreat?.runId,p=progress();
    if(id&&(id===p.pending?.runId||id===p.last?.runId)){location.href='index.html?campaign=1';return;}
    throw Error('請先結束目前戰鬥。');
   }
   if(s.journey)throw Error('請先結束目前行程。');
   run=XinyeRetreat.begin();api.end();g.beginXinyeRetreat(run);
   busy=true;location.href='index.html?campaign=1';
  }catch(e){busy=false;if(run&&!FiveVFiveGame.read().battle?.xinyeRetreat)XinyeRetreat.cancel(run);api.notice('尚未進入戰鬥：'+e.message);}
 }
 function escort(){
  if(!ownsScene(front)||api.state.scene!==front||!won())return;
  if(progress().escorted){api.go(rally);return;}
  api.menu('南側安全出口','先讓百姓通過，再沿南側撤路到外面收隊。普通回鄉路不會完成護送。',[
   ['護送撤出',()=>{
    if(!ownsScene(front)||api.state.scene!==front||!won())return;
    crossing=true;
    try{api.go(rally);if(XinyeRetreat.escort())api.render();}finally{crossing=false;}
   }],['稍候再走',()=>{}]
  ]);
 }
 function scene(name){
  if(!ownsScene(name))return null;
  const p=progress();
  if(name===rally)return {image:'新野南道收隊處-v1.webp',points:[
   ['回南道',50,91,move(front)],
   ...[window.FanchengEvacuationUI?.departurePoint()].filter(Boolean),
   ['看橋',46,42,()=>say('前隊','過橋的鄉親先在此收隊。遠處不是已開放的路口。')],
   ['斥候',73,29,()=>!p.escorted?say('斥候','待眾人從南側撤出，才能開始收隊。'):p.reported?say('斥候','荊襄消息已記下。此處只供收隊，可循原路返回。'):talk([
    ['斥候','荊襄變旗，劉琮已降。襄陽不宜再留，當先安排向南的鄉親。'],
    ['劉備','南道撤出的鄉親先在此收隊。消息已記下，後續的去向另行安排。']
   ],'reported')]
  ]};
  const points=[
   ['回鄉路',35,91,move(road)],
   ['看車隊',28,65,()=>say('前隊',p.escorted?'鄉親已沿南側撤出；原路仍可回鄉路。':'南路留給鄉車與百姓；要整備，可循原路回鄉路與汝南。')]
  ];
  if(!p.prepared||won(p))points.push(['看北岔',19,24,()=>say('前隊','北岔是來敵方向，不能拿它當百姓的南側撤路。')]);
  if(!p.briefed)points.push(['諸葛亮',78,38,()=>talk([
   ['諸葛亮','沿北道來的是試探，真要出城的人在南邊。有伏就伏在他們後面，莫堵了自家路。'],
   ['劉備','先認清來者與百姓要走的方向，不能把南路堵起來。']
  ],'briefed')]);
  else if(!p.prepared)points.push(['劉備',50,49,()=>talk([
   ['劉備','前隊轉向，村民過路後再收陣。古城聚過一次，不想在這裡又散一次。'],
   ['劉備','先留南路，只擊退北面來試探的守軍。']
  ],'prepared')]);
  else if(!won(p))points.push(['迎敵',19,24,challenge]);
  if(won(p))points.push(['南側出口',60,19,escort]);
  return {image:'新野南道-v1.webp',points};
 }
 function finish(action){
  if(!action?.startsWith(prefix))return false;
  const flag=action.slice(prefix.length),a=api.state.active;
  if(a?.action!==action||a.index!==a.lines.length-1||!XinyeRetreat.advance(flag))throw Error('請先完成新野南道當前的交代。');
  api.end();api.render();
  if(flag==='reported')api.notice('南道百姓已撤出，荊襄消息已記下。新野退路完成，可自選赴樊城南門，或循原路返回。');
  return true;
 }
 return {install:c=>api=c,ownsScene,departurePoint,scene,finish,completed:()=>eligible()&&progress().reported===true};
})();
