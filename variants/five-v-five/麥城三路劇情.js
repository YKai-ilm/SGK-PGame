'use strict';
window.MaichengRoutes=(()=>{
 const key='sgk-swallow-interface-preview-v1',cityKey='sgk-swallow-xuzhou-story-v1',partyKey='sgk-swallow-party-v1',origin='江口荒渡',front='麥城外・夜渡';
 const roster=['關羽','關平','周倉'];
 const routes=Object.freeze({
  river:{jingzhou:'rescue',fates:{關羽:'rescued',關平:'captured',周倉:'rescued'},sources:{關羽:'river-guan-medical',關平:'river-ping-prison-list',周倉:'river-zhou-medical'}},
  prison:{jingzhou:'captives',fates:{關羽:'captured',關平:'captured',周倉:'rescued'},sources:{關羽:'post-guan-witness',關平:'post-ping-witness',周倉:'post-zhou-return'}},
  loss:{jingzhou:'loss',fates:{關羽:'dead',關平:'dead',周倉:'dead'},sources:{關羽:'rear-guan-fall',關平:'rear-ping-fall',周倉:'rear-zhou-fall'}}
 });
 const read=()=>JSON.parse(localStorage.getItem(key)||'{}'),city=()=>JSON.parse(localStorage.getItem(cityKey)||'{}');
 const progress=(s=read())=>s.storyEvents?.maichengRoutes||{};
 const eligible=(s=read())=>window.SWALLOW_CAMPAIGN===true&&s.mode!=='battle'&&[s.storyFaction,s.faction].every(v=>!v||v==='蜀')&&window.JiangkouRollCallUI?.completed()===true;
 const prepared=(p=progress())=>['arrived','ferrymanHeard','liaisonHeard'].every(k=>p[k]===true);
 const won=(p=progress())=>prepared(p)&&typeof p.wonRun==='string'&&!!p.wonRun&&p.last?.runId===p.wonRun&&p.last.outcome==='victory';
 const routeFor=id=>Object.hasOwn(routes,id)?routes[id]:null;
 const peopleMatch=(b,p)=>!!b&&typeof b==='object'&&!Array.isArray(b)&&Object.keys(b).length===roster.length&&roster.every(n=>b[n]===p[n]);
 const ready=(p=progress())=>{
  const d=p.dossier,r=routeFor(d?.path);
  return won(p)&&p.reported===true&&!!r&&d.runId===p.wonRun&&typeof d.id==='string'&&!!d.id&&peopleMatch(d.proofs,r.sources);
 };
 function result(p=progress()){
  const c=p.closed,r=routeFor(c?.path);
  if(!eligible()||!won(p)||p.reported!==true||!r||c.runId!==p.wonRun||c.jingzhou!==r.jingzhou||!peopleMatch(c.fates,r.fates)||!peopleMatch(c.sources,r.sources))return null;
  return {path:c.path,jingzhou:c.jingzhou,fates:{...c.fates}};
 }
 function edit(fn){const s=read();if(!eligible(s))return false;const p=s.storyEvents.maichengRoutes??={},r=fn(s,p);if(r!==false)localStorage.setItem(key,JSON.stringify(s));return r;}
 const arrive=()=>edit((_,p)=>{if(city().scene!==origin||p.arrived===true)return false;p.arrived=true;return true;});
 function advance(flag){return edit((_,p)=>{
  if(city().scene!==front||p.closed)return false;
  const conditions={ferrymanHeard:p.arrived===true,liaisonHeard:p.arrived===true&&p.ferrymanHeard===true,reported:won(p)};
  if(!Object.hasOwn(conditions,flag)||!conditions[flag]||p[flag])return false;p[flag]=true;return true;
 });}
 const matches=id=>{const p=progress();return eligible()&&prepared(p)&&!p.wonRun&&!p.closed&&typeof id==='string'&&!!id&&p.pending?.runId===id;};
 function begin(){return edit((_,p)=>{if(!prepared(p)||p.wonRun||p.closed||city().scene!==front)throw Error('請先聽渡夫與聯絡官交代。');p.pending??={runId:crypto.randomUUID()};return p.pending.runId;});}
 function cancel(id){return edit((_,p)=>{if(!id||p.pending?.runId!==id||p.wonRun)return false;delete p.pending;return true;});}
 const actual=(id,outcome)=>{const b=JSON.parse(localStorage.getItem(partyKey)||'null')?.battle;return b?.maichengRoutes?.runId===id&&b.kind==='story'&&b.outcome===outcome;};
 function settle(id,outcome,coins){
  if(!eligible()||!id||!['victory','retreat','defeat'].includes(outcome)||!Number.isSafeInteger(coins)||coins<0||!actual(id,outcome))return false;
  const p=progress();if(!p.pending&&p.last?.runId===id)return p.last.outcome===outcome;
  return edit((s,d)=>{if(!matches(id))return false;if(outcome==='victory')d.wonRun=id;d.last={runId:id,outcome};delete d.pending;SharedWallet.init(s).coins=coins;return true;});
 }
 function land(id,outcome){const p=progress();if(!eligible()||!actual(id,outcome)||p.last?.runId!==id||p.last.outcome!==outcome)return false;const s=city();s.scene=outcome==='victory'?front:origin;s.active=null;localStorage.setItem(cityKey,JSON.stringify(s));return true;}
 function select(path){return edit((_,p)=>{
  if(city().scene!==front||p.closed||!won(p)||p.reported!==true||!routeFor(path))return false;
  p.dossier={path,id:crypto.randomUUID(),runId:p.wonRun,proofs:{}};return true;
 });}
 function discard(){return edit((_,p)=>{
  if(city().scene!==front||p.closed||!p.dossier)return false;delete p.dossier;return true;
 });}
 function proof(id,name){return edit((_,p)=>{
  const d=p.dossier,r=routeFor(d?.path);
  if(city().scene!==front||p.closed||!won(p)||p.reported!==true||!r||d.id!==id||d.runId!==p.wonRun||!roster.includes(name)||
     !d.proofs||typeof d.proofs!=='object'||Array.isArray(d.proofs)||Object.hasOwn(d.proofs,name))return false;
  d.proofs[name]=r.sources[name];return true;
 });}
 function close(id){return edit((_,p)=>{
  if(city().scene!==front||p.closed||!ready(p)||p.dossier.id!==id)return false;
  const {path}=p.dossier,r=routeFor(path);
  p.closed={runId:p.wonRun,path,jingzhou:r.jingzhou,fates:{...r.fates},sources:{...r.sources}};delete p.dossier;return true;
 });}
 return {origin,front,roster,progress,eligible,city,prepared,won,ready,result,arrive,advance,begin,cancel,matches,settle,land,select,discard,proof,close};
})();
window.MaichengRoutesUI=(()=>{
 let api,busy=false;
 const m=MaichengRoutes,{origin,front,roster,eligible,progress,prepared,won,result,ready}=m,prefix='maicheng-routes:';
 const ownsScene=name=>name===front&&eligible()&&progress().arrived===true;
 const completed=()=>!!result();
 const here=name=>api.state.scene===name&&m.city().scene===name;
 const say=(who,line)=>api.talk([[who,line]]);
 const talk=(lines,flag)=>api.talk(lines,prefix+flag);
 const routeText={
  river:['夜渡接應','渡夫與醫棚會回傳接應紀錄，另核關平的吳營受拘名冊。只在本處接報。'],
  prison:['南驛查俘','使者會走南驛查父子名牒、接應周倉。本處只核覆訊，不直達南驛。'],
  loss:['撤線救散兵','先由撤線接回散兵，再向足以互證的三份軍報逐一核查。本處不把一份死訊抄給三人。']
 };
 const evidence={
  river:{
   關羽:[['渡夫','關羽是靠左岸那班人接回的；我在上岸時親見。'],['醫官口報','醫棚驗明是關羽本人，仍有生命，先留治。接應不等於即刻返隊。']],
   關平:[['聯絡官','船上沒有關平；單靠缺名不能判他在哪。'],['使者回報','吳營的收押名牒和守門回條都核到關平本人，他在吳營受拘。']],
   周倉:[['渡夫','周倉由下一班扶上岸，不與關羽合記。'],['醫官口報','周倉本人已另登醫棚，仍活著，先留養後查。']]
  },
  prison:{
   關羽:[['南驛差官回報','從南驛送回的名牒首欄寫關羽。'],['聯絡官','囚車押送回條也對上關羽本人；此人被俘，名牒未銷。']],
   關平:[['南驛差官回報','第二欄另寫關平，不拿父親的名字代記。'],['聯絡官','交接簿裡關平本人也有獨立一筆；確認被俘，未見報亡。']],
   周倉:[['使者回報','我沿南驛接回熟悉水道的周倉，見他自己報名。'],['前哨回條','後隊已點見周倉本人，尚活著；這一筆不在俘名冊。']]
  },
  loss:{
   關羽:[['撤線軍報・關羽','兩位後隊兵分開回報，均親見關羽在撤線中陣亡，記下同一處。'],['聯絡官','回收軍籍與兩人口述相符；只核關羽這一欄，另兩人不借用此證。']],
   關平:[['撤線軍報・關平','護送傷兵回來的人親見關平陣亡，留有自己簽名的交接回條。'],['聯絡官','收容站轉來的名單也對得上時間和身分；這是關平獨立一欄。']],
   周倉:[['撤線軍報・周倉','同路兩位散兵各自指認周倉，在接應之前已親見他陣亡。'],['聯絡官','這份名簿與撤線時地對得上，三報相互核對、但死訊仍逐人登記。']]
  }
 };
 const finalText={
  rescue:'關羽與周倉已接回休養；關平仍受拘。把三人各自的軍籍交成都，不報三人全返。',
  captives:'周倉已脫身；關羽與關平仍在收押名牒。把三處證據入籍，不把被俘當作戰死。',
  loss:'三份互證的軍報已核。關羽、關平、周倉各登陣亡，不再安排三人現身發話。'
 };
 function departurePoint(){
  if(!eligible())return null;
  return ['赴麥城外',73,68,()=>{
   if(!here(origin)||!eligible())return;
   let open=true;
   api.menu('循陸路赴麥城外・夜渡','沿荒渡近岸乾路抵麥城外夜渡查報，不登船、不去南驛，也可稍後再去。',[
    ['確認赴麥城外',()=>{if(!open)return;open=false;if(here(origin)&&eligible()){m.arrive();api.go(front);}}],
    ['稍後再去',()=>{open=false;}]
   ]);
  }];
 }
 function challenge(){api.menu('擊退麥城外追兵','只清出查證的路。兵敗或撤退則回江口荒渡，不判任何人的去向。',[
  ['開始作戰',start],['稍作整備',()=>{}]
 ]);}
 function start(){
  if(!ownsScene(front)||!here(front)||busy||!prepared()||won())return;
  let run;const g=FiveVFiveGame;
  try{
   const s=g.read();
   if(s.battle){const id=s.battle.maichengRoutes?.runId,p=progress();if(id&&(id===p.pending?.runId||id===p.last?.runId)){location.href='index.html?campaign=1';return;}throw Error('請先結束目前戰鬥。');}
   if(s.journey)throw Error('請先完成目前行程。');
   run=m.begin();g.beginMaichengRoutes(run);api.end();busy=true;location.href='index.html?campaign=1';
  }catch(e){busy=false;if(run&&!g.read().battle?.maichengRoutes)m.cancel(run);api.notice('尚未進入戰鬥：'+e.message);}
 }
 function choose(){
  const p=progress();if(!here(front)||!eligible()||!won(p)||!p.reported||p.closed)return;
  const current=p.dossier?.id;let open=true;
  function live(){if(!open||!here(front)||progress().dossier?.id!==current)return false;open=false;return true;}
  api.menu('選一條查證路線','以下是派人查證，不搬動遊戲隊伍。改選會捨棄前一路未送交的散證；三名都核完才可登記軍籍。',[
   ...Object.entries(routeText).map(([id,[label,text]])=>[label,()=>{
    if(!live())return;
    if(progress().dossier?.path===id){say('聯絡官','沿用目前一路。');return;}
    let confirm=true;
    api.menu(label,text,[
     ['確認此路',()=>{if(!confirm)return;confirm=false;if(here(front)&&progress().dossier?.id===current&&m.select(id))api.render();}],
     ['先不選',()=>{confirm=false;}]
    ]);
   }]),
   ['先不查',()=>{if(!live())return;if(m.discard())api.render();}]
  ]);
 }
 function scene(name){
  if(!ownsScene(name))return null;
  const p=progress(),points=[['回荒渡',50,91,()=>{if(!here(front))return;m.discard();api.go(origin);}],...[window.ChengduAccessionUI?.departurePoint()].filter(Boolean)];
  if(!p.ferrymanHeard)points.push(['渡夫',22,40,()=>talk([
   ['渡夫','水邊有路，但不夠全隊都過。'],
   ['渡夫','南驛送回兩張關防，一張說有囚車，一張說殘隊走散。']
  ],'ferrymanHeard')]);
  else if(!p.liaisonHeard)points.push(['聯絡官',73,53,()=>talk([
   ['聯絡官','打開這段路只拿回選擇權。'],
   ['聯絡官','三人的消息分開核，再把記錄交成都。']
  ],'liaisonHeard')]);
  else if(!won(p))points.push(['迎敵',73,53,challenge]);
  else if(!p.reported)points.push(['軍吏',73,53,()=>talk([
   ['軍吏','麥城戰報已收，荊州暫時回不來了。'],
   ['軍吏','請選一路查證；至於三人的信，等點清才交成都。']
  ],'reported')]);
  else if(result(p))points.push(['軍吏',73,53,()=>say('軍吏',finalText[result(p).jingzhou]+' 此冊已報，不再重登；仍可原路回荒渡。')]);
  else if(!p.closed){
   points.push([p.dossier?'改選查路':'選查路',73,53,choose]);
   const d=p.dossier,rows=d&&evidence[d.path];
   if(rows&&Object.hasOwn(evidence,d.path)){
    const positions={關羽:[22,40],關平:[77,36],周倉:[46,62]};
    for(const n of roster)points.push([n+'核證',...positions[n],()=>{
     const now=progress().dossier;if(!here(front)||now?.id!==d.id)return;
     if(Object.hasOwn(now.proofs||{},n))return say('聯絡官',n+'這一筆已核，仍待軍籍最後確認。');
     talk(rows[n],'proof:'+d.id+':'+n);
    }]);
    if(ready(p))points.push(['軍籍覆命',50,72,()=>{
     if(!here(front)||progress().dossier?.id!==d.id||!ready())return;
     const key=d.path==='river'?'rescue':d.path==='prison'?'captives':'loss';let open=true;
     api.menu('確認軍籍覆命','三份各自查核已齊；確認後才正式寫入軍籍，不能再選另一條。',[
      ['確認入籍',()=>{if(!open)return;open=false;if(here(front)&&progress().dossier?.id===d.id&&ready())talk([
       ['軍吏',finalText[key]],
       ['軍吏','此案只記已證三人及失地；不把荊州寫成收復，不另下成都起行令。']
      ],'close:'+d.id);}],
      ['稍後覆命',()=>{open=false;}]
     ]);
    }]);
   }
  }else points.push(['軍吏',73,53,()=>say('軍吏','現有軍籍證據未合，不能改寫人物去向。')]);
  return {image:'麥城夜渡-v1.webp',points};
 }
 function finish(action){
  if(!action?.startsWith(prefix))return false;
  const a=api.state.active,b=m.city().active,flag=action.slice(prefix.length),[step,id,name]=flag.split(':');
  if(!here(front)||a?.action!==action||a.index!==a.lines.length-1||b?.action!==action||b.index!==a.index)throw Error('請先讀完麥城外當前交代。');
  const ok=step==='proof'?m.proof(id,name):step==='close'?m.close(id):m.advance(flag);
  if(!ok)throw Error('麥城三人軍籍場次或證據不合。');
  api.end();api.render();
  if(step==='close')api.notice('麥城三路已覆命：三人各別登記，仍可原路回荒渡。');
  return true;
 }
 return {install:c=>api=c,ownsScene,departurePoint,scene,finish,completed,result};
})();
