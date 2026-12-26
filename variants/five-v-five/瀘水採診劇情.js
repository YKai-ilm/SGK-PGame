'use strict';
window.LushuiTriage=(()=>{
 const key='sgk-swallow-interface-preview-v1',cityKey='sgk-swallow-xuzhou-story-v1',partyKey='sgk-swallow-party-v1',origin='成都尚書臺',front='瀘水渡口';
 const dispatch={east:'wu-eastern-crossing',south:'nanzhong-mountain-post'};
 const replies={east:'wu-envoy-received-letter',south:'mountain-post-escort-request'};
 const read=()=>JSON.parse(localStorage.getItem(key)||'{}'),city=()=>JSON.parse(localStorage.getItem(cityKey)||'{}');
 const progress=(s=read())=>s.storyEvents?.lushuiTriage||{};
 function handoff(s=read()){
  if(window.SWALLOW_CAMPAIGN!==true||s.mode==='battle'||[s.storyFaction,s.faction].some(v=>v&&v!=='蜀')||window.SouthernDecreesUI?.completed()!==true)return null;
  const d=s.storyEvents?.southernDecrees,h=d?.handoff;
  return h?.caseRun&&h?.yilingRun&&Object.keys(dispatch).every(k=>d.sent?.[k]===dispatch[k])?{caseRun:h.caseRun,yilingRun:h.yilingRun}:null;
 }
 const same=(a,b)=>a&&b&&a.caseRun===b.caseRun&&a.yilingRun===b.yilingRun;
 const eligible=(s=read())=>{const h=handoff(s),p=progress(s);return !!h&&(Object.keys(p).length===0||!!same(p.handoff,h));};
 const replied=(k,p=progress())=>Object.hasOwn(replies,k)&&p.replies?.[k]===replies[k];
 function edit(fn){const s=read();if(!eligible(s))return false;const p=s.storyEvents.lushuiTriage??={handoff:handoff(s)};if(!same(p.handoff,handoff(s)))return false;const r=fn(s,p);if(r!==false)localStorage.setItem(key,JSON.stringify(s));return r;}
 function reply(k){return edit((_,p)=>{
  if(city().scene!==origin||!Object.hasOwn(replies,k)||replied(k,p))return false;
  p.replies={...p.replies,[k]:replies[k]};return true;
 });}
 const arrive=()=>edit((_,p)=>{if(city().scene!==origin||!replied('south',p)||p.arrived)return false;p.arrived=true;window.LateClassic?.requireIn(_,'lushuiTriage');return true;});
 const prepared=(p=progress())=>replied('south',p)&&['arrived','medicalBrief','civilBrief','guideChecked'].every(k=>p[k]===true);
 const won=(p=progress())=>prepared(p)&&typeof p.wonRun==='string'&&!!p.wonRun&&p.last?.runId===p.wonRun&&p.last.outcome==='victory';
 const result=(p=progress())=>eligible()&&won(p)&&p.patientBoatRun===p.wonRun&&p.guideReleaseRun===p.wonRun&&p.closed===p.wonRun?
  {runId:p.wonRun,patientBoatDone:true,waterGuidesReturned:2,mengHuoTalkPending:true}:null;
 function advance(flag){return edit((_,p)=>{
  if((window.LateClassic?.required('lushuiTriage')?!LateClassic.allow('lushuiTriage',flag,city().scene):city().scene!==front)||!replied('south',p)||p.closed)return false;
  const allowed={medicalBrief:p.arrived===true,civilBrief:p.medicalBrief===true,guideChecked:p.medicalBrief===true&&p.civilBrief===true,
   patientBoatRun:won(p),guideReleaseRun:won(p)&&p.patientBoatRun===p.wonRun,closed:won(p)&&p.patientBoatRun===p.wonRun&&p.guideReleaseRun===p.wonRun};
  if(!Object.hasOwn(allowed,flag)||!allowed[flag]||p[flag])return false;
  p[flag]=['patientBoatRun','guideReleaseRun','closed'].includes(flag)?p.wonRun:true;return true;
 });}
 const matches=id=>{const p=progress();return eligible()&&prepared(p)&&!p.wonRun&&!p.closed&&typeof id==='string'&&!!id&&p.pending?.runId===id;};
 function begin(){return edit((_,p)=>{if(window.LateClassic?.allow('lushuiTriage','battle',city().scene)===false||!prepared(p)||p.wonRun||p.closed||city().scene!==front)throw Error('先問醫工、諸葛亮與嚮導。');p.pending??={runId:crypto.randomUUID()};return p.pending.runId;});}
 function cancel(id){return edit((_,p)=>{if(!id||p.pending?.runId!==id||p.wonRun)return false;delete p.pending;return true;});}
 const actual=(id,outcome)=>{const b=JSON.parse(localStorage.getItem(partyKey)||'null')?.battle;return b?.lushuiTriage?.runId===id&&b.kind==='story'&&b.outcome===outcome;};
 function settle(id,outcome,coins){
  if(!eligible()||!id||!['victory','retreat','defeat'].includes(outcome)||!Number.isSafeInteger(coins)||coins<0||!actual(id,outcome))return false;
  const p=progress();if(!p.pending&&p.last?.runId===id)return p.last.outcome===outcome;
  return edit((s,d)=>{if(!matches(id))return false;if(outcome==='victory')d.wonRun=id;d.last={runId:id,outcome};delete d.pending;SharedWallet.init(s).coins=coins;return true;});
 }
 function land(id,outcome){const p=progress();if(!eligible()||!actual(id,outcome)||p.last?.runId!==id||p.last.outcome!==outcome)return false;const s=city();s.scene=outcome==='victory'?front:origin;s.active=null;localStorage.setItem(cityKey,JSON.stringify(s));return true;}
 return {origin,front,city,progress,eligible,replied,reply,arrive,prepared,won,result,advance,begin,cancel,matches,settle,land};
})();
window.LushuiTriageUI=(()=>{
 let api,busy=false;
 const m=LushuiTriage,{origin,front,eligible,progress,won,prepared,result}=m,prefix='lushui-triage:';
 const here=name=>api.state.scene===m.city().scene&&(window.LateClassic?.at('lushuiTriage',name,m.city().scene)??m.city().scene===name);
 const ownsScene=name=>(name===front||window.LateClassic?.member('lushuiTriage',name))&&eligible()&&m.replied('south')&&progress().arrived===true;
 const completed=()=>!!result();
 const say=(who,line)=>api.talk([[who,line]]);
 const talk=(lines,flag)=>api.talk(lines,prefix+flag);
 const response={
  east:[['東渡使者','這是東渡回牒：吳方已接通使書，另約使節面議。'],['尚書','這筆只記已接回牒，不是已結盟，不代替南中回報。']],
  south:[['山驛嚮導','南中回了問路書。瀘水岸有病者和藥隊被阻，當地願派嚮導接應；路稅與郡吏去向仍要分問。'],['尚書','記南驛回報，准由陸路到瀘水查問，不徵糧，也沒有發兵平亂。']]
 };
 function replyPoint(route,name,x,y){
  return [name,x,y,()=>{
   if(!here(origin)||!eligible())return;
   if(m.replied(route))return say('尚書',route==='east'?'東回另存，只記已接通使書。':'南回另存；可另循陸路赴瀘水。');
   talk(response[route],'reply-'+route);
  }];
 }
 function officePoints(){
  if(!eligible())return [];
  const points=[replyPoint('east','核東渡回牒',80,66),replyPoint('south','核山驛回報',19,66)];
  if(m.replied('south'))points.push(['赴瀘水',50,70,()=>{
   if(!here(origin)||!eligible()||!m.replied('south'))return;
   let open=true;
   api.menu('另循陸路赴瀘水渡口','按山驛回報走岸上乾路，不登船；可暫留成都尚書臺，也可原路返回。',[
    ['確認赴瀘水',()=>{if(!open)return;open=false;if(here(origin)&&eligible()&&m.replied('south')){m.arrive();api.go(front);}}],
    ['稍後再去',()=>{open=false;}]
   ]);
  }]);
  return points;
 }
 function challenge(){api.menu('保住藥隊與嚮導','在瀘水接戰，只求藥隊與嚮導得以通行。可先整備；撤敗仍有岸路回尚書臺。',[
  ['開始作戰',start],['稍作整備',()=>{}]
 ]);}
 function start(){
  if(!ownsScene(front)||!here(front)||busy||!prepared()||won())return;
  let run;const g=FiveVFiveGame;
  try{
   const s=g.read();
   if(s.battle){const id=s.battle.lushuiTriage?.runId,p=progress();if(id&&(id===p.pending?.runId||id===p.last?.runId)){location.href='index.html?campaign=1';return;}throw Error('請先結束目前戰鬥。');}
   if(s.journey)throw Error('請先完成目前行程。');
   run=m.begin();g.beginLushuiTriage(run);api.end();busy=true;location.href='index.html?campaign=1';
  }catch(e){busy=false;if(run&&!g.read().battle?.lushuiTriage)m.cancel(run);api.notice('尚未進入戰鬥：'+e.message);}
 }
 function release(){
  const p=progress();if(!here(front)||!won(p)||p.patientBoatRun!==p.wonRun||p.guideReleaseRun)return;
  const id=p.wonRun;let open=true;
  api.menu('放回兩名識水道的人','交接只記這兩人離開，不算投降或招募，不替其他人判去向。',[
   ['確認放行',()=>{if(!open)return;open=false;const live=progress();if(here(front)&&won(live)&&live.wonRun===id&&live.patientBoatRun===id&&!live.guideReleaseRun)talk([
    ['嚮導','兩名熟悉水道的人分別點過名，已交給岸上的同伴。'],
    ['醫工','放他們回去不是收編。孟獲若願來見，等別處另有回話。']
   ],'guideReleaseRun');}],
   ['稍後處理',()=>{open=false;}]
  ]);
 }
 function scene(name){
  if(!ownsScene(name))return null;
  const p=progress(),points=[
   ['回尚書臺',49,91,()=>{if(here(front)&&eligible())api.go(origin);}],
   ['望石階',78,53,()=>{if(here(front))say('旁白','石階外可望水。此處不是玩家登船或渡河的出口。');}]
  ];
  if(!p.medicalBrief)points.push(['醫工',20,48,()=>talk([
   ['醫工','傷者喝了下游的水才發熱。'],
   ['醫工','藥草先從當地問來，別把所有不識的植物都當成毒。']
  ],'medicalBrief')]);
  else if(!p.civilBrief)points.push(['諸葛亮',50,50,()=>talk([
   ['諸葛亮','今日過水之前先給嚮導時間。'],
   ['諸葛亮','押回營的俘虜同樣能領水，不扣他的鄉人。']
  ],'civilBrief')]);
  else if(!p.guideChecked)points.push(['問嚮導',50,50,()=>talk([
   ['嚮導','我帶的是本地藥隊，不讓傷人擠上岸階。'],
   ['嚮導','等我點完隨行人員，再按商量好的岸線護送入渡。']
  ],'guideChecked')]);
  else if(!won(p))points.push(['迎敵',50,50,challenge]);
  else if(!p.patientBoatRun)points.push(['核病者渡冊',20,48,()=>talk([
   ['醫工','眼前守軍退去，只是讓我們能在岸邊清點。'],
   ['醫工','渡船先載病者；藥隊及嚮導都點清。軍中不再共飲下游水。']
  ],'patientBoatRun')]);
  else if(!p.guideReleaseRun)points.push(['放回嚮導',50,50,release]);
  else if(!p.closed)points.push(['醫工',20,48,()=>talk([
   ['醫工','渡冊和放回的人各有記錄。這些事不算南中已平。'],
   ['醫工','孟獲若願來見，換個地方同談；這裡不另開路。']
  ],'closed')]);
  else if(completed())points.push(['醫工',20,48,()=>say('醫工','病者與返去的人各按冊結案，仍可原路回成都尚書臺。')]);
  points.push(...[window.OldPostParoleUI?.departurePoint()].filter(Boolean));
  return {image:'瀘水渡口-v1.webp',points};
 }
 function finish(flag){
  if(!flag?.startsWith(prefix))return false;
  const a=api.state.active,b=m.city().active,action=flag.slice(prefix.length),isReply=action.startsWith('reply-');
  if(!here(isReply?origin:front)||a?.action!==flag||a.index!==a.lines.length-1||b?.action!==flag||b.index!==a.index)throw Error('請先讀完瀘水目前的交代。');
  if(!(isReply?m.reply(action.slice(6)):m.advance(action)))throw Error('回牒、瀘水場次或當前紀錄不合。');
  api.end();api.render();
  if(action==='closed')api.notice('瀘水採診完成：病者先渡，兩人已另行放回；可原路返尚書臺。');
  return true;
 }
 return {install:c=>api=c,ownsScene,officePoints,scene,finish,completed,result};
})();
