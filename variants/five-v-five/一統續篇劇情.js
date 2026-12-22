'use strict';
window.createUnificationUI=env=>{
 const M=window.UnificationStory,id='unification',prefix='unification:';let api;
 const read=()=>env.read(),progress=(s=read())=>{const p=s.storyEvents?.[id];return M.valid(p)&&M.priorKey(p.prior)===M.priorKey(env.prior())?p:null;};
 const context=()=>env.context?.()||{},byId=id=>M.scenes.find(s=>s.id===id),byName=n=>M.scenes.find(s=>s.name===n);
 const here=s=>!!api&&api.state.scene===byId(s)?.name&&env.city().scene===byId(s)?.name;
 const idle=()=>!env.busy()&&!api?.state.active;
 const edit=fn=>{const all=read(),p=progress(all);if(!p||fn(p,all)!==true)return false;env.write(all);return true;};
 const ownsScene=name=>{const s=byName(name);return !!s&&M.available(progress(),s);};
 const flag=(p,key)=>prefix+encodeURIComponent(p.caseId)+':'+key;
 const note=(who,line)=>{if(idle())api.talk([[who,line]]);};
 const needed=(p,a)=>a.requires.filter(k=>!M.has(p,k)).map(k=>M.actions.find(v=>v.id===k)?.label||M.battles[k.slice(7)]?.label||k).join('、');
 function startEntry(){
  if(!idle()||api.state.scene!=='長安外關'||env.city().scene!=='長安外關')return;
  const prior=env.prior(),all=read();if(!M.validPrior(prior))return note('外關軍吏','請先完成渭水驛站驗封登簿。');
  if(all.storyEvents?.[id]&&!progress(all))return api.notice('這份續篇記錄與秋營交班來源不同，原記錄已保留。請回原交班路線核對。');
  if(!progress(all)){(all.storyEvents??={})[id]=M.initial(prior,env.uuid());env.write(all);}
  api.render();actor('outer','外關軍吏');
 }
 const departurePoint=()=>M.validPrior(env.prior())?['長安城門交接',50,72,startEntry]:null;
 function talk(key){const p=progress(),a=M.actions.find(a=>a.id===key);if(!a||!idle()||!here(a.scene)||!M.can(p,key,a.scene,context()))return;api.talk(M.lines(p,key,context()),flag(p,key));}
 function go(from,exit){
  const p=progress();if(!idle()||!here(from)||!p||!byId(from).exits.includes(exit))return;
  if(!exit.requires.every(k=>M.has(p,k)))return note('路口','請先完成本段交接。');
  if(exit.target.startsWith('@'))return api.go(exit.target.slice(1));
  const target=byId(exit.target);if(!target)return;
  if(!M.available(p,target)){
   const req=needed(p,target);return note('路口',req?'尚待：'+req+'。可原路返回補辦。':'此處仍待議定通行或完成本次戰鬥，再照簿入內。');
  }
  api.go(target.name);
 }
 function actor(scene,who){
  if(!idle()||!here(scene))return;
  const p=progress(),ctx=context(),all=M.actions.filter(a=>a.scene===scene&&a.who===who),ready=all.filter(a=>M.can(p,a.id,scene,ctx)),done=all.filter(a=>M.has(p,a.id));
  if(ready.length===1)return talk(ready[0].id);
  if(ready.length>1)return api.menu(who,'請選要核辦的一項；離開仍保留已辦的記錄。',[...ready.map(a=>[a.label,()=>talk(a.id)]),['暫緩',()=>{}]]);
  if(done.length){const last=done.at(-1);return note(who,'此項已辦妥。'+M.lines(p,last.id,ctx).at(-1)[1]);}
  if(who==='醫官'&&scene==='clinic')return note('醫官',M.lifeLabels[M.life(p,ctx)]+'。若要補安置，請回渭水醫棚；須由軍醫當面查驗，不可依傳聞定論。');
  if(who==='復市軍吏')return note(who,!M.sealValid(p,'wei')?'鄴城的魏方交割仍待覆讀按印，可循外廓返回。':!M.sealValid(p,'wu')?'建業的吳方交割仍待覆讀按印，請回江東辦妥。':'兩地交割已核。');
  const missing=all.map(a=>needed(p,a)).find(Boolean);note(who,missing?'此處還待：'+missing+'。可循來路補辦。':'請先核本地通行與交接簿；已選定的路線不重寫，未核的線索可回頭補。');
 }
 function service(s){
  if(!idle()||!here(s.id))return;const v=s.service;
  if(v.market&&!M.marketOpen(progress()))return note('港務吏','攻城後先到市坊核失散戶，再恢復店鋪服務。');
  if(['武器店','防具店','道具店'].includes(v.facility))return api.shopTalk(v.facility,v.city,'掌櫃','城中只售當期尋常裝備和補給，請看貨架。');
  if(v.facility==='客棧')return api.service('客棧',v.city);
  if(v.facility==='役所')return api.menu(v.city+'役所','這裡辦日常登記與整編；軍務議事另到城署。',[
   ['整編隊伍',()=>api.service('編輯所',v.city)],['詢問居民登記',()=>note('役吏','寄籍、返鄉與原戶分簿辦理，不因軍務重複發獎。')],['離開',()=>{}]
  ]);
  note('驛卒','此為城內驛站，可問路歇馬。軍令與渡船仍須循實際道路到關外驛站或水驛辦理，沒有跨城捷徑。');
 }
 function matches(stage,run){const p=progress();return !!p&&p.pending?.id===stage&&p.pending.runId===run&&p.pending.caseId===p.caseId;}
 function begin(stage){const b=M.battles[stage],run=env.uuid();if(!b||!here(b.scene)||!idle()||!edit(p=>M.begin(p,stage,b.scene,run)))throw Error('請在本次交戰場所完成前置。');return run;}
 const cancel=run=>edit(p=>{if(p.pending?.runId!==run)return false;delete p.pending;return true;});
 function start(stage){
  const b=M.battles[stage];if(!b||!here(b.scene)||!idle())return;
  let run;try{run=begin(stage);env.startBattle(stage,run);api.end();env.battlePage?.();}catch(e){if(run&&!env.game().battle?.unification)cancel(run);api.notice('尚未進入戰鬥：'+e.message);}
 }
 function battle(stage){const b=M.battles[stage];if(!b||!idle()||!here(b.scene))return;api.menu(b.label,'勝後仍須親自交簿；撤退或敗北回接應處，已核線索保留。',[['開始作戰',()=>start(stage)],['先整備',()=>{}]]);}
 function settle(stage,run,outcome,coins){
  if(!Number.isSafeInteger(coins)||coins<0)return false;const p=progress();if(!p)return false;
  if(!p.pending&&p.last?.id===stage&&p.last.runId===run)return p.last.outcome===outcome;
  const b=env.game().battle;if(!matches(stage,run)||b?.unification?.stage!==stage||b.unification.runId!==run||b.kind!=='story'||b.outcome!==outcome)return false;
  return edit((q,all)=>{if(!M.settle(q,stage,run,outcome))return false;env.wallet(all,coins);return true;});
 }
 function land(stage,run,outcome){const p=progress(),b=M.battles[stage];if(!p||!b||p.last?.id!==stage||p.last.runId!==run||p.last.outcome!==outcome)return false;const c=env.city();c.scene=byId(outcome==='victory'?b.scene:b.retreat).name;c.active=null;env.writeCity(c);return true;}
 function scene(name){
  if(!ownsScene(name))return null;
  const s=byName(name),p=progress(),points=s.exits.map(e=>[e.label,e.x,e.y,()=>go(s.id,e)]);
  for(const n of s.actors){if(!M.visibleActor(p,n.who,context()))continue;points.push([n.who,n.x,n.y,()=>{if(!here(s.id))return;n.service?service(s):n.note?note(n.who,n.note):actor(s.id,n.who);}]);}
  for(const b of Object.values(M.battles))if(b.scene===s.id&&M.canBattle(p,b.id,s.id))points.push([b.label,50,81,()=>battle(b.id)]);
  if(s.id==='proclamation'&&M.has(p,'unified'))points.push(['一統紀錄',75,63,()=>note('史官','已完成一統。'+(p.ending.first==='west'?'魏線先行':'吳線先行')+'；建業'+(p.ending.jianye==='parley'?'議門':'接戰')+'；'+M.lifeLabels[p.ending.life]+'。可返回市集或沿原路回訪兩地，不重領獎勵。')]);
  return {image:s.image,points};
 }
 function finish(action){
  if(!action?.startsWith(prefix))return false;
  const key=action.split(':').at(-1),p=progress(),a=M.actions.find(v=>v.id===key),ctx=context(),expected=p&&M.lines(p,key,ctx);
  const full=v=>v?.action===action&&v.index===expected?.length-1&&JSON.stringify(v.lines)===JSON.stringify(expected);
  if(!p||!a||env.busy()||!here(a.scene)||flag(p,key)!==action||!full(api.state.active)||!full(env.city().active)||!edit(q=>M.apply(q,key,a.scene,ctx,env.uuid())))throw Error('請在實際場所讀完整段對話，再核交接。');
  api.end();api.render();
  if(key==='orders')api.notice('東西兩道軍令已簽，可回長安城門選擇啟程。');
  if(key==='unified')api.notice('天下歸一。城內市集與既有道路仍可回訪，原進度保留。');
  return true;
 }
 return {install:c=>api=c,progress,ownsScene,scene,finish,departurePoint,begin,matches,cancel,settle,land,retail:M.retail,completed:()=>M.has(progress(),'unified')&&M.bothSeals(progress()),result:()=>M.has(progress(),'unified')?progress().ending:null};
};
if(window.SWALLOW_CAMPAIGN){
 const pk='sgk-swallow-interface-preview-v1',ck='sgk-swallow-xuzhou-story-v1',gk='sgk-swallow-party-v1',read=k=>JSON.parse(localStorage.getItem(k)||'{}'),write=(k,v)=>localStorage.setItem(k,JSON.stringify(v));
 window.UnificationUI=createUnificationUI({read:()=>read(pk),write:p=>write(pk,p),city:()=>read(ck),writeCity:c=>write(ck,c),game:()=>read(gk),uuid:()=>crypto.randomUUID(),wallet:(p,coins)=>SharedWallet.init(p).coins=coins,
  busy:()=>{const g=window.FiveVFiveGame?.read()||read(gk);return !!(g.battle||g.journey||g.active||g.mineArrival||g.townLodging?.pending);},
  prior:()=>{const p=read(pk);return [p.storyFaction,p.faction].some(f=>f&&f!=='蜀')?null:window.WeiwaterUI?.result();},
  context:()=>({life:window.WeiwaterStory?.life(window.WeiwaterUI?.progress())||'unknown',pang:window.LuochengSignal?.eligible()&&window.LuochengSignal?.fate()==='recovering'?'resting':'unknown'}),
  startBattle:(stage,run)=>{window.SwallowCampaign?.syncParty();FiveVFiveGame.beginUnificationBattle(stage,run);},battlePage:()=>location.href='index.html?campaign=1'
 });
}
