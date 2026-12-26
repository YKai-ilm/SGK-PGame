'use strict';
window.QishanExpedition=(()=>{
 const key='sgk-swallow-interface-preview-v1',cityKey='sgk-swallow-xuzhou-story-v1',partyKey='sgk-swallow-party-v1';
 const origin='南中山寨',front='祁山南口';
 const read=()=>JSON.parse(localStorage.getItem(key)||'{}'),city=()=>JSON.parse(localStorage.getItem(cityKey)||'{}');
 const validId=id=>typeof id==='string'&&id.trim().length>0;
 const proofs={ferry:'local-ferry-self-governed',passage:'no-requisition-by-emblem',ledgers:'dual-ledgers-south-and-chengdu'};
 // Deferred: do not mount this controller until the exact native 19-5 receipt is integrated and verified.
 function prior(s=read()){
  if(window.SWALLOW_CAMPAIGN!==true||[s.storyFaction,s.faction].some(f=>f&&f!=='蜀'))return null;
  // The previous module exposes a validated final receipt or null; do not traverse the earlier chain twice.
  const r=window.SouthernAccordUI?.result?.();
  return validId(r?.runId)&&r.accordRun===r.runId&&r.proofs&&Object.keys(r.proofs).length===3&&
   Object.entries(proofs).every(([k,v])=>Object.hasOwn(r.proofs,k)&&r.proofs[k]===v)?r.accordRun:null;
 }
 const record=(s=read())=>s.storyEvents?.qishanExpedition;
 const progress=(s=read())=>{const p=record(s);if(!p)return null;const r=prior(s);return r&&p.accordRun===r?p:null;};
 const prepared=p=>!!p&&p.mustering===p.accordRun&&p.clerk===p.accordRun;
 const won=p=>prepared(p)&&validId(p.wonRun)&&p.last?.runId===p.wonRun&&p.last.outcome==='victory';
 const ready=p=>won(p)&&p.consent===p.wonRun&&p.enlisted===p.wonRun;
 function edit(fn){
  const s=read(),p=progress(s);if(!p)return false;
  if(fn(p,s)!==true)return false;
  localStorage.setItem(key,JSON.stringify(s));return true;
 }
 function arrive(expected){
  const s=read(),p=record(s),r=prior(s);if(!r||expected!==r||city().scene!==origin||s.mode==='battle'||p&&!progress(s))return false;
  if(!p){s.storyEvents??={};s.storyEvents.qishanExpedition={accordRun:r};window.LateClassic?.requireIn(s,'qishanExpedition');localStorage.setItem(key,JSON.stringify(s));}
  return true;
 }
 function stage(p){
  if(!p)return null;
  if(p.mustering!==p.accordRun)return 'mustering';
  if(p.clerk!==p.accordRun)return 'clerk';
  if(!won(p))return 'battle';
  if(p.consent!==p.wonRun)return 'consent';
  if(!ready(p))return 'enlisted';
  return 'closed';
 }
 function advance(phase){
  if(window.LateClassic?.required('qishanExpedition')?!LateClassic.allow('qishanExpedition',phase,city().scene):city().scene!==front)return false;
  return edit((p,s)=>{
   if(stage(p)!==phase||!['mustering','clerk','consent','enlisted'].includes(phase))return false;
   if(phase==='enlisted'){
    const q=JSON.parse(localStorage.getItem(partyKey)||'{}'),name='姜維';
    const owned=(q.shop?.heroes||[]).includes(name)||['story','battle'].some(mode=>(s.unlocks?.[mode]?.heroes||[]).includes(name));
    if(!owned&&(q.party?.some(u=>u?.name===name)||Object.hasOwn(q.reserves||{},name)))p.alreadyRostered=true;
   }
   p[phase]=won(p)?p.wonRun:p.accordRun;
   return true;
  });
 }
 const matches=id=>{const p=progress();return prepared(p)&&!won(p)&&validId(id)&&p.pending?.id===id;};
 function begin(){
  const p=progress();if(window.LateClassic?.allow('qishanExpedition','battle',city().scene)===false||city().scene!==front||stage(p)!=='battle')throw Error('請先把漢中道冊與祁山關吏的回話看完。');
  if(validId(p.pending?.id))return p.pending.id;
  const id=crypto.randomUUID();if(!edit(x=>{x.pending={id};return true;}))throw Error('議盟交接已變更。');return id;
 }
 function cancel(id){return edit(p=>{if(!matches(id))return false;delete p.pending;return true;});}
 function settle(id,outcome,coins){
  if(!validId(id)||!['victory','retreat','defeat'].includes(outcome)||!Number.isSafeInteger(coins)||coins<0)return false;
  const p=progress();if(!p)return false;
  if(!p.pending&&p.last?.runId===id)return p.last.outcome===outcome;
  const b=JSON.parse(localStorage.getItem(partyKey)||'{}').battle;
  if(!matches(id)||b?.qishanExpedition?.runId!==id||b.kind!=='story'||b.outcome!==outcome)return false;
  return edit((p,s)=>{
   p.last={runId:id,outcome};delete p.pending;
   if(outcome==='victory')p.wonRun=id;
   SharedWallet.init(s).coins=coins;return true;
  });
 }
 function land(id,outcome){
  const p=progress();if(!p||!validId(id)||p.last?.runId!==id||p.last.outcome!==outcome)return false;
  const c=city();c.scene=outcome==='victory'?front:origin;c.active=null;localStorage.setItem(cityKey,JSON.stringify(c));return true;
 }
 return {origin,front,prior,progress,arrive,stage,advance,matches,begin,cancel,settle,land,ready};
})();
window.QishanExpeditionUI=(()=>{
 const m=QishanExpedition,{origin,front}=m,prefix='qishan-expedition:';
 let api,busy=false;
 const city=()=>JSON.parse(localStorage.getItem('sgk-swallow-xuzhou-story-v1')||'{}');
 const here=scene=>api?.state.scene===city().scene&&(window.LateClassic?.at('qishanExpedition',scene,city().scene)??city().scene===scene);
 const lines={
  mustering:[['諸葛亮','表不是勇氣的證明，是給成都看我如何用糧、為何用兵。先由漢中編道冊，前軍不可另訂報號。'],['軍吏','漢中編成的道冊在此交前軍照行，舊報號不另訂。這是行軍約定，不是徵糧令。']],
  clerk:[['關吏','祁山有郡縣願交印，有郡縣等待回兵。天水的姜維還沒來，無人替他答應歸蜀。'],['關吏','前軍只開山徑；郡縣的印與名冊分開，不因這一戰一併接收。']],
  consent:[['蜀軍使節','山徑已能通行。接下來只談你的去留，不拿遠近郡縣做條件。'],['姜維','我願同你到軍帳，但天水母親要有人代問，鄉人也不能因我讀一封信便受連坐。']],
  enlisted:[['軍吏','已另記代問天水家中，不以鄉人作保；祁山諸縣也另行登冊。'],['諸葛亮','這是你來屯的軍令，非你鄉里的降書。姜維入軍，祁山諸縣另冊。']]
 };
 const action=(p,k)=>prefix+encodeURIComponent(p.accordRun)+':'+encodeURIComponent(p.wonRun||'')+':'+k;
 const result=()=>{const p=m.progress();return m.ready(p)?{accordRun:p.accordRun,runId:p.wonRun,recruit:'姜維'}:null;};
 const completed=()=>!!result();
 const recruitAvailable=()=>completed()&&m.progress()?.alreadyRostered!==true;
 const ownsScene=name=>(name===front||window.LateClassic?.member('qishanExpedition',name))&&!!m.progress();
 function departurePoint(){
  const prior=m.prior();if(!prior)return null;
   const court=!!window.LateClassic&&(!m.progress()||LateClassic.required('qishanExpedition')&&!LateClassic.has('qishanExpedition','departure'));
   return [court?'返成都議北伐':'赴祁山',72,70,()=>{
   if(!here(origin)||m.prior()!==prior)return;
    api.menu(court?'返成都議北伐':'前往祁山南口',court?'南中盟冊已各自留存。養息兩季後返成都呈表，在議事廳核行軍次序，再循漢中道赴祁山。也可稍後動身。':'成都已議定行軍次序，可循漢中幹道回祁山南口。南中盟約仍照原冊。',[
    ['確認循漢中道赴祁山',()=>{if(here(origin)&&m.arrive(prior))api.go(window.LateClassic?.required('qishanExpedition')&&!LateClassic.done('qishanExpedition','extra:departure')?'成都北伐議事廳':front);}],
    ['稍後再去',()=>{}]
   ]);
  }];
 }
 function talk(k){
  const p=m.progress();if(here(front)&&m.stage(p)===k)api.talk(lines[k],action(p,k));
 }
 function start(){
  if(busy||!here(front)||m.stage(m.progress())!=='battle')return;
  let run;const g=window.FiveVFiveGame;
  try{
   const s=g.read();
   if(s.battle){
    const id=s.battle.qishanExpedition?.runId,p=m.progress();
    if(id&&(m.matches(id)||p.last?.runId===id)){location.href='index.html?campaign=1';return;}
    throw Error('請先結束目前戰鬥。');
   }
   if(s.journey)throw Error('請先完成目前行程。');
   run=m.begin();g.beginQishanExpedition(run);api.end();busy=true;location.href='index.html?campaign=1';
  }catch(e){busy=false;if(run&&!g?.read()?.battle?.qishanExpedition)m.cancel(run);api.notice('尚未進入戰鬥：'+e.message);}
 }
 function scene(name){
  if(!ownsScene(name))return null;
  const points=[['循原路返南中',50,91,()=>{if(here(front)&&ownsScene(front))api.go(origin);}]];
  const phase=m.stage(m.progress());
  if(phase==='mustering')points.push(['讀出師表與道冊',34,44,()=>talk('mustering')]);
  if(phase==='clerk')points.push(['關吏',75,47,()=>talk('clerk')]);
  if(phase==='battle')points.push(['山徑迎敵',49,58,()=>{if(here(front))api.menu('打通祁山前軍山徑','一場交鋒；戰後才另談姜維去留，不以敗軍名冊當入伍同意。可先原路回去整備。',[['開始作戰',start],['稍作整備',()=>{}]]);}]);
  if(phase==='consent')points.push(['姜維',49,58,()=>talk('consent')]);
  if(phase==='enlisted')points.push(['軍帳核登',34,44,()=>{if(here(front))api.menu('核登姜維入軍','只核本人同意及軍令；天水鄉人與祁山郡縣不列在這本軍籍。不強制更換陣位。',[['確認核登',()=>talk('enlisted')],['稍後核登',()=>{}]]);}]);
  if(phase==='closed')points.push(...[window.JietingPlansUI?.departurePoint()].filter(Boolean),['看前軍道冊',34,44,()=>api.talk([['軍吏','姜維已依本人意願入軍。郡縣各有一冊，沒有一同算作降伏。']])]);
  return {image:'祁山南口-v1.webp',points};
 }
 function finish(flag){
  if(!flag?.startsWith(prefix))return false;
  const p=m.progress(),phase=m.stage(p),expected=lines[phase],a=api.state.active,saved=city().active;
  const full=v=>v?.action===flag&&v.index===expected.length-1&&JSON.stringify(v.lines)===JSON.stringify(expected);
  if(!here(front)||!expected||flag!==action(p,phase)||!full(a)||!full(saved)||!m.advance(phase))throw Error('先按順序核完本次軍令與本人回話。');
  api.end();api.render();
  if(phase==='enlisted')api.notice('出師與祁山完成：姜維可在編輯所自行安排；現有隊伍和郡縣名冊不變。');
  return true;
 }
 return {install:c=>api=c,ownsScene,scene,departurePoint,finish,completed,result,recruitAvailable};
})();
