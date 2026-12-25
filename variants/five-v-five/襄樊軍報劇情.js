'use strict';
window.XiangfanLetters=(()=>{
 const key='sgk-swallow-interface-preview-v1',cityKey='sgk-swallow-xuzhou-story-v1',origin='漢水蜀營',front='襄樊外圍';
 const read=()=>JSON.parse(localStorage.getItem(key)||'{}'),locationState=()=>JSON.parse(localStorage.getItem(cityKey)||'{}');
 const progress=()=>read().storyEvents?.xiangfanLetters||{};
 const eligible=()=>window.SWALLOW_CAMPAIGN===true&&(read().storyFaction||read().faction||'蜀')==='蜀'&&window.HanshuiCampUI?.completed()===true;
 const prepared=(p=progress())=>['arrived','heard','instructed','cityLetter','ferryLetter'].every(k=>p[k]===true);
 const won=(p=progress())=>prepared(p)&&typeof p.wonRun==='string'&&!!p.wonRun&&p.last?.runId===p.wonRun&&p.last.outcome==='victory';
 const routeVerified=(p=progress())=>won(p)&&p.routeReport===p.wonRun;
 function edit(fn){if(!eligible())return false;const s=read(),p=s.storyEvents.xiangfanLetters??={},r=fn(s,p);if(r!==false)localStorage.setItem(key,JSON.stringify(s));return r;}
 const arrive=()=>edit((s,p)=>{if(locationState().scene!==origin||p.arrived)return false;window.JingzhouClassic?.requireIn(s,'flood');p.arrived=true;return true;});
 function advance(flag){return edit((_,p)=>{
  if(locationState().scene!==front||window.JingzhouClassic&&!JingzhouClassic.ready('flood'))return false;
  const ready=p.arrived===true&&p.heard===true&&p.instructed===true;
  const allowed={heard:p.arrived===true,instructed:p.arrived===true&&p.heard===true,cityLetter:ready,ferryLetter:ready,routeReport:won(p),jingzhouReport:routeVerified(p)};
  if(!Object.hasOwn(allowed,flag)||!allowed[flag])return false;
  const next=['routeReport','jingzhouReport'].includes(flag)?p.wonRun:true;
  if(p[flag]===next)return false;
  p[flag]=next;return true;
 });}
 const matches=id=>{const p=progress();return eligible()&&prepared(p)&&!p.wonRun&&typeof id==='string'&&!!id&&p.pending?.runId===id;};
 function begin(){return edit((_,p)=>{if(!prepared(p)||p.wonRun||locationState().scene!==front||window.JingzhouClassic&&!JingzhouClassic.ready('flood'))throw Error('請先分別核對城防書與渡口書。');p.pending??={runId:crypto.randomUUID()};return p.pending.runId;});}
 function cancel(id){return edit((_,p)=>{if(!id||p.pending?.runId!==id||p.wonRun)return false;delete p.pending;return true;});}
 function settle(id,outcome,coins){
  if(!eligible()||!id||!['victory','retreat','defeat'].includes(outcome)||!Number.isSafeInteger(coins)||coins<0)return false;
  const p=progress();if(!p.pending&&p.last?.runId===id)return p.last.outcome===outcome;
  const battle=JSON.parse(localStorage.getItem('sgk-swallow-party-v1')||'null')?.battle;
  if(battle?.xiangfanLetters?.runId!==id||battle.kind!=='story'||battle.outcome!==outcome)return false;
  return edit((s,d)=>{if(!matches(id))return false;if(outcome==='victory')d.wonRun=id;d.last={runId:id,outcome};delete d.pending;SharedWallet.init(s).coins=coins;return true;});
 }
 function land(id,outcome){const p=progress();if(!eligible()||!id||p.last?.runId!==id||p.last.outcome!==outcome)return false;const s=locationState();s.scene=outcome==='victory'?front:origin;s.active=null;localStorage.setItem(cityKey,JSON.stringify(s));return true;}
 return {origin,front,eligible,progress,prepared,won,routeVerified,arrive,advance,matches,begin,cancel,settle,land};
})();
window.XiangfanLettersUI=(()=>{
 let api,busy=false;
 const m=XiangfanLetters,{origin,front,eligible,progress,prepared,won,routeVerified}=m,prefix='xiangfan-letters:';
 const ownsScene=name=>name===front&&eligible()&&progress().arrived===true;
 const completed=()=>{const p=progress();return ownsScene(front)&&routeVerified(p)&&p.jingzhouReport===p.wonRun;};
 const say=(who,line)=>api.talk([[who,line]]);
 const talk=(lines,flag)=>api.talk(lines,prefix+flag);
 function departurePoint(){
  if(!eligible())return null;
  return ['赴襄樊',74,66,()=>{
   if(api.state.scene!==origin||!eligible())return;
   api.menu('沿陸路赴襄樊外圍','荊州口信已正式記下。可自選循陸路赴外圍、也可稍後，不搭木排或直接渡江。',[
    ['確認赴襄樊',()=>{if(api.state.scene!==origin||!eligible())return;m.arrive();api.go(front);}],
    ['暫緩出發',()=>{}]
   ]);
  }];
 }
 function challenge(){api.menu('襄樊外圍接戰','只解援軍壓力，不攻入樊城。本戰不啟用背水陣，可原路退回漢水蜀營。',[
  ['開始作戰',start],['稍作整備',()=>{}]
 ]);}
 function start(){
  if(!ownsScene(front)||api.state.scene!==front||busy||!prepared()||won())return;
  if(window.SceneTest?.active()===true&&typeof api.simulateBattle==='function')return api.simulateBattle();
  let run;const g=FiveVFiveGame;
  try{
   const s=g.read();
   if(s.battle){
    const id=s.battle.xiangfanLetters?.runId,p=progress();
    if(id&&(id===p.pending?.runId||id===p.last?.runId)){location.href='index.html?campaign=1';return;}
    throw Error('請先結束目前戰鬥。');
   }
   if(s.journey)throw Error('請先完成目前行程。');
   run=m.begin();g.beginXiangfanLetters(run);api.end();busy=true;location.href='index.html?campaign=1';
  }catch(e){busy=false;if(run&&!g.read().battle?.xiangfanLetters)m.cancel(run);api.notice('尚未進入戰鬥：'+e.message);}
 }
 function scene(name){
  if(!ownsScene(name))return null;
  const p=progress(),points=[['回蜀營',50,92,()=>api.go(origin)]];
  if(!p.heard)points.push(['前哨',24,46,()=>talk([
   ['前哨','樊城有援，城裡仍有人擋。'],
   ['前哨','我們前出太遠，回荊州的渡口久無回信。']
  ],'heard')]);
  else if(!p.instructed)points.push(['掌旗官',83,42,()=>talk([
   ['襄樊掌旗官','關將軍命送兩份信，一份問城防，一份問渡口。'],
   ['襄樊掌旗官','誰帶回渡冊，誰就不必再往前追。']
  ],'instructed')]);
  else if(!won(p)){
   if(!p.cityLetter)points.push(['核城防',83,42,()=>talk([
    ['襄樊掌旗官','城防這封是問城內外援；回條仍記城中有人守，不是城門已開。'],
    ['襄樊掌旗官','城防書已另核。不能用它證明任何渡口安全。']
   ],'cityLetter')]);
   if(!p.ferryLetter)points.push(['核渡口',24,46,()=>talk([
    ['前哨','渡口這封問的是回程與渡冊，未見渡口來人替我們放行。'],
    ['前哨','渡口書已另核。未核到通路前，不准照舊冊走。']
   ],'ferryLetter')]);
   if(prepared(p))points.push(['迎敵',66,60,challenge]);
  }else if(!routeVerified(p))points.push(['核回路',66,60,()=>talk([
   ['前哨','援軍退出眼前，但樊城不是因此交門。城防書照舊分列。'],
   ['前哨','渡冊要換查南面分流；眼前沒有可以走的舊渡口。先等驛卒確報。']
  ],'routeReport')]);
  else if(!completed())points.push(['驛卒',66,60,()=>talk([
   ['驛卒','樊城並未因此落入我手。吳軍已接下荊州重鎮。'],
   ['驛卒','南面的人馬分批往麥城走，不再沿大路。此處只收這道回報。']
  ],'jingzhouReport')]);
  else points.push(['驛卒',66,60,()=>say('驛卒','襄樊軍報已記，南面道路要另查。城門和舊渡口不在這裡開放。')]);
  const abandoned=window.JiangkouRollCallUI?.departurePoint();if(abandoned)points.push(abandoned);
  return {image:'襄樊外圍-v1.webp',points};
 }
 function finish(action){
  if(!action?.startsWith(prefix))return false;
  const a=api.state.active,flag=action.slice(prefix.length);
  if(a?.action!==action||a.index!==a.lines.length-1||!m.advance(flag))throw Error('請先完成襄樊外圍當前的交代。');
  api.end();api.render();
  if(flag==='jingzhouReport')api.notice('襄樊軍報完成：城防、渡口和回路分別入冊，南走仍是口信。');
  return true;
 }
 return {install:c=>api=c,ownsScene,departurePoint,scene,finish,completed};
})();
