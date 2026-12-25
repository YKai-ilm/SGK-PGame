'use strict';
window.BeihaiRescue=(()=>{
 const D=BeihaiClassicData,key='sgk-swallow-interface-preview-v1',city='sgk-swallow-xuzhou-story-v1';
 const read=()=>JSON.parse(localStorage.getItem(key)||'{}'),progress=()=>read().storyEvents?.beihaiRescue||null;
 const eligible=()=>window.SWALLOW_CAMPAIGN===true&&window.PingyuanUI?.completed()===true;
 const complete=()=>eligible()&&D.index(progress())===D.steps.length;
 const readyForXuzhou=()=>complete()||(!read().storyEvents?.pingyuanFarewell?.beihaiVersion&&!progress());
 const next=()=>D.steps[D.index(progress())];
 const available=()=>eligible()&&(!!progress()||!read().storyEvents?.xuzhouRelief?.phase);
 function advance(scene,id){const d=next();if(!available()||!d||d.id!==id||d.scene!==scene||(d.needsVictory&&!progress()?.wonRun))return false;const s=read();s.storyEvents??={};const p=s.storyEvents.beihaiRescue??={version:1,receipts:[]};p.receipts.push(id);localStorage.setItem(key,JSON.stringify(s));return true;}
 const matches=id=>available()&&D.index(progress())===3&&!progress()?.wonRun&&typeof id==='string'&&!!id&&progress()?.pending?.runId===id;
 function begin(){if(!available()||D.index(progress())!==3||progress()?.wonRun)throw Error('請先到北海南門外查明圍軍。');const s=read(),p=s.storyEvents.beihaiRescue;p.pending??={runId:crypto.randomUUID()};localStorage.setItem(key,JSON.stringify(s));return p.pending.runId;}
 function cancel(id){const s=read(),p=s.storyEvents?.beihaiRescue;if(!p?.pending||p.pending.runId!==id)return false;delete p.pending;localStorage.setItem(key,JSON.stringify(s));return true;}
 function settle(id,outcome,coins){if(!eligible()||!['victory','defeat','retreat'].includes(outcome)||!Number.isSafeInteger(coins)||coins<0)return false;const s=read(),p=s.storyEvents?.beihaiRescue;if(!p)return false;if(!p.pending&&p.last?.runId===id)return p.last.outcome===outcome;if(!matches(id))return false;if(outcome==='victory')p.wonRun=id;p.last={runId:id,outcome};delete p.pending;s.rewards??={};s.rewards.wallet??={coins:0,diamonds:0};s.rewards.wallet.coins=coins;localStorage.setItem(key,JSON.stringify(s));return true;}
 function land(id,outcome){if(progress()?.last?.runId!==id||progress().last.outcome!==outcome)return false;const s=JSON.parse(localStorage.getItem(city)||'{}');s.scene=outcome==='victory'?D.gate:D.road;s.active=null;localStorage.setItem(city,JSON.stringify(s));return true;}
 return {key,progress,eligible,available,complete,readyForXuzhou,next,advance,matches,begin,cancel,settle,land};
})();
window.BeihaiRescueUI=(()=>{
 const D=BeihaiClassicData,M=BeihaiRescue,city='sgk-swallow-xuzhou-story-v1';let api;
 const say=(who,line)=>api.talk([[who,line]]),saved=()=>JSON.parse(localStorage.getItem(city)||'{}');
 const ownsScene=n=>(n===D.gate||n===D.town||n.startsWith(D.town+'・'))&&M.available()&&D.index(M.progress())>=2&&(n===D.gate||D.index(M.progress())>=4);
 function go(n){if(n!==D.road&&!ownsScene(n))return;api.go(n);}
 function readStep(d){if(!d||api.state.scene!==d.scene||M.next()?.id!==d.id)return;if(d.needsVictory&&!M.progress()?.wonRun)return;api.talk(d.lines,'beihai:'+d.id);}
 function augment(n,points){if(n!==D.road||!M.available())return;const d=M.next();if(d?.scene===n)points.push([d.label,...d.at,()=>readStep(d)]);if(D.index(M.progress())>=2)points.push(['北海南門',82,65,()=>go(D.gate)]);}
 function start(){let run;try{if(api.state.scene!==D.gate)return;const g=FiveVFiveGame,s=g.read();if(s.battle){if(s.battle.beihaiRescue?.runId===M.progress()?.pending?.runId){location.href='index.html?campaign=1';return;}throw Error('請先結束目前戰鬥。');}if(s.journey)throw Error('請先結束目前行程。');run=M.begin();SwallowCampaign.syncParty();g.beginBeihaiRescue(run);api.end();api.save();location.href='index.html?campaign=1';}catch(e){if(run&&!FiveVFiveGame.read().battle?.beihaiRescue)M.cancel(run);api.notice(e.message);}}
 function battle(){api.menu('北海解圍','迎戰管亥與黃巾圍軍。可以先回平原整備；退敗不開南門，也不算完成解圍。',[['開始作戰',()=>api.simulateBattle?api.simulateBattle():start()],['稍作準備',()=>{}]]);}
 function service(id,base){
  if(['武器店','防具店','道具店'].includes(id)){api.shopTalk(id,'beihai',base.npc,'城中貨架仍按當期供貨，請看貨物。');return;}
  if(id==='客棧'&&window.PeripheralTownServices&&!api.simulateBattle){const q=PeripheralTownServices.quote('beihai');api.menu('掌櫃','全隊住宿共 '+q.total+' 金幣，補滿存活武將生命與計策值。',[['住宿',()=>PeripheralTownServices.stay('beihai',q.total).then(()=>api.notice('已住宿，全隊整備完畢。')).catch(e=>api.notice(e.message))],['暫不住宿',()=>{}]]);return;}
  if(['客棧','編輯所'].includes(id)){api.service(id,'beihai');return;}
  if(id==='驛站'){api.menu('驛丞','南門外可循援軍來路返回平原。大地圖仍沿原有道路通行。',[['回城內',()=>go(D.town)],['留下',()=>{}]]);return;}
  say(base.npc||'居民',id==='役所'?'傷者與散戶各自登記，軍情請到太守府面見孔府君。':'井邊的通道留給街坊取水，糧車從主街往來。南門解圍後，親人總算可以相見。');
 }
 function scene(n){if(!ownsScene(n))return null;let image,points=[];
  if(n===D.gate){image=D.images[n];points=[['離開',50,94,()=>go(D.road)]];if(D.index(M.progress())>=4)points.push(['進入北海',50,32,()=>go(D.town)]);if(D.index(M.progress())===3&&!M.progress()?.wonRun)points.push(['迎敵',53,51,battle]);}
  else if(n===D.town){image=D.images[n];const town=PeripheralTownData.byId('beihai');points=town.points.map(([label,x,y,target])=>[label,x,y,()=>target==='exit'?go(D.gate):go(D.town+'・'+(target==='office'?'太守府':target))]);}
  else {const id=n.slice(D.town.length+1),base=SharedInteriorScenes.find(s=>s.id===(id==='太守府'?'城主府三':id));image=id==='民居'?'村長家居室-v1.webp':base?.image;if(!image)return null;points=[['離開',50,91,()=>go(D.town)]];if(id!=='太守府')points.push([base?.npc||'居民',base?.npcX||39,base?.npcY||43,()=>service(id,base||{})]);else if(M.complete())points.push(['孔融',50,25,()=>say('孔融','北海城務已接手，糜子仲的求援也已商妥。你可循南門原路回平原，再往徐州。')]);}
  const d=M.next();if(d?.scene===n&&(!d.needsVictory||M.progress()?.wonRun))points.push([d.label,...d.at,()=>readStep(d)]);
  return {image,points};
 }
 function finish(action){if(!action?.startsWith('beihai:'))return false;const d=M.next(),full=a=>a?.action===action&&a.index===d?.lines.length-1&&JSON.stringify(a.lines)===JSON.stringify(d?.lines);if(!d||action!=='beihai:'+d.id||api.state.scene!==d.scene||saved().scene!==d.scene||!full(api.state.active)||!full(saved().active)||!M.advance(d.scene,d.id))throw Error('請在當前場所讀完北海交代。');api.end();api.render();if(M.complete())api.notice('北海交接已完成。可沿太守府、城內、南門原路回平原驛道，再選「赴徐州」。');return true;}
 function install(c){api=c;if(window.ClassicStoryArt){ClassicStoryArt.install(c.state);ClassicStoryArt.register('beihai',a=>a?.action==='beihai:plea'?{image:D.art,title:'太史慈突圍求援'}:null);}}
 return {install,scene,ownsScene,augment,finish,completed:M.complete};
})();
