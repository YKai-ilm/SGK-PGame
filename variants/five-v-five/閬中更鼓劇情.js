'use strict';
window.LangzhongWatchUI=(()=>{
 let api;
 const key='sgk-swallow-interface-preview-v1',cityKey='sgk-swallow-xuzhou-story-v1',origin='成都郊壇',camp='閬中東征營',prefix='langzhong-watch:';
 const read=()=>JSON.parse(localStorage.getItem(key)||'{}'),city=()=>JSON.parse(localStorage.getItem(cityKey)||'{}');
 const here=name=>api.state.scene===name&&city().scene===name;
 const progress=(s=read())=>s.storyEvents?.langzhongWatch;
 function previous(s=read()){
  const a=s.storyEvents?.chengduAccession;
  if(window.SWALLOW_CAMPAIGN!==true||s.mode==='battle'||[s.storyFaction,s.faction].some(f=>f&&f!=='蜀')||
   window.ChengduAccessionUI?.completed()!==true||a?.status!=='ceremonyRecorded'||typeof a.runId!=='string'||!a.runId||!['rescue','captives','loss'].includes(a.jingzhou))return null;
  return {runId:a.runId,jingzhou:a.jingzhou};
 }
 const matched=(p,prior)=>!!p&&!!prior&&p.runId===prior.runId&&p.jingzhou===prior.jingzhou;
 const bound=(s=read())=>matched(progress(s),previous(s));
 const ready=p=>p?.heard===true&&p?.briefed===true&&typeof p.ticket==='string'&&!!p.ticket;
 const evidenceSeen=p=>ready(p)&&['aliveSeen','medicalNote','watchFirst','watchSecond'].some(k=>p[k]===p.ticket);
 const rescueProof=p=>ready(p)&&p.route==='change'&&p.aliveSeen===p.ticket&&p.medicalNote===p.ticket;
 const lossProof=p=>ready(p)&&p.route==='keep'&&p.watchFirst===p.ticket&&p.watchSecond===p.ticket;
 const confirmed=p=>p?.result?.subject==='張飛'&&p.result.ticket===p.ticket&&
  (rescueProof(p)&&p.result.status==='rescued'&&p.result.expedition==='convalescing'||lossProof(p)&&p.result.status==='deadConfirmed'&&p.result.expedition==='otherAppointment');
 const ownsScene=name=>name===camp&&bound();
 const completed=()=>{const p=progress();return ownsScene(camp)&&confirmed(p)&&p.closed===p.ticket;};
 const result=()=>completed()?{...progress().result}:null;
 const say=(who,line)=>api.talk([[who,line]]);
 const phrases={
  heard:[['守營官','張將軍要急發白甲，兩名督工被罰後不肯回營。'],['守營官','軍令既出，可仍有更換督工的時辰。']],
  briefed:[['參軍','要不要改衛，現在決定。調誰守營是我們的責任，不能拿猜測代替查證。'],['參軍','未核的傳聞不登成死亡，更不能等回合戰倒下才補一筆。']],
  aliveSeen:[['守營官','已換守衛和督工，緩發白甲；護送的人把張將軍接到另一處營帳。'],['護送軍士','我與新守衛當面交接，張將軍活著，正在等醫官查看。']],
  medicalNote:[['醫官','已在換過的營帳當面看過張將軍，他仍活著。'],['醫官','我已簽下休養文書，暫摘他這次出征牌，不讓他趕路；只改此次出征名冊，不除他的軍籍。']],
  watchFirst:[['鼓樓值更官','我在第一處值更；兩名督工離營後，我親到舊帳認出張將軍。'],['鼓樓值更官','我已核他的軍牌與值更名籍，所見是這輪更鼓。請參軍另核右帳值更的原話。']],
  watchSecond:[['右帳值更官','我守另一處，按這輪更鼓去核舊帳，並非聽鼓樓值更轉述。'],['右帳值更官','我在舊帳親辨張將軍，值更筆錄和軍牌均吻合，我親自署明所見。']],
  rescued:[['參軍','護送軍士看見張飛轉帳，醫官又當面查過並簽休養文書。'],['參軍','張飛已接出、仍活著。他此次暫不出征，先休養兩日。']],
  deadConfirmed:[['參軍','兩名督工叛逃。兩處值更官各自親述，這輪更鼓、軍牌與名籍已對過。'],['參軍','兩份證詞確認張飛遇害。東征前鋒另行受令，不安排亡者出場。']],
  closed:[['參軍','前營已重新點兵。沒拿到醫官簽字的不得趕路。'],['參軍','先把峽口候船一事記下，一艘也不能少。這裡只結營務，不出發。']]
 };
 function token(p,flag){return prefix+encodeURIComponent(p.runId)+':'+p.jingzhou+':'+(ready(p)?p.ticket:'intro')+':'+flag;}
 function talk(flag){const p=progress();if(!here(camp)||!bound()||!p||!Object.hasOwn(phrases,flag))return;api.talk(phrases[flag],token(p,flag));}
 function departurePoint(){
  const old=previous();if(!old||(progress()&&!matched(progress(),old)))return null;
  return ['赴閬中',73,71,()=>{
   if(!here(origin)||!previous())return;
   api.menu('走陸路赴閬中東征營','成都郊壇的典禮已登簿；閬中整備另案。不進城，也可稍後。',[
    ['確認赴閬中',()=>{
     const s=read(),p=progress(s),prior=previous(s);if(!here(origin)||!prior||p&&!matched(p,prior)||prior.runId!==old.runId||prior.jingzhou!==old.jingzhou)return;
     if(!p){s.storyEvents.langzhongWatch={...prior};localStorage.setItem(key,JSON.stringify(s));}
     api.go(camp);
    }],
    ['稍後再去',()=>{}]
   ]);
  }];
 }
 function choose(){
  const p=progress();if(!here(camp)||!bound()||!p?.heard||!p.briefed||confirmed(p)||evidenceSeen(p))return;
  const select=route=>{
   const s=read(),current=progress(s);if(!here(camp)||!bound(s)||!current?.heard||!current.briefed||confirmed(current)||evidenceSeen(current)||current.route===route&&ready(current))return;
   const next={...current,route,ticket:crypto.randomUUID()};
   for(const flag of ['aliveSeen','medicalNote','watchFirst','watchSecond','result','closed'])delete next[flag];
   s.storyEvents.langzhongWatch=next;localStorage.setItem(key,JSON.stringify(s));api.render();
  };
  api.menu('更鼓以前另定整備','可暫緩；在還沒登記現場證詞前，也可改辦。不能改辦來抹掉已核證詞。',[
   ['換守衛緩發白甲',()=>select('change')],
   ['維持整備先送軍糧',()=>select('keep')],
   ['稍後再議',()=>{}]
  ]);
 }
 function scene(name){
  if(!ownsScene(name))return null;
  const p=progress(),points=[['回郊壇',50,91,()=>{if(here(camp)&&bound())api.go(origin); }]];
  if(!p.heard)points.push(['守營官',24,42,()=>talk('heard')]);
  else if(!p.briefed)points.push(['參軍',51,47,()=>talk('briefed')]);
  else if(!confirmed(p)){
   if(!evidenceSeen(p))points.push(['議整備',79,44,choose]);
   if(p.route==='change'&&ready(p)){
    if(p.aliveSeen!==p.ticket)points.push(['查轉帳',24,42,()=>talk('aliveSeen')]);
    else if(p.medicalNote!==p.ticket)points.push(['醫官',70,55,()=>talk('medicalNote')]);
    else points.push(['參軍',51,47,()=>talk('rescued')]);
   }else if(p.route==='keep'&&ready(p)){
    if(p.watchFirst!==p.ticket)points.push(['鼓樓值更',24,42,()=>talk('watchFirst')]);
    if(p.watchSecond!==p.ticket)points.push(['右帳值更',70,55,()=>talk('watchSecond')]);
    if(lossProof(p))points.push(['參軍',51,47,()=>talk('deadConfirmed')]);
   }
  }else if(!completed())points.push(['參軍',51,47,()=>talk('closed')]);
  else points.push(['參軍',51,47,()=>say('參軍',p.result.status==='rescued'?'張飛仍活著，醫官簽了休養，未入本次前鋒名簿。':'兩處值更的證詞已核，張飛遇害由本段存記，前鋒另派。')]);
  const yiling=window.YilingRetreatUI?.departurePoint();if(yiling)points.push(yiling);
  return {image:'閬中東征營-v1.webp',points};
 }
 function finish(action){
  if(!action?.startsWith(prefix))return false;
  const s=read(),p=progress(s),a=api.state.active,stored=city().active,flag=action.slice(action.lastIndexOf(':')+1);
  if(!here(camp)||!bound(s)||!p||!Object.hasOwn(phrases,flag)||action!==token(p,flag))throw Error('請完成本輪閬中軍務。');
  const expected=phrases[flag],full=v=>v?.action===action&&v.index===expected.length-1&&JSON.stringify(v.lines)===JSON.stringify(expected);
  const ok={
   heard:p.heard!==true,briefed:p.heard===true&&p.briefed!==true,
   aliveSeen:ready(p)&&p.route==='change'&&!confirmed(p)&&p.aliveSeen!==p.ticket,
   medicalNote:ready(p)&&p.route==='change'&&!confirmed(p)&&p.aliveSeen===p.ticket&&p.medicalNote!==p.ticket,
   watchFirst:ready(p)&&p.route==='keep'&&!confirmed(p)&&p.watchFirst!==p.ticket,
   watchSecond:ready(p)&&p.route==='keep'&&!confirmed(p)&&p.watchSecond!==p.ticket,
   rescued:rescueProof(p)&&!confirmed(p),deadConfirmed:lossProof(p)&&!confirmed(p),
   closed:confirmed(p)&&p.closed!==p.ticket
  };
  if(!full(a)||!full(stored)||!ok[flag])throw Error('證據和本輪整備不合，或尚未讀到末句。');
  if(flag==='rescued'||flag==='deadConfirmed')p.result={subject:'張飛',status:flag,expedition:flag==='rescued'?'convalescing':'otherAppointment',ticket:p.ticket};
  else p[flag]=flag==='heard'||flag==='briefed'?true:p.ticket;
  localStorage.setItem(key,JSON.stringify(s));api.end();api.render();
  if(flag==='closed')api.notice('閬中更鼓完成：營務與張飛狀態已分開記錄，峽口僅是口信。');
  return true;
 }
 return {install:c=>api=c,ownsScene,departurePoint,scene,finish,completed,result};
})();
