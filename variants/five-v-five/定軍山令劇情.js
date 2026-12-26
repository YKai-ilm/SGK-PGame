'use strict';
window.DingjunOrders=(()=>{
 const key='sgk-swallow-interface-preview-v1',cityKey='sgk-swallow-xuzhou-story-v1',origin='漢中陽平谷口',front='定軍山麓';
 const read=()=>JSON.parse(localStorage.getItem(key)||'{}'),locationState=()=>JSON.parse(localStorage.getItem(cityKey)||'{}');
 const progress=()=>read().storyEvents?.dingjunOrders||{};
 const eligible=()=>window.SWALLOW_CAMPAIGN===true&&(read().storyFaction||read().faction||'蜀')==='蜀'&&window.YangpingFreightUI?.completed()===true;
 const prepared=(p=progress())=>['arrived','observed','briefed','leftOrder','rightOrder'].every(k=>p[k]===true);
 const won=(p=progress())=>prepared(p)&&typeof p.wonRun==='string'&&!!p.wonRun&&p.last?.runId===p.wonRun&&p.last.outcome==='victory';
 const matchingReports=(p=progress())=>won(p)&&p.leftReport===p.wonRun&&p.rightReport===p.wonRun;
 const confirmed=(p=progress())=>matchingReports(p)&&p.deathReport===p.wonRun&&p.casualty?.runId===p.wonRun&&p.casualty.name==='夏侯淵'&&p.casualty.status==='deadConfirmed';
 function edit(fn){if(!eligible())return false;const s=read(),p=s.storyEvents.dingjunOrders??={},r=fn(s,p);if(r!==false)localStorage.setItem(key,JSON.stringify(s));return r;}
 const arrive=()=>edit((s,p)=>{if(locationState().scene!==origin||p.arrived)return false;window.HanzhongClassic?.requireIn(s,'dingjun');p.arrived=true;return true;});
 function advance(flag){return edit((s,p)=>{
  const loc=locationState().scene,classic=window.HanzhongClassic;
  if(classic?.required('dingjun')?!classic.allowsFlag('dingjun',flag,loc):loc!==front)return false;
  const ready=p.arrived===true&&p.observed===true&&p.briefed===true;
  const allowed={observed:p.arrived===true,briefed:p.arrived===true&&p.observed===true,leftOrder:ready,rightOrder:ready,leftReport:won(p),rightReport:won(p),deathReport:matchingReports(p),closed:confirmed(p)};
  if(!Object.hasOwn(allowed,flag)||!allowed[flag])return false;
  const next=['leftReport','rightReport','deathReport','closed'].includes(flag)?p.wonRun:true;
  if(p[flag]===next&&(flag!=='deathReport'||confirmed(p)))return false;
  p[flag]=next;if(flag==='deathReport')p.casualty={name:'夏侯淵',status:'deadConfirmed',runId:next};window.HanzhongClassic?.recordFlagIn(s,'dingjun',flag);return true;
 });}
 const matches=id=>{const p=progress();return eligible()&&prepared(p)&&!p.wonRun&&typeof id==='string'&&!!id&&p.pending?.runId===id;};
 function begin(){return edit((_,p)=>{if(!prepared(p)||p.wonRun||(window.HanzhongClassic?.required('dingjun')?!HanzhongClassic.battleReady('dingjun',locationState().scene):locationState().scene!==front))throw Error('請先各自送達兩翼軍令。');p.pending??={runId:crypto.randomUUID()};return p.pending.runId;});}
 function cancel(id){return edit((_,p)=>{if(!id||p.pending?.runId!==id||p.wonRun)return false;delete p.pending;return true;});}
 function settle(id,outcome,coins){
  if(!eligible()||!id||!['victory','retreat','defeat'].includes(outcome)||!Number.isSafeInteger(coins)||coins<0)return false;
  const p=progress();if(!p.pending&&p.last?.runId===id)return p.last.outcome===outcome;
  const battle=JSON.parse(localStorage.getItem('sgk-swallow-party-v1')||'null')?.battle;
  if(battle?.dingjunOrders?.runId!==id||battle.kind!=='story'||battle.outcome!==outcome)return false;
  return edit((s,d)=>{if(!matches(id))return false;if(outcome==='victory')d.wonRun=id;d.last={runId:id,outcome};delete d.pending;SharedWallet.init(s).coins=coins;return true;});
 }
 function land(id,outcome){const p=progress();if(!eligible()||!id||p.last?.runId!==id||p.last.outcome!==outcome)return false;const s=locationState();s.scene=outcome==='victory'?front:origin;s.active=null;localStorage.setItem(cityKey,JSON.stringify(s));return true;}
 return {origin,front,eligible,progress,prepared,won,matchingReports,confirmed,arrive,advance,matches,begin,cancel,settle,land};
})();
window.DingjunOrdersUI=(()=>{
 let api,busy=false;
 const m=DingjunOrders,{origin,front,eligible,progress,prepared,won,matchingReports,confirmed}=m,prefix='dingjun-orders:';
 const ownsScene=name=>name===front&&eligible()&&progress().arrived===true;
 const completed=()=>{const p=progress();return ownsScene(front)&&confirmed(p)&&p.closed===p.wonRun;};
 const say=(who,line)=>api.talk([[who,line]]);
 const talk=(lines,flag)=>api.talk(lines,prefix+flag);
 function departurePoint(){
  if(!eligible())return null;
  return ['上定軍山',61,17,()=>{
   if(api.state.scene!==origin||!eligible())return;
   api.menu('沿山道前往定軍山麓','陽平輜重已覆命。可先在谷口歇息，也可上山查看；山麓能原路返回。',[
    ['確認上山',()=>{if(api.state.scene!==origin||!eligible())return;m.arrive();api.go(front);}],
    ['稍後上山',()=>{}]
   ]);
  }];
 }
 function challenge(){api.menu('定軍山兩翼接戰','兩翼已收同令；可自選開始。擊倒不作軍籍紀錄，敗退或撤退可回陽平。',[
  ['開始作戰',start],['稍作整備',()=>{}]
 ]);}
 function start(){
  if(!ownsScene(front)||(window.HanzhongClassic?.required('dingjun')?!HanzhongClassic.battleReady('dingjun',api.state.scene):api.state.scene!==front)||busy||!prepared()||won())return;
  let run;const g=FiveVFiveGame;
  try{
   const s=g.read();
   if(s.battle){
    const id=s.battle.dingjunOrders?.runId,p=progress();
    if(id&&(id===p.pending?.runId||id===p.last?.runId)){location.href='index.html?campaign=1';return;}
    throw Error('請先結束目前戰鬥。');
   }
   if(s.journey)throw Error('請先完成目前行程。');
   run=m.begin();g.beginDingjunOrders(run);api.end();busy=true;location.href='index.html?campaign=1';
  }catch(e){busy=false;if(run&&!g.read().battle?.dingjunOrders)m.cancel(run);api.notice('尚未進入戰鬥：'+e.message);}
 }
 const order='同看定軍山旗號，守住本翼，待兩翼收齊軍令才接戰；不追離營旗。';
 function scene(name){
  if(!ownsScene(name))return null;
  const p=progress(),points=[['回陽平',48,90,()=>api.go(origin)]];
  if(!p.observed)points.push(['觀旗兵',23,39,()=>talk([
   ['觀旗兵','山上才望得到對面兩營。'],
   ['觀旗兵','山下那顆大纛一晃，左營就忙著挪兵。']
  ],'observed')]);
  else if(!p.briefed)points.push(['法正',55,48,()=>talk([
   ['法正','先讓兩翼收到相同軍令。'],
   ['法正','這一仗打的是定軍山，不要把陽平的第二封急書再當新軍情。']
  ],'briefed')]);
  else if(!won(p)){
   if(!p.leftOrder)points.push(['送左翼',28,57,()=>talk([['傳令兵',order],['左翼軍士','左翼軍令親收，已記我翼，不代右翼報。']],'leftOrder')]);
   if(!p.rightOrder)points.push(['送右翼',80,36,()=>talk([['傳令兵',order],['右翼軍士','右翼軍令親收，已記我翼，不代左翼報。']],'rightOrder')]);
   if(prepared(p))points.push(['迎敵',55,48,challenge]);
  }else if(!confirmed(p)){
   if(p.leftReport!==p.wonRun)points.push(['左路驛騎',28,57,()=>talk([
    ['左路驛騎','我走舊望臺下的路，獨自確認棺車往夏侯營。'],
    ['左路驛騎','押車將校交來了夏侯淵傷亡的文記；我把本路見聞呈上，待另一處核實。']
   ],'leftReport')]);
   if(p.rightReport!==p.wonRun)points.push(['右路驛騎',80,36,()=>talk([
    ['右路驛騎','我走東側盤道，親見夏侯營接棺。'],
    ['右路驛騎','營吏出示接收文記，姓名也記作夏侯淵；不是從左路驛騎轉述。']
   ],'rightReport')]);
   if(matchingReports(p))points.push(['讀戰報',65,61,()=>talk([
    ['戰報','魏軍退守漢水。兩路驛騎分途來報，所見棺車、去處、交接文記得以核對。'],
    ['戰報','這才按本次兩路見證，正式記夏侯淵於定軍山陣亡。普通戰鬥擊倒不作這份戰報。']
   ],'deathReport')]);
  }else if(p.closed!==p.wonRun)points.push(['糧官',65,61,()=>talk([
   ['糧官','這隊老兵不用新的號角。'],
   ['糧官','把舊的留給車隊，讓他們一路平安。']
  ],'closed')]);
  else points.push(['糧官',65,61,()=>say('糧官','定軍山戰報與車隊的交代已記，不重發。可原路回陽平。')]);
  const hanshui=window.HanshuiCampUI?.departurePoint();if(hanshui)points.push(hanshui);
  return {image:'定軍山麓-v1.webp',points};
 }
 function finish(action){
  if(!action?.startsWith(prefix))return false;
  const a=api.state.active,flag=action.slice(prefix.length);
  if(a?.action!==action||a.index!==a.lines.length-1||!m.advance(flag))throw Error('請先完成定軍山當前軍令與戰報。');
  api.end();api.render();
  if(flag==='closed')api.notice('定軍山令完成：雙路戰報已核，車隊交代已記。');
  return true;
 }
 return {install:c=>api=c,ownsScene,departurePoint,scene,finish,completed,challenge};
})();
