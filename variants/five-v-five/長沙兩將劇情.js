'use strict';
window.ChangshaNegotiation=(()=>{
 const key='sgk-swallow-interface-preview-v1',cityKey='sgk-swallow-xuzhou-story-v1',valley='荊南河谷',front='長沙城外';
 const read=()=>JSON.parse(localStorage.getItem(key)||'{}'),locationState=()=>JSON.parse(localStorage.getItem(cityKey)||'{}');
 const progress=()=>read().storyEvents?.changshaNegotiation||{};
 const eligible=()=>window.SWALLOW_CAMPAIGN===true&&window.SouthernValleyUI?.completed()===true;
 const won=(p=progress())=>p.prepared===true&&typeof p.wonRun==='string'&&!!p.wonRun&&p.last?.runId===p.wonRun&&p.last.outcome==='victory';
 function edit(fn){if(!eligible())return false;const s=read(),p=s.storyEvents.changshaNegotiation??={},r=fn(s,p);if(r!==false)localStorage.setItem(key,JSON.stringify(s));return r;}
 const arrive=()=>edit((_,p)=>{if(locationState().scene!==valley||p.arrived)return false;p.arrived=true;return true;});
 const recruits={huangAgreed:'黃忠',weiAgreed:'魏延'};
 function advance(flag){return edit((s,p)=>{
  if(locationState().scene!==front)return false;
  const allowed={briefed:p.arrived===true,terms:p.briefed===true,prepared:p.terms===true,huangAgreed:won(p),weiAgreed:won(p)};
  if(!Object.hasOwn(allowed,flag)||!allowed[flag]||p[flag])return false;
  if(Object.hasOwn(recruits,flag)){
   const name=recruits[flag],g=window.FiveVFiveGame,saved=JSON.parse(localStorage.getItem(g.key)||'{}');
   const owned=(saved.shop?.heroes||[]).includes(name)||['story','battle'].some(mode=>(s.unlocks?.[mode]?.heroes||[]).includes(name));
   if(!owned&&(saved.party?.some(u=>u.name===name)||Object.hasOwn(saved.reserves||{},name))){p.alreadyRostered??={};p.alreadyRostered[name]=true;}
  }
  p[flag]=true;
  if(p.huangAgreed===true&&p.weiAgreed===true)p.closed=true;
  return true;
 });}
 const matches=id=>{const p=progress();return eligible()&&p.prepared===true&&!p.wonRun&&typeof id==='string'&&!!id&&p.pending?.runId===id;};
 function begin(){return edit((_,p)=>{if(!p.prepared||p.wonRun||locationState().scene!==front)throw Error('先聽完私糧條件及糧車的回報。');p.pending??={runId:crypto.randomUUID()};return p.pending.runId;});}
 function cancel(id){return edit((_,p)=>{if(!id||p.pending?.runId!==id||p.wonRun)return false;delete p.pending;return true;});}
 function settle(id,outcome,coins){
  if(!eligible()||!id||!['victory','retreat','defeat'].includes(outcome)||!Number.isSafeInteger(coins)||coins<0)return false;
  const p=progress();if(!p.pending&&p.last?.runId===id)return p.last.outcome===outcome;
  return edit((s,d)=>{if(!matches(id))return false;if(outcome==='victory')d.wonRun=id;d.last={runId:id,outcome};delete d.pending;SharedWallet.init(s).coins=coins;return true;});
 }
 function land(id,outcome){const p=progress();if(!eligible()||p.last?.runId!==id||p.last.outcome!==outcome)return false;const s=locationState();s.scene=outcome==='victory'?front:valley;s.active=null;localStorage.setItem(cityKey,JSON.stringify(s));return true;}
 return {valley,front,eligible,progress,won,arrive,advance,matches,begin,cancel,settle,land};
})();
window.ChangshaNegotiationUI=(()=>{
 let api,busy=false;
 const m=ChangshaNegotiation,{valley,front,eligible,progress,won}=m,prefix='changsha-negotiation:';
 const ownsScene=name=>name===front&&eligible()&&progress().arrived===true;
 const completed=()=>{const p=progress();return eligible()&&won(p)&&p.huangAgreed===true&&p.weiAgreed===true&&p.closed===true;};
 const say=(who,line)=>api.talk([[who,line]]);
 const talk=(lines,flag)=>api.talk(lines,prefix+flag);
 function departurePoint(){
  if(!eligible())return null;
  return ['赴長沙',63,64,()=>{
   if(!eligible()||api.state.scene!==valley)return;
   api.menu('赴長沙城外','沿河谷陸路前往城外，可暫緩，也可原路回返。不進長沙城。',[
    ['確認赴長沙城外',()=>{if(!eligible()||api.state.scene!==valley)return;m.arrive();api.go(front);}],
    ['稍後再去',()=>{}]
   ]);
  }];
 }
 function challenge(){api.menu('與黃忠比兵','只與黃忠交手，不攻城、不徵百姓私糧，也可原路回河谷整備。',[['開始作戰',start],['稍作整備',()=>{}]]);}
 function start(){
  if(!ownsScene(front)||api.state.scene!==front||busy||!progress().prepared||won())return;
  let run;const g=FiveVFiveGame;
  try{
   const s=g.read();
   if(s.battle){
    const id=s.battle.changshaNegotiation?.runId,p=progress();
    if(id&&(id===p.pending?.runId||id===p.last?.runId)){location.href='index.html?campaign=1';return;}
    throw Error('請先結束目前戰鬥。');
   }
   if(s.journey)throw Error('請先完成目前行程。');
   run=m.begin();g.beginChangshaNegotiation(run);api.end();busy=true;location.href='index.html?campaign=1';
  }catch(e){busy=false;if(run&&!g.read().battle?.changshaNegotiation)m.cancel(run);api.notice('尚未進入戰鬥：'+e.message);}
 }
 function scene(name){
  if(!ownsScene(name))return null;
  const p=progress(),points=[
   ['回河谷',50,91,()=>api.go(valley)],
   [completed()?'看城門':'看閉門',29,26,()=>say('旁白',completed()?'兩方已議定往來，城門開放百姓與行旅出入。':'城門仍閉。先到城外交涉，尚不能入城。')],
   ...[window.GuiyangSettlementUI?.departurePoint()].filter(Boolean)
  ];
  if(!p.briefed)points.push(['黃忠',30,35,()=>talk([
   ['黃忠','老夫守城，是受百姓所託。'],
   ['黃忠','若開了門你們便要徵全城的糧，今日沒得談。']
  ],'briefed')]);
  else if(!p.terms)points.push(['蜀軍使節',21,45,()=>talk([
   ['蜀軍使節','只比兵，不爭百姓。城中私糧照舊。'],
   ['蜀軍使節','你若願止兵，我留城門讓你自退。']
  ],'terms')]);
  else if(!p.prepared)points.push(['軍吏',64,39,()=>talk([
   ['軍吏','魏延已將要牽走的糧車攔在倉外。'],
   ['軍吏','並沒有替誰擅開城門。']
  ],'prepared')]);
  else if(!won(p))points.push(['迎敵',30,35,challenge],['看糧車',87,39,()=>say('旁白','原車停在倉外，沒有沒收車糧。')]);
  else{
   points.push(['黃忠',30,35,()=>p.huangAgreed?say('黃忠','糧務約定已談妥；我願同去守城，編隊仍由你安排。'):talk([
    ['黃忠','軍中三日一清點，欠的糧寫上名字。'],
    ['蜀軍使節','這些糧務照議，百姓私糧不徵。'],
    ['黃忠','若說到做到，黃忠願同去守城。']
   ],'huangAgreed')]);
   points.push(['魏延',83,31,()=>p.weiAgreed?say('魏延','倉匙已還給倉吏；我願效力，並未擅開城門。'):talk([
    ['魏延','末將肯效力，可先交還倉匙，不必拿誰的首級來作憑。'],
    ['倉吏','倉匙交回原處，糧車仍按原名冊。']
   ],'weiAgreed')]);
  }
  return {image:'長沙城外-v1.webp',points};
 }
 function finish(action){
  if(!action?.startsWith(prefix))return false;
  const a=api.state.active,flag=action.slice(prefix.length);
  if(a?.action!==action||a.index!==a.lines.length-1||!m.advance(flag))throw Error('請先完成城外目前的交代。');
  api.end();api.render();
  if(flag==='huangAgreed'||flag==='weiAgreed'){
   const name=flag==='huangAgreed'?'黃忠':'魏延';api.notice(completed()?'兩人都已同意，可在編輯所自行配置。現有上陣人員不變；長沙城門已開，可自行進城整備。':name+'已同意同行，可在編輯所自行配置，現有上陣人員不變。');
  }
  return true;
 }
 return {install:c=>api=c,ownsScene,departurePoint,scene,finish,completed};
})();
