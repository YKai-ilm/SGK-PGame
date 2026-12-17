'use strict';
window.NanzhongReunion=(()=>{
 const key='sgk-swallow-interface-preview-v1',cityKey='sgk-swallow-xuzhou-story-v1',partyKey='sgk-swallow-party-v1',origin='南中舊驛',front='南中山寨';
 const read=()=>JSON.parse(localStorage.getItem(key)||'{}'),city=()=>JSON.parse(localStorage.getItem(cityKey)||'{}');
 const progress=(s=read())=>s.storyEvents?.nanzhongReunion||{};
 function handoff(s=read()){
  if(window.SWALLOW_CAMPAIGN!==true||s.mode==='battle'||[s.storyFaction,s.faction].some(v=>v&&v!=='蜀')||window.OldPostParoleUI?.completed()!==true)return null;
  const r=window.OldPostParoleUI.result?.();
  return typeof r?.lushuiRun==='string'&&r.lushuiRun&&r.firstReleased===true&&r.secondReleased===true&&r.mengHuoSurrendered===false?r.lushuiRun:null;
 }
 const eligible=(s=read())=>{const h=handoff(s),p=progress(s);return !!h&&(Object.keys(p).length===0||p.previousLushuiRun===h);};
 function edit(fn){const s=read();if(!eligible(s))return false;const p=s.storyEvents.nanzhongReunion??={previousLushuiRun:handoff(s)};const r=fn(s,p);if(r!==false)localStorage.setItem(key,JSON.stringify(s));return r;}
 const arrive=()=>edit((_,p)=>{if(city().scene!==origin||p.arrived)return false;p.arrived=true;return true;});
 const prepared=(p=progress())=>['arrived','thirdTrack','fourthCrossing','envoyReceived','gateCleared','injuriesAgreed'].every(k=>p[k]===true);
 const won=(p=progress())=>prepared(p)&&typeof p.wonRun==='string'&&!!p.wonRun&&p.last?.runId===p.wonRun&&p.last.outcome==='victory';
 const cared=p=>won(p)&&p.stockadeInjured===p.wonRun&&p.shuInjured===p.wonRun;
 function result(p=progress()){
  return eligible()&&cared(p)&&['withdrawalLogged','guideExchange','sixthRelease','closed'].every(k=>p[k]===p.wonRun)?
   {runId:p.wonRun,lushuiRun:p.previousLushuiRun,bothCasualtyGroupsReceived:true,guideExchangeVerified:true,sixthReleaseVerified:true,allianceAgreed:false}:null;
 }
 function advance(flag){return edit((_,p)=>{
  if(city().scene!==front||p.closed)return false;
  const allowed={thirdTrack:p.arrived===true,fourthCrossing:p.thirdTrack===true,envoyReceived:p.thirdTrack===true&&p.fourthCrossing===true,
   gateCleared:p.envoyReceived===true,injuriesAgreed:p.gateCleared===true,stockadeInjured:won(p),shuInjured:won(p),
   withdrawalLogged:cared(p),guideExchange:cared(p)&&p.withdrawalLogged===p.wonRun,
   sixthRelease:cared(p)&&p.guideExchange===p.wonRun,closed:cared(p)&&p.withdrawalLogged===p.wonRun&&p.guideExchange===p.wonRun&&p.sixthRelease===p.wonRun};
  if(!Object.hasOwn(allowed,flag)||!allowed[flag]||p[flag])return false;
  p[flag]=['stockadeInjured','shuInjured','withdrawalLogged','guideExchange','sixthRelease','closed'].includes(flag)?p.wonRun:true;return true;
 });}
 const matches=id=>{const p=progress();return eligible()&&prepared(p)&&!p.wonRun&&!p.closed&&typeof id==='string'&&!!id&&p.pending?.runId===id;};
 function begin(){return edit((_,p)=>{if(!prepared(p)||p.wonRun||p.closed||city().scene!==front)throw Error('先核前兩份行簿及第五回使者，再清寨口、議傷者。');p.pending??={runId:crypto.randomUUID()};return p.pending.runId;});}
 function cancel(id){return edit((_,p)=>{if(!id||p.pending?.runId!==id||p.wonRun)return false;delete p.pending;return true;});}
 const actual=(id,outcome)=>{const b=JSON.parse(localStorage.getItem(partyKey)||'null')?.battle;return b?.nanzhongReunion?.runId===id&&b.kind==='story'&&b.outcome===outcome;};
 function settle(id,outcome,coins){
  if(!eligible()||!id||!['victory','retreat','defeat'].includes(outcome)||!Number.isSafeInteger(coins)||coins<0||!actual(id,outcome))return false;
  const p=progress();if(!p.pending&&p.last?.runId===id)return p.last.outcome===outcome;
  return edit((s,d)=>{if(!matches(id))return false;if(outcome==='victory')d.wonRun=id;d.last={runId:id,outcome};delete d.pending;SharedWallet.init(s).coins=coins;return true;});
 }
 function land(id,outcome){const p=progress();if(!eligible()||!actual(id,outcome)||p.last?.runId!==id||p.last.outcome!==outcome)return false;const s=city();s.scene=outcome==='victory'?front:origin;s.active=null;localStorage.setItem(cityKey,JSON.stringify(s));return true;}
 return {origin,front,city,progress,eligible,arrive,prepared,won,result,advance,begin,cancel,matches,settle,land};
})();
window.NanzhongReunionUI=(()=>{
 let api,busy=false;
 const m=NanzhongReunion,{origin,front,eligible,prepared,progress,won,result}=m,prefix='nanzhong-reunion:';
 const here=n=>api.state.scene===n&&m.city().scene===n;
 const ownsScene=n=>n===front&&eligible()&&progress().arrived===true;
 const completed=()=>!!result();
 const say=(who,line)=>api.talk([[who,line]]);
 const talk=(lines,flag)=>api.talk(lines,prefix+flag);
 function departurePoint(){
  if(!eligible())return null;
  return ['赴南中山寨',71,67,()=>{
   if(!here(origin)||!eligible())return;
   let valid=true;
   api.menu('往南中山寨外接使者','循舊驛陸路赴山寨接使者，不進民寨，也可暫留舊驛。',[
    ['確認赴山寨',()=>{if(!valid)return;valid=false;if(here(origin)&&eligible()){m.arrive();api.go(front);}}],
    ['稍後再去',()=>{valid=false;}]
   ]);
  }];
 }
 function challenge(){api.menu('第五回・平息寨外交鋒','只打通寨外傷者退路，不攻民寨，不判全殲。也可先原路退回舊驛。',[
  ['開始作戰',start],['稍作整備',()=>{}]
 ]);}
 function start(){
  if(!ownsScene(front)||!here(front)||busy||!prepared()||won())return;
  let run;const g=FiveVFiveGame;
  try{
   const s=g.read();
   if(s.battle){const id=s.battle.nanzhongReunion?.runId,p=progress();if(id&&(id===p.pending?.runId||id===p.last?.runId)){location.href='index.html?campaign=1';return;}throw Error('請先結束目前戰鬥。');}
   if(s.journey)throw Error('請先完成目前行程。');
   run=m.begin();g.beginNanzhongReunion(run);api.end();busy=true;location.href='index.html?campaign=1';
  }catch(e){busy=false;if(run&&!g.read().battle?.nanzhongReunion)m.cancel(run);api.notice('尚未進入戰鬥：'+e.message);}
 }
 function release(){
  const p=progress();if(!here(front)||!won(p)||p.guideExchange!==p.wonRun||p.sixthRelease)return;
  let open=true;
  api.menu('第六回・確認放回','只交回往返木牌並放孟獲回寨，不算投降或結盟。',[
   ['確認放回',()=>{if(!open)return;open=false;const q=progress();if(here(front)&&won(q)&&q.wonRun===p.wonRun&&q.guideExchange===q.wonRun&&!q.sixthRelease)talk([
    ['軍記官','孟獲的木牌放在營口；兩寨嚮導已各自交接。'],
    ['嚮導','人已依原路放回，不把木牌當盟書。']
   ],'sixthRelease');}],
   ['先不放行',()=>{open=false;}]
  ]);
 }
 function scene(n){
  if(!ownsScene(n))return null;
  const p=progress(),points=[['回舊驛',49,91,()=>{if(here(front)&&eligible())api.go(origin);}]];
  if(!p.thirdTrack)points.push(['核第三回',20,45,()=>talk([
   ['軍記官','第三次走山徑。對照山徑回條，這一路的人馬已回山，不借舊驛那兩冊填。'],
   ['嚮導','山口只留回山記號，這一回沒有盟約。']
  ],'thirdTrack')]);
  else if(!p.fourthCrossing)points.push(['核第四回',20,45,()=>talk([
   ['軍記官','第四次越瀘水。撤回的人另有渡冊，不把先前接走傷者的簿拿來補寫。'],
   ['嚮導','這一路的人馬也已回山；並非又一場在寨口的戰。']
  ],'fourthCrossing')]);
  else if(!p.envoyReceived)points.push(['寨使',20,45,()=>talk([
   ['軍記官','第三次走山徑，第四次越瀘水，人馬都曾回山；第五回前夜山寨送來一位使者。'],
   ['寨使','先移民人離開寨口。祝融只為接孟獲和傷人而來。']
  ],'envoyReceived')]);
  else if(!p.gateCleared)points.push(['祝融',52,41,()=>talk([
   ['祝融','這回我接孟獲，不讓俘虜列隊給你的人看。若仍要打，先清空寨口。'],
   ['軍記官','民人和擔架已移離交鋒處，只留寨外軍道。']
  ],'gateCleared')]);
  else if(!p.injuriesAgreed)points.push(['諸葛亮',75,52,()=>talk([
   ['諸葛亮','軍中對擄來的人不計牲口數。你可先把兩邊受傷的人領走，再同我談。']
  ],'injuriesAgreed')]);
  else if(!won(p))points.push(['迎敵',52,41,challenge]);
  else if(!p.stockadeInjured||!p.shuInjured){
   if(!p.stockadeInjured)points.push(['核寨方傷者',20,45,()=>talk([['寨使','寨方的擔架各有人領回；先留下這邊的交接簿。'],['軍記官','只記寨方已接，不用這張簿替蜀方簽收。']],'stockadeInjured')]);
   if(!p.shuInjured)points.push(['核蜀方傷者',75,52,()=>talk([['軍醫','蜀方傷者已點接回，送離交鋒處。'],['軍記官','蜀方交接另存，不替寨方核名。']],'shuInjured')]);
  }else if(!p.withdrawalLogged)points.push(['祝融',75,52,()=>talk([
   ['祝融','傷者都接到了，兩軍撤到寨外。這一次不欠擔架。']
  ],'withdrawalLogged')]);
  else if(!p.guideExchange)points.push(['核第六回嚮導',20,45,()=>talk([
   ['嚮導','第六回水漲，寨方和蜀方各交一名識路人互引，另核兩份交接。'],
   ['軍記官','兩方嚮導各有對簿，未再接戰。']
  ],'guideExchange')]);
  else if(!p.sixthRelease)points.push(['第六回放回',52,41,release]);
  else if(!p.closed)points.push(['軍記官',75,52,()=>talk([
   ['軍記官','先驗第六回交接與木牌，不動前兩次放行或第五回傷冊。'],
   ['軍記官','第六回正逢水漲，兩寨只各出嚮導做交換；孟獲的木牌留在營口，仍放他回去。']
  ],'closed')]);
  else if(completed())points.push(['軍記官',75,52,()=>say('軍記官','傷者均已接，嚮導另冊，木牌留營口。這不是盟約，可原路回舊驛。')]);
  points.push(...[window.SouthernAccordUI?.departurePoint()].filter(Boolean));
  return {image:'南中山寨-v1.webp',points};
 }
 function finish(flag){
  if(!flag?.startsWith(prefix))return false;
  const a=api.state.active,b=m.city().active,step=flag.slice(prefix.length);
  if(!here(front)||a?.action!==flag||a.index!==a.lines.length-1||b?.action!==flag||b.index!==a.index||!m.advance(step))throw Error('山寨再會的查冊、場次或回報順序不合。');
  api.end();api.render();
  if(step==='closed')api.notice('山寨再會已覆命：傷者、嚮導與木牌各有記錄；沒有結盟，可原路回舊驛。');
  return true;
 }
 return {install:c=>api=c,ownsScene,departurePoint,scene,finish,completed,result};
})();
