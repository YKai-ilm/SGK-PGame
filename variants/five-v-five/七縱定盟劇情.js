'use strict';
window.SouthernAccord=(()=>{
 const key='sgk-swallow-interface-preview-v1',cityKey='sgk-swallow-xuzhou-story-v1',partyKey='sgk-swallow-party-v1',origin='南中舊驛',front='南中山寨';
 const read=()=>JSON.parse(localStorage.getItem(key)||'{}'),city=()=>JSON.parse(localStorage.getItem(cityKey)||'{}');
 const progress=(s=read())=>s.storyEvents?.southernAccord||{};
 const accordProofs=Object.freeze({ferry:'local-ferry-self-governed',passage:'no-requisition-by-emblem',ledgers:'dual-ledgers-south-and-chengdu'});
 function handoff(s=read()){
  if(window.SWALLOW_CAMPAIGN!==true||s.mode==='battle'||[s.storyFaction,s.faction].some(v=>v&&v!=='蜀'))return null;
  const r=window.NanzhongReunionUI?.result?.();
  return typeof r?.runId==='string'&&r.runId&&r.bothCasualtyGroupsReceived===true&&r.guideExchangeVerified===true&&r.sixthReleaseVerified===true&&r.allianceAgreed===false?r.runId:null;
 }
 const eligible=(s=read())=>{const h=handoff(s),p=progress(s);return !!h&&(Object.keys(p).length===0||p.previousReunionRun===h);};
 function edit(fn){const s=read();if(!eligible(s))return false;const p=s.storyEvents.southernAccord??={previousReunionRun:handoff(s)};const r=fn(s,p);if(r!==false)localStorage.setItem(key,JSON.stringify(s));return r;}
 const arrive=()=>edit((_,p)=>{if(city().scene!==front||p.arrived)return false;p.arrived=true;window.LateClassic?.requireIn(_,'southernAccord');return true;});
 const prepared=(p=progress())=>['arrived','heardMeng','dividedCamps','musteringSeen'].every(k=>p[k]===true);
 const won=(p=progress())=>prepared(p)&&typeof p.wonRun==='string'&&!!p.wonRun&&p.last?.runId===p.wonRun&&p.last.outcome==='victory';
 const checked=(p,k)=>Object.hasOwn(accordProofs,k)&&p.proofs?.[k]?.id===accordProofs[k]&&p.proofs[k].runId===p.wonRun;
 const ready=p=>won(p)&&p.retreatConfirmed===p.wonRun&&Object.keys(accordProofs).every(k=>checked(p,k));
 function result(p=progress()){
  return eligible()&&ready(p)&&p.mengConsent===p.wonRun&&p.closed===p.wonRun?
   {runId:p.wonRun,accordRun:p.wonRun,proofs:{...accordProofs}}:null;
 }
 function advance(flag){return edit((_,p)=>{
  if((window.LateClassic?.required('southernAccord')?!LateClassic.allow('southernAccord',flag,city().scene):city().scene!==front)||p.closed)return false;
  if(Object.hasOwn(accordProofs,flag)){
   if(!won(p)||p.retreatConfirmed!==p.wonRun||checked(p,flag))return false;
   p.proofs={...p.proofs,[flag]:{id:accordProofs[flag],runId:p.wonRun}};return true;
  }
  const allowed={heardMeng:p.arrived===true,dividedCamps:p.heardMeng===true,musteringSeen:p.dividedCamps===true,
   retreatConfirmed:won(p),mengConsent:ready(p),closed:ready(p)&&p.mengConsent===p.wonRun};
  if(!Object.hasOwn(allowed,flag)||!allowed[flag]||p[flag])return false;
  p[flag]=['retreatConfirmed','mengConsent','closed'].includes(flag)?p.wonRun:true;return true;
 });}
 const matches=id=>{const p=progress();return eligible()&&prepared(p)&&!p.wonRun&&!p.closed&&typeof id==='string'&&!!id&&p.pending?.runId===id;};
 function begin(){return edit((_,p)=>{if(window.LateClassic?.allow('southernAccord','battle',city().scene)===false||!prepared(p)||p.wonRun||p.closed||city().scene!==front)throw Error('先聽孟獲，分清兩寨並查第七回軍報。');p.pending??={runId:crypto.randomUUID()};return p.pending.runId;});}
 function cancel(id){return edit((_,p)=>{if(!id||p.pending?.runId!==id||p.wonRun)return false;delete p.pending;return true;});}
 const actual=(id,outcome)=>{const b=JSON.parse(localStorage.getItem(partyKey)||'null')?.battle;return b?.southernAccord?.runId===id&&b.kind==='story'&&b.outcome===outcome;};
 function settle(id,outcome,coins){
  if(!eligible()||!id||!['victory','retreat','defeat'].includes(outcome)||!Number.isSafeInteger(coins)||coins<0||!actual(id,outcome))return false;
  const p=progress();if(!p.pending&&p.last?.runId===id)return p.last.outcome===outcome;
  return edit((s,d)=>{if(!matches(id))return false;if(outcome==='victory')d.wonRun=id;d.last={runId:id,outcome};delete d.pending;SharedWallet.init(s).coins=coins;return true;});
 }
 function land(id,outcome){const p=progress();if(!eligible()||!actual(id,outcome)||p.last?.runId!==id||p.last.outcome!==outcome)return false;const s=city();s.scene=outcome==='victory'?front:origin;s.active=null;localStorage.setItem(cityKey,JSON.stringify(s));return true;}
 return {origin,front,city,progress,eligible,arrive,prepared,won,checked,ready,result,advance,begin,cancel,matches,settle,land};
})();
window.SouthernAccordUI=(()=>{
 let api,busy=false;
 const m=SouthernAccord,{origin,front,eligible,prepared,progress,won,checked,ready,result}=m,prefix='southern-accord:';
 const here=n=>api.state.scene===m.city().scene&&(window.LateClassic?.at('southernAccord',n,m.city().scene)??m.city().scene===n);
 const ownsScene=n=>(n===front||window.LateClassic?.member('southernAccord',n))&&eligible()&&progress().arrived===true;
 const completed=()=>!!result();
 const say=(who,line)=>api.talk([[who,line]]);
 const talk=(lines,flag)=>api.talk(lines,prefix+flag);
 const clauses={
  ferry:{label:'渡口自治',x:20,y:45,text:'渡口管理人仍由寨裡自選，不外派接管。',lines:[
   ['渡口鄉老','管渡口的人由各寨自己選，盟冊不得另外指派。'],
   ['尚書使者','兩方都已在渡口自治欄核章，照本地所選，不改管。']]},
  passage:{label:'借路不徵糧',x:52,y:41,text:'借路不等於可用兵符向民寨取糧。',lines:[
   ['寨代表','可借路，不能出示兵符就取糧；民寨也不因借路出兵。'],
   ['軍記官','借路與糧務分開。兩方已在借路條件上核章。']]},
  ledgers:{label:'兩地各存冊',x:75,y:52,text:'南中與成都各持完整同文一份，不只由一邊保管。',lines:[
   ['軍記官','兩份全文逐條校對，南中一份、成都一份。'],
   ['寨代表','兩份同文，各方都可以查閱，已對章。']]}
 };
 function departurePoint(){
  if(!eligible()||progress().arrived)return null;
  return ['另議第七回',72,70,()=>{
   if(!here(front)||!eligible()||progress().arrived)return;
   let open=true;
   api.menu('另議七縱定盟','上回只有傷者接手、嚮導互引與放人，並未結盟。確認才開始第七回事，可留原場景。',[
    ['確認另議',()=>{if(!open)return;open=false;if(here(front)&&eligible()&&m.arrive())api.render();}],
    ['仍留寨外',()=>{open=false;}]
   ]);
  }];
 }
 function challenge(){api.menu('第七回・解除藤甲守陣','只打開議盟機會，民寨不參與，也不得視為全殲。可先回舊驛。',[
  ['開始作戰',start],['稍作整備',()=>{}]
 ]);}
 function start(){
  if(!ownsScene(front)||!here(front)||busy||!prepared()||won())return;
  let run;const g=FiveVFiveGame;
  try{
   const s=g.read();
   if(s.battle){const id=s.battle.southernAccord?.runId,p=progress();if(id&&(id===p.pending?.runId||id===p.last?.runId)){location.href='index.html?campaign=1';return;}throw Error('請先結束目前戰鬥。');}
   if(s.journey)throw Error('請先完成目前行程。');
   run=m.begin();g.beginSouthernAccord(run);api.end();busy=true;location.href='index.html?campaign=1';
  }catch(e){busy=false;if(run&&!g.read().battle?.southernAccord)m.cancel(run);api.notice('尚未進入戰鬥：'+e.message);}
 }
 function clause(key){
  const p=progress(),q=clauses[key];if(!here(front)||!eligible()||!won(p)||p.retreatConfirmed!==p.wonRun||p.closed)return;
  if(checked(p,key))return say('軍記官',q.label+'已單獨核章；不重簽。');
  let open=true;
  api.menu('分案核章・'+q.label,q.text,[
   ['確認條文',()=>{if(!open)return;open=false;const now=progress();if(here(front)&&eligible()&&won(now)&&now.wonRun===p.wonRun&&now.retreatConfirmed===p.wonRun&&!checked(now,key))talk(q.lines,key);}],
   ['稍後再議',()=>{open=false;}]
  ]);
 }
 function scene(n){
  if(!ownsScene(n))return null;
  const p=progress(),points=[['回舊驛',49,91,()=>{if(here(front)&&eligible())api.go(origin);}]];
  if(!p.heardMeng)points.push(['孟獲',20,45,()=>talk([
   ['孟獲','你使人放我回山，不派兵跟在後頭。若我回來再戰，你只能再依如今的規矩。']
  ],'heardMeng')]);
  else if(!p.dividedCamps)points.push(['諸葛亮',75,52,()=>talk([
   ['諸葛亮','先分清民寨和軍寨。山中哪些地方不能讓外軍進，就請你自己寫在我看得見的地方。'],
   ['寨代表','這裡劃的是軍寨外線，民寨另記，不取糧、不拉兵。']
  ],'dividedCamps')]);
  else if(!p.musteringSeen)points.push(['傳令兵',52,41,()=>talk([
   ['傳令兵','舊賬已封。第七回孟獲拒了酒，叫人把山口的藤甲抬出來，民寨仍不出兵。']
  ],'musteringSeen')]);
  else if(!won(p))points.push(['迎敵',52,41,challenge]);
  else if(!p.retreatConfirmed)points.push(['看軍寨撤線',52,41,()=>talk([
   ['軍記官','藤甲守陣已破，守軍退開議事地。沒有來投的名單，不算全數被俘或被殲。'],
   ['寨代表','民寨仍在界外；現在可以議條文，還不是盟約。']
  ],'retreatConfirmed')]);
  else if(!p.closed){
   for(const [key,q] of Object.entries(clauses))points.push([q.label,q.x,q.y,()=>clause(key)]);
   if(ready(p))points.push(p.mengConsent===p.wonRun?['諸葛亮',53,69,()=>talk([
    ['軍記官','渡口自治、借路不憑符徵糧、兩地各持同文盟冊，三欄都已核章。'],
    ['諸葛亮','盟冊分兩份，南中一份，成都一份。南路可以通行，先養兩季，北伐另行議定。']
   ],'closed')]:['孟獲',53,69,()=>talk([
    ['孟獲','我願盟，但寨裡選出來管渡口的仍由寨裡選。可借路，不可只憑兵符取糧。']
   ],'mengConsent')]);
  }else if(completed()){
   points.push(['軍記官',75,52,()=>say('軍記官','三欄盟款已各自存簿。南路有借路條件；北伐另議，不在山寨自動出發。')]);
   const north=window.QishanExpeditionUI?.departurePoint();if(north)points.push(north);
  }
  return {image:'南中山寨-v1.webp',points};
 }
 function finish(flag){
  if(!flag?.startsWith(prefix))return false;
  const a=api.state.active,b=m.city().active,step=flag.slice(prefix.length);
  if(!here(front)||a?.action!==flag||a.index!==a.lines.length-1||b?.action!==flag||b.index!==a.index||!m.advance(step))throw Error('七縱定盟場次或目前條文不合。');
  api.end();api.render();
  if(step==='closed')api.notice('七縱定盟正式成立：渡口自治、借路不徵糧、兩地各存冊；北伐另議。');
  return true;
 }
 return {install:c=>api=c,ownsScene,departurePoint,scene,finish,completed,result};
})();
